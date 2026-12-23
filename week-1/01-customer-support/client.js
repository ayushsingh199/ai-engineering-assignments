import { GoogleGenAI } from "@google/genai";
import { modelName, requireEnv } from "@course/shared/env";

/** One reusable native Gemini SDK client. */
export const createGemini = () => ({
  ai: new GoogleGenAI({ apiKey: requireEnv("GEMINI_API_KEY"), httpOptions: { timeout: 30000 } }),
  model: modelName(),
});
