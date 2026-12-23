import test from "node:test";
import assert from "node:assert/strict";
import { fakeModel } from "@langchain/core/testing";
import { serve } from "@course/shared/testing";
import { createCareerApp } from "../03-career-research/app.js";
import { call, fakeSearch, quiet, script } from "./helpers.js";

const profile = { targetRole: "Backend Developer", currentSkills: ["Node.js"], experienceLevel: "Fresher", location: "India" };
const url = "https://jobs.example.com/backend_(node)";

async function setup(t, llm, payload = { results: [{ url, content: "Needs SQL" }] }) {
  quiet(t);
  const { search, queries } = fakeSearch(payload);
  const api = await serve(createCareerApp({ llm, searchTool: search }));
  t.after(api.close);
  return { api, queries };
}

test("searches, passes the profile, and removes links that were not retrieved", async (t) => {
  const llm = script([call("tavily_search", { query: "backend developer India" })], `SQL needed ([post](${url})). See https://made-up.example/x.`);
  const { api, queries } = await setup(t, llm);
  const { status, body } = await api.post("/career/analyze", profile);
  assert.equal(status, 200);
  assert.equal(body.response, `SQL needed ([post](${url})). See [link removed: not in search results].`);
  assert.deepEqual(queries, ["backend developer India"]);
  const prompt = llm.calls[0].messages.at(-1).text;
  assert.match(prompt, /Backend Developer/);
  assert.match(prompt, /"weeksAvailable": 4/);
});

test("discloses a failed search and a skipped search", async (t) => {
  const failed = await setup(t, script([call("tavily_search", { query: "x" })], "General advice"), { error: "timeout" });
  assert.match((await failed.api.post("/career/analyze", profile)).body.response, /^Note: live search returned no usable results/);
  const skipped = await setup(t, script("General advice"));
  assert.match((await skipped.api.post("/career/analyze", profile)).body.response, /^Note: live search returned no usable results/);
});

test("validates the profile; an empty skill list is allowed", async (t) => {
  const llm = script("Beginner plan");
  const { api } = await setup(t, llm);
  for (const bad of [{ targetRole: undefined }, { currentSkills: "Node" }, { currentSkills: [1] }, { location: " " }, { experienceLevel: null }, { weeksAvailable: 0 }, { weeksAvailable: "4" }]) {
    assert.equal((await api.post("/career/analyze", { ...profile, ...bad })).status, 400);
  }
  assert.equal(llm.callCount, 0);
  assert.equal((await api.post("/career/analyze", { ...profile, currentSkills: [], weeksAvailable: 6 })).status, 200);
  assert.match(llm.calls[0].messages.at(-1).text, /"weeksAvailable": 6/);
});

test("model failure returns 502", async (t) => {
  const { api } = await setup(t, fakeModel().alwaysThrow(new Error("down")));
  assert.equal((await api.post("/career/analyze", profile)).status, 502);
});
