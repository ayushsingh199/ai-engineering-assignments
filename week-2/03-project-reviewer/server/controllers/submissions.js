import { HttpError } from "@course/shared/errors";
import { requireObjectId, requireText } from "@course/shared/validate";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";

export async function createSubmission(req, res) {
  const { rubricId, projectName, summary, codeExcerpt = "" } = req.body ?? {};
  if (typeof codeExcerpt !== "string" || codeExcerpt.length > 20000) {
    throw new HttpError(400, "codeExcerpt must be a string of at most 20000 characters");
  }
  const fields = {
    rubricId: requireObjectId(rubricId, "rubricId"),
    projectName: requireText(projectName, "projectName", 200),
    summary: requireText(summary, "summary", 5000),
    codeExcerpt,
  };
  if (!(await Rubric.exists({ _id: rubricId }))) throw new HttpError(404, "Rubric not found");
  res.status(201).json(await Submission.create(fields));
}

export async function listSubmissions(req, res) {
  res.json(await Submission.find().sort({ createdAt: -1 }).lean());
}

export async function findSubmission(id) {
  const submission = await Submission.findById(requireObjectId(id, "submission ID")).lean();
  if (!submission) throw new HttpError(404, "Submission not found");
  return submission;
}
