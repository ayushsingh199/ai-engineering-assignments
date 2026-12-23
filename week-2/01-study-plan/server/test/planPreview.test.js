import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { reactGoal } from "../scripts/seed.js";
import { inclusiveUtcDays, planBudget } from "../services/planRules.service.js";
import { startStudyPilot } from "./harness.js";

let app, calls, respond;
const inDays = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const post = (path, body) => app.send("POST", path, body);
const newGoal = async (change = {}) => (await post("/goals", { ...reactGoal(), ...change })).body;
const preview = async (goal) => (await post("/plans/preview", { goalId: goal._id })).body;
const approve = ({ goalId, goalVersion, generatedPlan }) => ({ goalId, goalVersion, generatedPlan });
const planCount = () => mongoose.model("StudyPlan").countDocuments();

before(async () => {
  console.error = () => {};
  app = await startStudyPilot();
  app.llm.invoke = async (messages) => { calls.push(messages); return { text: respond() }; };
});
beforeEach(() => { calls = []; respond = () => "Day 1: Hooks"; });
after(() => app?.stop());

test("calendar days are inclusive, in UTC, and ignore the time of day", () => {
  const now = new Date("2026-12-23T23:59:00Z");
  assert.equal(inclusiveUtcDays(new Date("2026-12-27T00:00:00Z"), now), 5);
  assert.equal(inclusiveUtcDays(new Date("2026-12-23T00:00:00Z"), now), 1);
  assert.equal(inclusiveUtcDays(new Date("2027-01-01T00:00:00Z"), now), 10);
  assert.deepEqual(planBudget({ deadline: new Date("2026-12-27"), hoursPerDay: 1.5 }, now), { days: 5, availableHours: 7.5 });
  assert.equal(planBudget({ deadline: new Date("2027-01-21"), hoursPerDay: 1 }, now).days, 30);
  for (const deadline of ["2026-12-22", "2027-01-22"]) assert.throws(() => planBudget({ deadline: new Date(deadline), hoursPerDay: 1 }, now), { status: 400 });
});

test("preview and regenerate use the saved goal and write nothing", async () => {
  const goal = await newGoal();
  const { status, body } = await post("/plans/preview", { goalId: goal._id, hoursPerDay: 24, deadline: "2099-01-01" });
  assert.equal(status, 200);
  assert.deepEqual([body.goalId, body.days, body.availableHours, body.goalVersion], [goal._id, 5, 7.5, goal.updatedAt]);
  await preview(goal);
  assert.equal(await planCount(), 0);
  assert.match(calls[0][1].content, /Hooks, Routing, Redux/);
  assert.match(calls[0][1].content, /Total Available Hours: 7.5/);
});

test("a deadline today gives a one-day plan; past and distant deadlines are 400 with no model call", async () => {
  assert.equal((await preview(await newGoal({ deadline: inDays(0) }))).days, 1);
  calls = [];
  for (const days of [-1, 30]) assert.equal((await post("/plans/preview", { goalId: (await newGoal({ deadline: inDays(days) }))._id })).status, 400);
  assert.equal(calls.length, 0);
});

test("confirm saves the approved text once, without calling the model", async () => {
  const goal = await newGoal();
  const draft = await preview(goal);
  const before = await planCount();
  calls = [];
  const body = { ...approve(draft), previewId: draft.previewId, generatedPlan: "Edited plan" };
  const saved = await post("/plans/confirm", body);
  assert.equal(saved.status, 201);
  assert.deepEqual([saved.body.source, saved.body.goalId, saved.body.generatedPlan], ["ai", goal._id, "Edited plan"]);
  const repeat = await post("/plans/confirm", body);
  assert.deepEqual([repeat.status, repeat.body._id], [200, saved.body._id]);
  assert.equal(await planCount(), before + 1);
  assert.equal(calls.length, 0);
});

test("simultaneous confirmations of one preview save one plan", async () => {
  const draft = await preview(await newGoal());
  const before = await planCount();
  const body = { ...approve(draft), previewId: draft.previewId };
  const results = await Promise.all([1, 2, 3].map(() => post("/plans/confirm", body)));
  assert.equal(new Set(results.map((r) => r.body._id)).size, 1);
  assert.equal(await planCount(), before + 1);
});

test("an edited goal makes the preview stale", async () => {
  const goal = await newGoal();
  const draft = await preview(goal);
  await app.send("PATCH", `/goals/${goal._id}`, { hoursPerDay: 3 });
  const before = await planCount();
  assert.equal((await post("/plans/confirm", approve(draft))).status, 409);
  assert.equal(await planCount(), before);
  assert.equal((await preview(goal)).availableHours, 15);
});

test("invalid input is 400 and unknown goals are 404", async () => {
  const draft = approve(await preview(await newGoal()));
  const unknown = "0".repeat(24);
  calls = [];
  for (const goalId of [undefined, "bad", { $ne: null }]) assert.equal((await post("/plans/preview", { goalId })).status, 400);
  assert.equal((await post("/plans/preview", { goalId: unknown })).status, 404);
  assert.equal((await post("/plans/confirm", { ...draft, goalId: unknown })).status, 404);
  for (const bad of [{ generatedPlan: "  " }, { generatedPlan: "x".repeat(50001) }, { goalVersion: undefined }, { previewId: 5 }]) {
    assert.equal((await post("/plans/confirm", { ...draft, ...bad })).status, 400);
  }
  assert.equal((await post("/plans/confirm", { ...draft, generatedPlan: "अ".repeat(50000) })).status, 201, "the full limit fits in the request body");
  assert.equal(calls.length, 0);
});

test("model failure and empty output are 502 with nothing saved; database failure is 500", async () => {
  const goal = await newGoal();
  const before = await planCount();
  for (const bad of [() => " ", () => { throw new Error("quota"); }]) {
    respond = bad;
    assert.equal((await post("/plans/preview", { goalId: goal._id })).status, 502);
  }
  assert.equal(await planCount(), before);
  await mongoose.disconnect();
  assert.equal((await post("/plans/preview", { goalId: goal._id })).status, 500);
});
