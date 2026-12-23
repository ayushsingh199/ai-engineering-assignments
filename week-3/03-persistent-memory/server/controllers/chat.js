import { HttpError } from "@course/shared/errors";
import { invokeText } from "@course/shared/llm";
import { requireConversationId, requireText } from "@course/shared/validate";
import { buildMessages } from "memory-tutor/prompts";
import * as memory from "../services/memory.js";

/** Same contract as Assignment 01. Model errors become 502; database errors fall through to 500. */
export const chat = (llm) => async (req, res) => {
  const conversationId = requireConversationId(req.body?.conversationId);
  const prompt = requireText(req.body?.prompt, "prompt");
  const history = await memory.getHistory(conversationId);
  const response = await invokeText(llm, buildMessages(history, prompt));
  await memory.saveTurn(conversationId, prompt, response);
  res.json({ conversationId, response });
};

export async function listConversations(req, res) {
  res.json(await memory.listConversations());
}

export async function listMessages(req, res) {
  const conversationId = requireConversationId(req.params.id);
  if (!(await memory.conversationExists(conversationId))) throw new HttpError(404, "Conversation not found");
  res.json({ conversationId, messages: await memory.getHistory(conversationId) });
}
