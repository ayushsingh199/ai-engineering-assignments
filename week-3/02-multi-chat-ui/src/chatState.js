/** Pure chat state. Every action names its chat, so a late reply cannot land in the wrong one. */

/** `messages` is null for a saved chat whose transcript has not been loaded yet. */
export const newChat = (id = crypto.randomUUID()) => ({ id, title: "New chat", messages: [], draft: "", pending: null, error: "" });

export function initialState(id) {
  const chat = newChat(id);
  return { activeId: chat.id, order: [chat.id], chats: { [chat.id]: chat } };
}

function updateChat(state, id, change) {
  const chat = state.chats[id];
  // The chat may have been removed while its request was running.
  return chat ? { ...state, chats: { ...state.chats, [id]: { ...chat, ...change(chat) } } } : state;
}

export function chatReducer(state, action) {
  const { type, id } = action;
  switch (type) {
    case "created":
      return { activeId: id, order: [id, ...state.order], chats: { ...state.chats, [id]: newChat(id) } };
    case "selected":
      return state.chats[id] ? { ...state, activeId: id } : state;
    case "drafted":
      return updateChat(state, id, () => ({ draft: action.text }));
    case "sent":
      return updateChat(state, id, () => ({ pending: action.prompt, draft: "", error: "" }));
    case "replied":
      return updateChat(state, id, (chat) => ({
        pending: null,
        title: chat.messages.length ? chat.title : action.prompt.slice(0, 60),
        messages: [...chat.messages, { role: "user", content: action.prompt }, { role: "assistant", content: action.response }],
      }));
    case "failed":
      // Give the question back for a retry, unless the student has started typing something else.
      return updateChat(state, id, (chat) => ({ pending: null, draft: chat.draft || chat.pending || "", error: action.error }));
    case "restored": {
      const saved = action.list.filter((row) => !state.chats[row.id]);
      const added = saved.map((row) => [row.id, { ...newChat(row.id), title: row.title, messages: null }]);
      return { ...state, order: [...state.order, ...saved.map((row) => row.id)], chats: { ...state.chats, ...Object.fromEntries(added) } };
    }
    case "loaded":
      return updateChat(state, id, (chat) => (chat.messages ? {} : { messages: action.messages, error: "" }));
    case "removed": {
      const { [id]: _removed, ...chats } = state.chats;
      const order = state.order.filter((other) => other !== id);
      if (!order.length) return initialState(action.replacementId);
      return { activeId: state.activeId === id ? order[0] : state.activeId, order, chats };
    }
    default:
      throw new Error(`Unknown chat action: ${type}`);
  }
}
