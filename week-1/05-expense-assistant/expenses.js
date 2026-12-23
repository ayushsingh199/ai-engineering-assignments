import { randomUUID } from "node:crypto";

export const starterExpenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];
export const MONTHLY_BUDGET = 20000;

const normalise = (category) => category.trim().toLowerCase();
const sum = (rows) => rows.reduce((total, row) => total + row.amount, 0);

/** All arithmetic lives here, so every figure the assistant reports is computed in JavaScript. */
export function createExpenseStore(initial = starterExpenses, budget = MONTHLY_BUDGET) {
  const expenses = initial.map((row) => ({ ...row }));
  const pending = new Map();

  const total = () => ({ currency: "INR", total: sum(expenses), count: expenses.length });

  function byCategory(category) {
    const key = normalise(category);
    const rows = expenses.filter((row) => row.category === key);
    return rows.length
      ? { found: true, currency: "INR", category: key, total: sum(rows), count: rows.length }
      : { found: false, category: key, message: "No expenses recorded in this category", availableCategories: [...new Set(expenses.map((row) => row.category))] };
  }

  function breakdown() {
    const totals = {};
    for (const { category, amount } of expenses) totals[category] = (totals[category] ?? 0) + amount;
    const categories = Object.entries(totals)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
    return { currency: "INR", highestCategory: categories[0]?.category ?? null, categories, total: sum(expenses) };
  }

  function budgetStatus(proposedAmount) {
    const spent = sum(expenses);
    const status = { currency: "INR", budget, spent, remaining: budget - spent, overBudget: spent > budget };
    if (proposedAmount === undefined) return status;
    const remainingAfter = status.remaining - proposedAmount;
    return { ...status, proposal: { amount: proposedAmount, affordable: remainingAfter >= 0, remainingAfter, exceedsBy: Math.max(0, -remainingAfter) } };
  }

  /** Queue an expense. Nothing is recorded until the user confirms this exact proposal. */
  function propose({ category, amount }) {
    if (!Number.isFinite(amount) || amount <= 0) throw new RangeError("amount must be a positive number");
    const id = randomUUID();
    const expense = { category: normalise(category), amount };
    pending.set(id, expense);
    return { recorded: false, confirmationId: id, ...expense, currency: "INR" };
  }

  /** Record a proposal once. Returns null for an unknown or already used ID. */
  function confirm(id) {
    const proposal = pending.get(id);
    if (!proposal) return null;
    pending.delete(id);
    const expense = { id: Math.max(0, ...expenses.map((row) => row.id)) + 1, ...proposal };
    expenses.push(expense);
    return { ...expense };
  }

  return { total, byCategory, breakdown, budgetStatus, propose, confirm };
}
