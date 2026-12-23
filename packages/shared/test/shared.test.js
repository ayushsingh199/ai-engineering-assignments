import test from "node:test";
import assert from "node:assert/strict";
import { createHttpApp } from "../src/http.js";
import { generateText } from "../src/llm.js";
import { requireEnv } from "../src/env.js";
import { serve } from "../src/testing.js";
import { requireConversationId, requireInteger, requireText } from "../src/validate.js";

test("error handler hides internals and maps malformed JSON to 400", async (t) => {
  t.mock.method(console, "error", () => {});
  const api = await serve(createHttpApp((app) => {
    app.post("/boom", () => { throw new Error("secret detail"); });
    app.post("/ai", () => generateText(async () => { throw new Error("key=abc"); }));
  }));
  t.after(api.close);
  assert.deepEqual(await api.post("/boom", {}), { status: 500, body: { error: "Server error" } });
  assert.deepEqual(await api.post("/ai", {}), { status: 502, body: { error: "AI service failed. Please try again." } });
  assert.equal((await api.post("/boom", "{bad")).status, 400);
  assert.equal((await api.get("/missing")).status, 404);
});

test("validators accept boundaries and reject everything else", () => {
  assert.equal(requireText("  hi ", "x"), "hi");
  for (const bad of [undefined, null, 5, " ", "x".repeat(4001)]) assert.throws(() => requireText(bad, "x"), { status: 400 });
  assert.equal(requireInteger(10, "n", 1, 10), 10);
  for (const bad of [0, 11, 1.5, "5"]) assert.throws(() => requireInteger(bad, "n", 1, 10), { status: 400 });
  assert.equal(requireConversationId("a".repeat(100)), "a".repeat(100));
  for (const bad of ["", "a b", "a".repeat(101), { $ne: 1 }]) assert.throws(() => requireConversationId(bad), { status: 400 });
});

test("placeholder credentials count as missing", (t) => {
  process.env.TEST_ONLY_KEY = "your-key";
  t.after(() => delete process.env.TEST_ONLY_KEY);
  assert.throws(() => requireEnv("TEST_ONLY_KEY"), /Missing TEST_ONLY_KEY/);
});
