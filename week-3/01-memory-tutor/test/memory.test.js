import test from "node:test";
import assert from "node:assert/strict";
import { createMapMemory } from "../services/mapMemory.js";

test("unknown IDs start empty and are not created by reading", () => {
  const memory = createMapMemory();
  assert.deepEqual(memory.getHistory("new"), []);
  assert.equal(memory.clear("new"), false);
});

test("turns are kept in order and separated by ID", () => {
  const memory = createMapMemory();
  memory.saveTurn("a", "q1", "r1");
  memory.saveTurn("b", "other", "reply");
  memory.saveTurn("a", "q2", "r2");
  assert.deepEqual(memory.getHistory("a").map((m) => m.content), ["q1", "r1", "q2", "r2"]);
  assert.equal(memory.clear("a"), true);
  assert.deepEqual(memory.getHistory("a"), []);
  assert.equal(memory.getHistory("b").length, 2);
});

test("callers cannot change stored history", () => {
  const memory = createMapMemory();
  memory.saveTurn("__proto__", "q", "r");
  const history = memory.getHistory("__proto__");
  history[0].content = "changed";
  history.pop();
  assert.deepEqual(memory.getHistory("__proto__").map((m) => m.content), ["q", "r"]);
});
