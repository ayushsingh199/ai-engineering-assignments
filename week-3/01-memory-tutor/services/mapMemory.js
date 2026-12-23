/** Stage 3: one message list per conversation ID, held in RAM until the process stops. */
export function createMapMemory() {
  const conversations = new Map();
  return {
    /** Copies, so callers cannot change stored history. Unknown IDs start empty. */
    getHistory: (id) => (conversations.get(id) ?? []).map((message) => ({ ...message })),
    /** Both messages go in together, so a history never holds half a turn. */
    saveTurn(id, prompt, response) {
      if (!conversations.has(id)) conversations.set(id, []);
      conversations.get(id).push({ role: "user", content: prompt }, { role: "assistant", content: response });
    },
    clear: (id) => conversations.delete(id),
  };
}
