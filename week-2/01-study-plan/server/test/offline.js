/** Runs the API with a throwaway database and canned AI text. Sign in with student@example.com / classroom-test. */
import { reactGoal } from "../scripts/seed.js";
import { startStudyPilot } from "./harness.js";

const { llm, send } = await startStudyPilot({ port: process.env.PORT || 8001 });
let drafts = 0;
llm.invoke = async () => ({ text: `[Offline stub, not Gemini] Draft ${++drafts}\n${[1, 2, 3, 4, 5].map((d) => `Day ${d}: study 60 min, practice 20 min, revise 10 min`).join("\n")}` });
await send("POST", "/goals", reactGoal());
console.log("StudyPilot API (offline stub) ready. Sign in as student@example.com / classroom-test");
