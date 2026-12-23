import mongoose from "mongoose";

const criterion = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
}, { _id: false });

const schema = new mongoose.Schema({
  title: { type: String, required: true },
  assignmentInstructions: { type: String, required: true },
  criteria: { type: [criterion], validate: (list) => list.length > 0 },
}, { timestamps: true });

export default mongoose.model("Rubric", schema);
