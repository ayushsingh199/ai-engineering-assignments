import { UpstreamError } from "@course/shared/errors";
import { invokeText } from "@course/shared/llm";
import { STUDY_PLANNER_SYSTEM_PROMPT, buildStudyPlannerPrompt } from "../prompts/GoalPrompt.js";
import { llm } from "./llm.service.js";
import { MAX_PLAN_LENGTH } from "./planRules.service.js";

/** Generate plan text. This never touches the database; saving is a separate decision. */
export async function generateStudyPlan(goal, { days, availableHours }) {
  const plan = await invokeText(llm, [
    { role: "system", content: STUDY_PLANNER_SYSTEM_PROMPT },
    { role: "user", content: buildStudyPlannerPrompt(goal, days, availableHours) },
  ]);
  if (plan.length > MAX_PLAN_LENGTH) throw new UpstreamError(new Error("Generated plan is too long"));
  return plan;
}
