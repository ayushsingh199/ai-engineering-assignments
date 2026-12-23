import test from "node:test";
import assert from "node:assert/strict";
import { serve } from "@course/shared/testing";
import { createExpenseApp } from "../05-expense-assistant/app.js";
import { createExpenseStore, starterExpenses } from "../05-expense-assistant/expenses.js";
import { createExpenseTools } from "../05-expense-assistant/tools.js";
import { call, quiet, script, toolResults } from "./helpers.js";

test("calculations match the assignment's reference table", () => {
  const store = createExpenseStore();
  assert.equal(store.total().total, 13500);
  assert.deepEqual(Object.fromEntries(store.breakdown().categories.map((c) => [c.category, c.amount])),
    { shopping: 5500, food: 2200, entertainment: 2200, travel: 1800, utilities: 1800 });
  assert.equal(store.breakdown().highestCategory, "shopping");
  assert.equal(store.byCategory(" Food ").total, 2200);
  assert.equal(store.byCategory("rent").found, false);
  assert.equal(store.budgetStatus().remaining, 6500);
  assert.deepEqual(store.budgetStatus(8000).proposal, { amount: 8000, affordable: false, remainingAfter: -1500, exceedsBy: 1500 });
  assert.equal(store.budgetStatus(6500).proposal.affordable, true);
});

test("empty and over-budget data", () => {
  assert.deepEqual(createExpenseStore([]).breakdown(), { currency: "INR", highestCategory: null, categories: [], total: 0 });
  assert.equal(createExpenseStore([{ id: 1, category: "x", amount: 30 }], 20).budgetStatus().overBudget, true);
});

test("tool schemas reject invalid arguments", async () => {
  const tools = Object.fromEntries(createExpenseTools(createExpenseStore()).map((t) => [t.name, t]));
  for (const amount of [0, -5, Infinity, "5"]) await assert.rejects(tools.add_expense.invoke({ category: "food", amount }));
  await assert.rejects(tools.get_category_expenses.invoke({ category: 1 }));
});

test("a combined question uses several tools", async (t) => {
  quiet(t);
  const llm = script([call("get_expense_breakdown"), call("get_budget_status")], "Shopping; INR 6,500 left.");
  const api = await serve(createExpenseApp({ llm }));
  t.after(api.close);
  assert.equal((await api.post("/expenses/chat", { prompt: "Highest category and budget left?" })).body.response, "Shopping; INR 6,500 left.");
  const [breakdown, budget] = toolResults(llm);
  assert.equal(breakdown.highestCategory, "shopping");
  assert.equal(budget.remaining, 6500);
  assert.equal((await api.post("/expenses/chat", {})).status, 400);
});

test("bonus: add_expense changes nothing until the user confirms, and only once", async (t) => {
  quiet(t);
  const store = createExpenseStore();
  const llm = script([call("add_expense", { category: "Food", amount: 500 })], "Please confirm.");
  const api = await serve(createExpenseApp({ llm, store }));
  t.after(api.close);
  await api.post("/expenses/chat", { prompt: "Add 500 for food" });
  assert.equal(store.total().total, 13500);
  const [{ confirmationId }] = toolResults(llm);
  assert.deepEqual(await api.post(`/expenses/confirm/${confirmationId}`), { status: 201, body: { expense: { id: 11, category: "food", amount: 500 } } });
  assert.equal(store.total().total, 14000);
  assert.equal((await api.post(`/expenses/confirm/${confirmationId}`)).status, 404);
  assert.equal(starterExpenses.length, 10);
});
