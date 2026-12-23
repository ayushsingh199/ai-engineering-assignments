import mongoose from "mongoose";

const schema = new mongoose.Schema({
  submissionId: { type: mongoose.Schema.Types.ObjectId, ref: "Submission", required: true, index: true },
  draftFeedback: { type: String, required: true, immutable: true },
  finalFeedback: { type: String },
  status: { type: String, enum: ["draft", "approved"], default: "draft" },
}, { timestamps: true });

// Many drafts are allowed, but the database permits only one approved review per submission.
schema.index({ submissionId: 1 }, { name: "one_approved_review", unique: true, partialFilterExpression: { status: "approved" } });

export default mongoose.model("Review", schema);
