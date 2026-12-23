import test from "node:test";
import assert from "node:assert/strict";
import { fakeModel } from "@langchain/core/testing";
import { serve } from "@course/shared/testing";
import { createHelpdeskApp, universityTool } from "../04-university-helpdesk/app.js";
import { lookupInformation } from "../04-university-helpdesk/information.js";
import { call, quiet, script, toolResults } from "./helpers.js";

test("lookup handles case, spacing, plurals and short forms", () => {
  const topics = (query) => lookupInformation(query).results?.map((r) => r.topic) ?? [];
  assert.deepEqual(topics("  LIBRARY "), ["library"]);
  assert.deepEqual(topics("exams"), ["examination"]);
  assert.deepEqual(topics("fee deadline"), ["fees"]);
  assert.deepEqual(topics("exams and fees"), ["examination", "fees"]);
  for (const unknown of ["hostel wifi password", "", "??"]) assert.equal(lookupInformation(unknown).found, false);
});

test("tool returns policy, reports unknown topics and rejects bad arguments", async () => {
  assert.match(await universityTool.invoke({ topic: "attendance" }), /75%/);
  assert.equal(JSON.parse(await universityTool.invoke({ topic: "hostel" })).found, false);
  await assert.rejects(universityTool.invoke({ topic: 42 }));
});

test("agent runs one lookup per topic, logs it and hides tool messages", async (t) => {
  quiet(t);
  const llm = script([call("get_university_information", { topic: "exams" }), call("get_university_information", { topic: "fees" })], "Dec 15 and Dec 5.");
  const api = await serve(createHelpdeskApp({ llm }));
  t.after(api.close);
  assert.deepEqual(await api.post("/helpdesk/chat", { prompt: "When are exams and fees due?" }), { status: 200, body: { response: "Dec 15 and Dec 5." } });
  assert.deepEqual(toolResults(llm).map((r) => r.results[0].topic), ["examination", "fees"]);
  const logs = console.log.mock.calls.map((c) => c.arguments[0]).filter((l) => l.includes("get_university_information"));
  assert.equal(logs.length, 2);
  assert.doesNotMatch(llm.calls[0].messages[0].text, /75%|December/, "policies must not be in the system prompt");
});

test("blank prompt is 400; model failure and empty answers are 502", async (t) => {
  quiet(t);
  const api = await serve(createHelpdeskApp({ llm: script("") }));
  const broken = await serve(createHelpdeskApp({ llm: fakeModel().alwaysThrow(new Error("down")) }));
  t.after(() => Promise.all([api.close(), broken.close()]));
  assert.equal((await api.post("/helpdesk/chat", { prompt: " " })).status, 400);
  assert.equal((await api.post("/helpdesk/chat", { prompt: "hi" })).status, 502);
  assert.equal((await broken.post("/helpdesk/chat", { prompt: "hi" })).status, 502);
});
