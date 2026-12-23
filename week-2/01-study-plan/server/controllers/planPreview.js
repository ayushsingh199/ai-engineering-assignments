import { randomUUID } from "node:crypto";
import { HttpError } from "@course/shared/errors";
import { requireObjectId, requireText } from "@course/shared/validate";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";
import { generateStudyPlan } from "../services/planner.service.js";
import { MAX_PLAN_LENGTH, planBudget } from "../services/planRules.service.js";

async function ownedGoal(req) {
  const goalId = requireObjectId(req.body?.goalId, "goalId");
  const goal = await StudyGoal.findOne({ _id: goalId, owner: req.owner });
  if (!goal) throw new HttpError(404, "Study goal not found");
  return goal;
}

/** POST /api/plans/preview: generates a draft and writes nothing. */
export async function previewPlan(req, res) {
  const goal = await ownedGoal(req);
  const budget = planBudget(goal);
  const generatedPlan = await generateStudyPlan(goal, budget);
  res.json({ goalId: goal.id, ...budget, goalVersion: goal.updatedAt.toISOString(), previewId: randomUUID(), generatedPlan });
}

/** POST /api/plans/confirm: saves the approved draft without calling the model again. */
export async function confirmPlan(req, res) {
  const { goalVersion, generatedPlan, previewId } = req.body ?? {};
  requireText(goalVersion, "goalVersion", 40);
  const text = requireText(generatedPlan, "generatedPlan", MAX_PLAN_LENGTH);
  if (previewId !== undefined && !/^[\da-f-]{36}$/i.test(typeof previewId === "string" ? previewId : "")) {
    throw new HttpError(400, "previewId must be the ID returned by the preview");
  }
  const goal = await ownedGoal(req);
  if (previewId) {
    const saved = await StudyPlan.findOne({ owner: req.owner, previewId });
    if (saved) return res.json(saved);
  }
  if (goal.updatedAt.toISOString() !== goalVersion) {
    throw new HttpError(409, "The goal changed after this preview. Generate a new preview.");
  }
  planBudget(goal);

  try {
    const plan = await StudyPlan.create({
      owner: req.owner, goalId: goal._id, title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
      generatedPlan: text, source: "ai", tasks: [], previewId,
    });
    return res.status(201).json(plan);
  } catch (error) {
    // Two confirmations raced: the unique index let one through, so return that one.
    if (error.code !== 11000) throw error;
    return res.json(await StudyPlan.findOne({ owner: req.owner, previewId }));
  }
}
