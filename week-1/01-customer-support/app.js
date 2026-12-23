import { createHttpApp } from "@course/shared/http";
import { generateText } from "@course/shared/llm";
import { requireOneOf, requireText } from "@course/shared/validate";
import { SYSTEM_PROMPT, TONES, buildCustomerMessage } from "./prompt.js";

/** @param {{ ai: import("@google/genai").GoogleGenAI, model: string }} deps */
export function createSupportApp({ ai, model }) {
  return createHttpApp((app) => {
    app.post("/support/reply", async (req, res) => {
      const { customerName, complaint, tone } = req.body ?? {};
      const input = {
        customerName: requireText(customerName, "customerName", 100),
        complaint: requireText(complaint, "complaint"),
        tone: requireOneOf(tone, "tone", TONES),
      };
      const response = await generateText(async () => {
        const result = await ai.models.generateContent({
          model,
          contents: buildCustomerMessage(input),
          config: { systemInstruction: SYSTEM_PROMPT, temperature: 0.3 },
        });
        return result.text;
      });
      res.json({ response });
    });
  });
}
