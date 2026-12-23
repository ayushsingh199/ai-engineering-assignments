/**
 * Stage 2, for demonstration only: one array shared by every caller.
 * It ignores the conversation ID, so different chats see each other's messages.
 */
export function createArrayMemory() {
  const messages = [];
  return {
    getHistory: () => messages.map((message) => ({ ...message })),
    saveTurn: (conversationId, prompt, response) => {
      messages.push({ role: "user", content: prompt }, { role: "assistant", content: response });
    },
  };
}
