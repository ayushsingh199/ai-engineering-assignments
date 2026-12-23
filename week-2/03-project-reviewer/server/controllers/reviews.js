import { HttpError } from "@course/shared/errors";
import { requireObjectId, requireText } from "@course/shared/validate";
import Review from "../models/Review.js";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import { findSubmission } from "./submissions.js";

const markReviewed = (submissionId) => Submission.updateOne({ _id: submissionId }, { status: "reviewed" });

export const reviewsController = (reviewer) => ({
  async generate(req, res) {
    const submission = await findSubmission(req.params.id);
    const rubric = await Rubric.findById(submission.rubricId).lean();
    if (!rubric) throw new HttpError(404, "Rubric not found");
    const draftFeedback = await reviewer.draft(rubric, submission);
    res.status(201).json(await Review.create({ submissionId: submission._id, draftFeedback }));
  },

  async list(req, res) {
    const { _id } = await findSubmission(req.params.id);
    res.json(await Review.find({ submissionId: _id }).sort({ createdAt: -1, _id: -1 }).lean());
  },

  async approve(req, res) {
    const id = requireObjectId(req.params.id, "review ID");
    const finalFeedback = requireText(req.body?.finalFeedback, "finalFeedback", 20000);
    let review;
    try {
      // Matching on status makes the check and the update one atomic step.
      review = await Review.findOneAndUpdate({ _id: id, status: "draft" }, { status: "approved", finalFeedback }, { new: true });
    } catch (error) {
      if (error.code === 11000) throw new HttpError(409, "This submission already has an approved review");
      throw error;
    }
    if (!review) {
      const existing = await Review.findById(id).lean();
      if (!existing) throw new HttpError(404, "Review not found");
      // Repairs the submission if an earlier approval stopped between its two writes.
      await markReviewed(existing.submissionId);
      throw new HttpError(409, "Review is already approved");
    }
    await markReviewed(review.submissionId);
    res.json(review);
  },
});
