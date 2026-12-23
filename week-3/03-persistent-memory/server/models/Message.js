import mongoose from "mongoose";

const schema = new mongoose.Schema({
  // A plain reference: MongoDB does not enforce that the conversation exists.
  conversationId: { type: String, ref: "Conversation", required: true },
  role: { type: String, enum: ["user", "assistant"], required: true },
  content: { type: String, required: true },
}, { timestamps: true });
schema.index({ conversationId: 1, createdAt: 1, _id: 1 });

export default mongoose.model("Message", schema);
