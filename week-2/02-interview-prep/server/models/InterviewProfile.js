import mongoose from "mongoose";

export const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const schema = new mongoose.Schema({
  role: { type: String, required: true, trim: true, maxlength: 100 },
  experienceLevel: { type: String, required: true, enum: LEVELS },
  topics: { type: [String], validate: (topics) => topics.length > 0 },
}, { timestamps: true });

export default mongoose.model("InterviewProfile", schema);
