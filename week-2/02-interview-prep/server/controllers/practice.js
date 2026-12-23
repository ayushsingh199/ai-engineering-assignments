import { requireInteger, requireOneOf, requireText } from "@course/shared/validate";
import AnswerReview from "../models/AnswerReview.js";
import PracticeSet from "../models/PracticeSet.js";
import { RUBRIC_NAMES } from "../prompts/evaluator.js";
import { findProfile } from "./profiles.js";

const listFor = (Model) => async (req, res) => {
  const { _id } = await findProfile(req.params.id);
  res.json(await Model.find({ profileId: _id }).sort({ createdAt: -1, _id: -1 }).lean());
};

// Records are created only after the AI call succeeds, so failures leave nothing behind.
export const practiceController = (ai) => ({
  async generate(req, res) {
    const { profileId, questionCount } = req.body ?? {};
    const count = requireInteger(questionCount, "questionCount", 1, 10);
    const profile = await findProfile(profileId);
    const questionsText = await ai.writeQuestions(profile, count);
    res.status(201).json(await PracticeSet.create({ profileId: profile._id, questionsText }));
  },

  async review(req, res) {
    const body = req.body ?? {};
    const question = requireText(body.question, "question", 2000);
    const answer = requireText(body.answer, "answer", 10000);
    const rubric = requireOneOf(body.rubric ?? "conceptual", "rubric", RUBRIC_NAMES);
    const profile = await findProfile(body.profileId);
    const feedback = await ai.evaluate(profile, rubric, question, answer);
    res.status(201).json(await AnswerReview.create({ profileId: profile._id, rubric, question, answer, feedback }));
  },

  listReviews: listFor(AnswerReview),
  listSets: listFor(PracticeSet),
});
