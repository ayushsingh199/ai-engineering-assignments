import test from "node:test";
import assert from "node:assert/strict";
import { chatReducer, initialState } from "../src/chatState.js";

const run = (state, ...actions) => actions.reduce(chatReducer, state);
const turn = (id, prompt) => [{ type: "sent", id, prompt }, { type: "replied", id, prompt, response: `re: ${prompt}` }];

test("the first chat gets a UUID", () => {
  assert.match(initialState().activeId, /^[\da-f-]{36}$/);
});

test("new chats are blank and switching restores each transcript", () => {
  let state = run(initialState("a"), ...turn("a", "React?"), { type: "created", id: "b" });
  assert.equal(state.activeId, "b");
  assert.deepEqual(state.chats.b.messages, []);
  state = run(state, ...turn("b", "SQL?"), { type: "selected", id: "a" });
  assert.deepEqual(state.chats.a.messages.map((m) => m.content), ["React?", "re: React?"]);
  assert.equal(state.chats.a.title, "React?");
  assert.equal(state.chats.b.title, "SQL?");
});

test("a reply that arrives after switching goes to the chat that asked", () => {
  const state = run(initialState("a"), { type: "sent", id: "a", prompt: "q" }, { type: "created", id: "b" },
    { type: "replied", id: "a", prompt: "q", response: "r" });
  assert.equal(state.activeId, "b");
  assert.equal(state.chats.a.messages.length, 2);
  assert.equal(state.chats.b.messages.length, 0);
});

test("a failure adds no messages and returns the question for a retry", () => {
  const failed = run(initialState("a"), { type: "sent", id: "a", prompt: "q" }, { type: "failed", id: "a", error: "AI service failed" });
  assert.deepEqual([failed.chats.a.messages, failed.chats.a.draft, failed.chats.a.error, failed.chats.a.pending], [[], "q", "AI service failed", null]);
  const typed = run(initialState("a"), { type: "sent", id: "a", prompt: "q" }, { type: "drafted", id: "a", text: "new" }, { type: "failed", id: "a", error: "x" });
  assert.equal(typed.chats.a.draft, "new");
});

test("deleting keeps one chat open and ignores late replies", () => {
  const two = run(initialState("a"), { type: "created", id: "b" }, { type: "removed", id: "b" });
  assert.deepEqual([two.activeId, two.order], ["a", ["a"]]);
  const last = run(two, { type: "removed", id: "a", replacementId: "c" }, { type: "replied", id: "a", prompt: "q", response: "r" });
  assert.deepEqual([last.activeId, Object.keys(last.chats)], ["c", ["c"]]);
});

test("saved chats are listed unloaded, then filled once", () => {
  const state = run(initialState("a"), { type: "restored", list: [{ id: "s", title: "Saved" }, { id: "a", title: "dup" }] });
  assert.deepEqual(state.order, ["a", "s"]);
  assert.equal(state.chats.s.messages, null);
  const loaded = run(state, { type: "loaded", id: "s", messages: [{ role: "user", content: "x" }] }, { type: "loaded", id: "s", messages: [] });
  assert.equal(loaded.chats.s.messages.length, 1);
});
