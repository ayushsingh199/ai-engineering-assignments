import test from "node:test";
import assert from "node:assert/strict";
import { serve, stubLlm } from "@course/shared/testing";
import { createApp } from "../app.js";

async function setup(t) {
  t.mock.method(console, "log", () => {});
  t.mock.method(console, "error", () => {});
  const llm = stubLlm((messages) => `reply to ${messages.at(-1).content}`);
  const api = await serve(createApp({ llm }));
  t.after(api.close);
  const ask = (conversationId, prompt, path = "/api/tutor/chat") => api.post(path, { conversationId, prompt });
  return { api, llm, ask, lastInput: () => llm.calls.at(-1).slice(1).map((m) => m.content) };
}

test("stateless and shared-array stages show why isolated memory is needed", async (t) => {
  const { ask, lastInput } = await setup(t);
  for (const [stage, expected] of [
    ["stateless", ["which?"]],
    ["shared-array", ["JavaScript", "reply to JavaScript", "Python", "reply to Python", "which?"]],
  ]) {
    const path = `/api/stages/${stage}/chat`;
    await ask("a", "JavaScript", path);
    await ask("b", "Python", path);
    await ask("a", "which?", path);
    assert.deepEqual(lastInput(), expected);
  }
});

test("each chat recalls its own turns, with the current question once", async (t) => {
  const { ask, llm, lastInput } = await setup(t);
  assert.deepEqual((await ask("a", "JavaScript")).body, { conversationId: "a", response: "reply to JavaScript" });
  await ask("b", "Python");
  await ask("a", "which?");
  assert.deepEqual(lastInput(), ["JavaScript", "reply to JavaScript", "which?"]);
  assert.deepEqual(llm.calls.at(-1).map((m) => m.role), ["system", "user", "assistant", "user"]);
  await ask("b", "which?");
  assert.deepEqual(lastInput(), ["Python", "reply to Python", "which?"]);
});

test("clearing one chat leaves the other alone", async (t) => {
  const { api, ask, lastInput } = await setup(t);
  await ask("a", "JavaScript");
  await ask("b", "Python");
  assert.equal((await api.delete("/api/tutor/conversations/a")).status, 204);
  await ask("a", "which?");
  assert.deepEqual(lastInput(), ["which?"]);
  await ask("b", "which?");
  assert.equal(lastInput().length, 3);
  assert.equal((await api.delete("/api/tutor/conversations/bad%20id")).status, 400);
});

test("a new process starts with no history", async (t) => {
  const first = await setup(t);
  await first.ask("a", "JavaScript");
  const restarted = await setup(t);
  await restarted.ask("a", "which?");
  assert.deepEqual(restarted.lastInput(), ["which?"]);
});

test("failed or empty replies leave history unchanged", async (t) => {
  const { ask, llm, lastInput } = await setup(t);
  await ask("a", "one");
  const { respond } = llm;
  for (const bad of [() => { throw new Error("down"); }, () => "  "]) {
    llm.respond = bad;
    assert.equal((await ask("a", "lost")).status, 502);
  }
  llm.respond = respond;
  await ask("a", "two");
  assert.deepEqual(lastInput(), ["one", "reply to one", "two"]);
});

test("invalid IDs and prompts are 400 without a model call", async (t) => {
  const { ask, llm } = await setup(t);
  for (const id of [undefined, "", "a b", "x".repeat(101), 7]) assert.equal((await ask(id, "hi")).status, 400);
  for (const prompt of [undefined, " ", 7, "x".repeat(4001)]) assert.equal((await ask("a", prompt)).status, 400);
  assert.equal(llm.calls.length, 0);
});
