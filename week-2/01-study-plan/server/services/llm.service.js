import { modelName } from "@course/shared/env";
import { ChatGoogle } from "@langchain/google";


if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in .env");
}

export const model = modelName();

export const llm = new ChatGoogle({
  model,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
  maxOutputTokens : 5000
  
});

console.log("LangChain Gemini model initialized");
