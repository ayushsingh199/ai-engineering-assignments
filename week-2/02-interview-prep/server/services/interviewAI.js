import { invokeText } from "@course/shared/llm";
import { buildAnswerMessage, evaluatorSystemPrompt } from "../prompts/evaluator.js";
import { INTERVIEWER_SYSTEM_PROMPT, buildQuestionsMessage } from "../prompts/interviewer.js";

/** Each call is stateless: it receives everything it needs from the saved profile. */
export const createInterviewAI = (llm) => ({
  writeQuestions: (profile, count) => invokeText(llm, [
    { role: "system", content: INTERVIEWER_SYSTEM_PROMPT },
    { role: "user", content: buildQuestionsMessage(profile, count) },
  ]),
  evaluate: (profile, rubric, question, answer) => invokeText(llm, [
    { role: "system", content: evaluatorSystemPrompt(rubric) },
    { role: "user", content: buildAnswerMessage(profile, question, answer) },
  ]),
});
