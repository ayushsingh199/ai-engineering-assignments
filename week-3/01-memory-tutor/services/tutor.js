import { invokeText } from "@course/shared/llm";
import { buildMessages } from "../prompts/tutor.js";

/** Logs the shape of each model input. Message text stays out of the logs. */
function traceInput(stage, messages) {
  console.log(`[model input] ${stage}: ${messages.map((m) => `${m.role}(${m.content.length})`).join(" > ")}`);
}

/** Without a memory the tutor is stateless: the model sees only the system prompt and this question. */
export const createTutor = ({ llm, stage, memory }) => async (conversationId, prompt) => {
  const messages = buildMessages(memory?.getHistory(conversationId) ?? [], prompt);
  traceInput(stage, messages);
  const response = await invokeText(llm, messages);
  // Reached only after a successful, non-empty reply.
  memory?.saveTurn(conversationId, prompt, response);
  return response;
};
