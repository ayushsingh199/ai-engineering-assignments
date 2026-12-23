import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { connectDB } from "@course/shared/mongo";
import { serve, startMemoryMongo, stubLlm } from "@course/shared/testing";
import { createApp } from "../app.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

let db, api, llm;
const ask = (conversationId, prompt) => api.post("/api/tutor/chat", { conversationId, prompt });
const counts = async () => [await Conversation.countDocuments(), await Message.countDocuments()];
const lastInput = () => llm.calls.at(-1).slice(1).map((m) => m.content);
const reply = (messages) => `re: ${messages.at(-1).content}`;

before(async () => {
  console.error = () => {};
  db = await startMemoryMongo();
  llm = stubLlm(reply);
  api = await serve(createApp({ llm }));
});
beforeEach(async () => {
  llm.calls.length = 0;
  llm.respond = reply;
  await Promise.all([Conversation.deleteMany(), Message.deleteMany()]);
});
after(async () => { await api?.close(); await db?.stop(); });

test("turns add two messages each and keep the original metadata", async () => {
  const long = "x".repeat(150);
  assert.deepEqual((await ask("a", long)).body, { conversationId: "a", response: `re: ${long}` });
  assert.deepEqual(await counts(), [1, 2]);
  const first = await Conversation.findById("a").lean();
  assert.equal(first.title, "x".repeat(100));
  await ask("a", "second");
  assert.deepEqual(await counts(), [1, 4]);
  const second = await Conversation.findById("a").lean();
  assert.equal(second.title, first.title);
  assert.deepEqual(second.createdAt, first.createdAt);
  assert.ok(second.updatedAt >= first.updatedAt);
});

test("history survives a restart and stays with its own ID", async () => {
  await ask("a", "JavaScript");
  await api.close();
  await mongoose.disconnect();
  await connectDB(db.uri);
  api = await serve(createApp({ llm }));
  await ask("a", "which?");
  assert.deepEqual(lastInput(), ["JavaScript", "re: JavaScript", "which?"]);
  assert.deepEqual(Object.keys(llm.calls.at(-1)[1]), ["role", "content"]);
  await ask("b", "which?");
  assert.deepEqual(lastInput(), ["which?"]);
});

test("list is newest activity first; reading returns ordered messages", async () => {
  await ask("a", "one");
  await ask("b", "two");
  await ask("a", "three");
  llm.calls.length = 0;
  const { body } = await api.get("/api/conversations");
  assert.deepEqual(body.map(({ id, title }) => [id, title]), [["a", "one"], ["b", "two"]]);
  assert.deepEqual(Object.keys(body[0]).sort(), ["id", "title", "updatedAt"]);
  assert.deepEqual((await api.get("/api/conversations/b/messages")).body, {
    conversationId: "b", messages: [{ role: "user", content: "two" }, { role: "assistant", content: "re: two" }],
  });
  assert.equal((await api.get("/api/conversations/missing/messages")).status, 404);
  assert.equal((await api.get("/api/conversations/bad%20id/messages")).status, 400);
  assert.equal(llm.calls.length, 0, "reading history never calls the model");
});

test("equal timestamps fall back to _id order", async () => {
  const createdAt = new Date();
  const ids = [1, 2, 3].map((n) => new mongoose.Types.ObjectId(String(n).padStart(24, "0")));
  await Message.collection.insertMany([2, 0, 1].map((i) => ({ _id: ids[i], conversationId: "a", role: "user", content: String(i), createdAt })));
  await ask("a", "next");
  assert.deepEqual(lastInput(), ["0", "1", "2", "next"]);
});

test("the retrieval index exists", async () => {
  const keys = (await Message.collection.indexes()).map((index) => JSON.stringify(index.key));
  assert.ok(keys.includes('{"conversationId":1,"createdAt":1,"_id":1}'));
});

test("invalid input and provider failures write nothing", async () => {
  for (const [id, prompt] of [["", "hi"], ["a b", "hi"], [{ $ne: 1 }, "hi"], ["a", " "]]) assert.equal((await ask(id, prompt)).status, 400);
  assert.equal(llm.calls.length, 0);
  for (const bad of [() => { throw new Error("down"); }, () => ""]) {
    llm.respond = bad;
    assert.equal((await ask("a", "hi")).status, 502);
  }
  assert.deepEqual(await counts(), [0, 0]);
});

test("a failed write is a 500, never a false success", async (t) => {
  t.mock.method(Message, "insertMany", async () => { throw new Error("disk full"); });
  assert.deepEqual(await ask("a", "hi"), { status: 500, body: { error: "Server error" } });
});

test("an unavailable database is a 500 and the model is not called", async () => {
  await mongoose.disconnect();
  assert.equal((await ask("a", "hi")).status, 500);
  assert.equal((await api.get("/api/conversations")).status, 500);
  assert.equal(llm.calls.length, 0);
});
