import React, { useEffect, useReducer, useRef } from "react";
import { api } from "@course/ui/api";
import { chatReducer, initialState } from "./chatState.js";

/**
 * Multi-conversation chat.
 * `history` ({ list, messages }) reopens saved chats; without it chats live only in this page.
 * `onDelete` clears the server copy of a chat; without it the delete button is hidden.
 */
export default function ChatApp({ title, note, history, onDelete }) {
  const [state, dispatch] = useReducer(chatReducer, undefined, () => initialState());
  const transcript = useRef(null);
  const chat = state.chats[state.activeId];
  const { id, messages, pending, error, draft } = chat;

  useEffect(() => {
    history?.list()
      .then((list) => dispatch({ type: "restored", list }))
      .catch((err) => dispatch({ type: "failed", id, error: `Saved chats could not be loaded. ${err.message}` }));
  }, []);

  function loadMessages() {
    history.messages(id)
      .then((loaded) => dispatch({ type: "loaded", id, messages: loaded }))
      .catch((err) => dispatch({ type: "failed", id, error: err.message }));
  }
  useEffect(() => { if (!messages) loadMessages(); }, [id]);

  useEffect(() => {
    if (transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [id, messages, pending]);

  async function send(event) {
    event.preventDefault();
    const prompt = draft.trim();
    if (!prompt || pending || !messages) return;
    // `id` is captured here, so the reply returns to this chat even if another one is open by then.
    dispatch({ type: "sent", id, prompt });
    try {
      const { response } = await api("/tutor/chat", "POST", { conversationId: id, prompt });
      dispatch({ type: "replied", id, prompt, response });
    } catch (err) {
      dispatch({ type: "failed", id, error: err.message });
    }
  }

  async function remove() {
    try {
      await onDelete(id);
      dispatch({ type: "removed", id, replacementId: crypto.randomUUID() });
    } catch (err) {
      dispatch({ type: "failed", id, error: err.message });
    }
  }

  return (
    <>
      <header><strong>{title}</strong><span className="muted">{note}</span></header>
      <main className="split">
        <div className="list" aria-label="Chats">
          <button className="new" onClick={() => dispatch({ type: "created", id: crypto.randomUUID() })}>New chat</button>
          {state.order.map((key) => (
            <button key={key} aria-pressed={key === id} onClick={() => dispatch({ type: "selected", id: key })}>
              {state.chats[key].title}{state.chats[key].pending && " (replying…)"}
            </button>
          ))}
        </div>
        <section className="panel">
          <h1>{chat.title}</h1>
          <p className="muted">Conversation ID: {id}</p>
          <div className="transcript" ref={transcript} role="log">
            {messages?.length === 0 && !pending && <p className="muted">Ask a coding question to begin.</p>}
            {messages?.map((m, i) => <div className={`bubble ${m.role}`} key={i}>{m.content}</div>)}
            {pending && <><div className="bubble user waiting">{pending}</div><p role="status">Waiting for a reply…</p></>}
            {!messages && !error && <p role="status">Loading messages…</p>}
          </div>
          {error && <p className="error" role="alert">{error} {!messages && <button className="secondary" onClick={loadMessages}>Retry</button>}</p>}
          <form onSubmit={send}>
            <label>Message<textarea maxLength={4000} value={draft} onChange={(e) => dispatch({ type: "drafted", id, text: e.target.value })} /></label>
            <div className="actions">
              <button disabled={!draft.trim() || !!pending || !messages}>Send</button>
              {onDelete && <button type="button" className="secondary" disabled={!!pending} onClick={remove}>Delete chat</button>}
            </div>
          </form>
        </section>
      </main>
    </>
  );
}
