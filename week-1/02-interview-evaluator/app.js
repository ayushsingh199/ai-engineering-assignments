import { createHttpApp } from "@course/shared/http";
import { invokeText } from "@course/shared/llm";
import { requireText } from "@course/shared/validate";
import { SYSTEM_PROMPT, buildEvaluationMessage } from "./prompt.js";

export function createInterviewApp({ llm }) {
  return createHttpApp((app) => {
    app.post("/interview/evaluate", async (req, res) => {
      const body = req.body ?? {};
      const input = {
        topic: requireText(body.topic, "topic", 100),
        difficulty: requireText(body.difficulty, "difficulty", 50),
        question: requireText(body.question, "question", 1000),
        candidateAnswer: requireText(body.candidateAnswer, "candidateAnswer"),
      };
      // Bonus: grade against a supplied reference answer.
      if (body.referenceAnswer !== undefined) {
        input.referenceAnswer = requireText(body.referenceAnswer, "referenceAnswer");
      }
      const response = await invokeText(llm, [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildEvaluationMessage(input) },
      ]);
      res.json({ response });
    });
  });
}
