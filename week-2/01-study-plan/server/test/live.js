/** Runs the acceptance scenarios with the real model and a throwaway database. */
import { createReport, paceGemini } from "@course/shared/evidence";
import { requireEnv } from "@course/shared/env";
import { reactGoal } from "../scripts/seed.js";
import { startStudyPilot } from "./harness.js";

paceGemini();
requireEnv("GEMINI_API_KEY");
const app = await startStudyPilot({ live: true });
const report = createReport("Week 2, Assignment 01: live results");
async function run(name, method, path, body) {
  const response = await app.send(method, path, body);
  report.record(name, { method, path, body }, response);
  return response.body;
}
const goal = await run("Goal four days from today", "POST", "/goals", reactGoal());
await run("Preview", "POST", "/plans/preview", { goalId: goal._id });
const preview = await run("Regenerate", "POST", "/plans/preview", { goalId: goal._id });
await run("Nothing saved yet", "GET", "/plans");
const { goalId, goalVersion, previewId, generatedPlan } = preview;
await run("Confirm", "POST", "/plans/confirm", { goalId, goalVersion, previewId, generatedPlan });
await run("One saved plan", "GET", "/plans");
await run("Edit the goal", "PATCH", `/goals/${goalId}`, { hoursPerDay: 2 });
await run("Confirm a stale preview", "POST", "/plans/confirm", { goalId, goalVersion, generatedPlan });
report.save("../evidence/LIVE_RESULTS.md");
await app.stop();
