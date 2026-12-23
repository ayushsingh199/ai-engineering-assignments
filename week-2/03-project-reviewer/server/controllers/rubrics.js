import { HttpError } from "@course/shared/errors";
import { requireText } from "@course/shared/validate";
import Rubric from "../models/Rubric.js";

export async function createRubric(req, res) {
  const { title, assignmentInstructions, criteria } = req.body ?? {};
  if (!Array.isArray(criteria) || !criteria.length || criteria.length > 20) {
    throw new HttpError(400, "criteria must be an array of 1 to 20 items");
  }
  const rubric = await Rubric.create({
    title: requireText(title, "title", 200),
    assignmentInstructions: requireText(assignmentInstructions, "assignmentInstructions", 5000),
    criteria: criteria.map((item, i) => ({
      name: requireText(item?.name, `criteria[${i}].name`, 100),
      description: requireText(item?.description, `criteria[${i}].description`, 1000),
    })),
  });
  res.status(201).json(rubric);
}

export async function listRubrics(req, res) {
  res.json(await Rubric.find().sort({ createdAt: -1 }).lean());
}
