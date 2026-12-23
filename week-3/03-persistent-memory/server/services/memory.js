import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

/** One conversation's messages, oldest first, reduced to what the model needs. */
export async function getHistory(conversationId) {
  const rows = await Message.find({ conversationId }).sort({ createdAt: 1, _id: 1 }).select("role content").lean();
  return rows.map(({ role, content }) => ({ role, content }));
}

/**
 * Save a successful turn: metadata first, then both messages.
 * These writes are not atomic. If the second fails, the request returns 500 and may leave a
 * conversation without this turn; retrying with the same ID is safe because of the upsert.
 */
export async function saveTurn(conversationId, prompt, response) {
  await Conversation.updateOne(
    { _id: conversationId },
    { $setOnInsert: { title: prompt.slice(0, 100) }, $set: { updatedAt: new Date() } },
    { upsert: true },
  );
  await Message.insertMany([
    { conversationId, role: "user", content: prompt },
    { conversationId, role: "assistant", content: response },
  ]);
}

export async function listConversations() {
  const rows = await Conversation.find().sort({ updatedAt: -1, _id: 1 }).select("title updatedAt").lean();
  return rows.map(({ _id, title, updatedAt }) => ({ id: _id, title, updatedAt }));
}

export const conversationExists = (id) => Conversation.exists({ _id: id });
