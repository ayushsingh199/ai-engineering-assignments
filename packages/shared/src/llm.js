import { ChatGoogle } from "@langchain/google";
import { modelName, requireEnv } from "./env.js";
import { UpstreamError } from "./errors.js";

/** Create one reusable LangChain Gemini client. Call once at startup, not per request. */
export function createLlm({ temperature = 0.2, maxOutputTokens = 4000 } = {}) {
  return new ChatGoogle({
    model: modelName(),
    apiKey: requireEnv("GEMINI_API_KEY"),
    temperature,
    maxOutputTokens,
  });
}

/** Run a model call and return non-empty text; any failure becomes a 502. */
export async function generateText(call) {
  let text;
  try {
    text = await call();
  } catch (error) {
    throw new UpstreamError(error);
  }
  if (typeof text !== "string" || !text.trim()) {
    throw new UpstreamError(new Error("Model returned no text"));
  }
  return text.trim();
}

/** Invoke a chat model and return only its final text, never provider metadata. */
export const invokeText = (llm, messages) =>
  generateText(async () => (await llm.invoke(messages)).text);
