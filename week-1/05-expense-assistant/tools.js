import { tool } from "@langchain/core/tools";
import { z } from "zod";

const none = z.object({});
const category = z.string().trim().min(1).max(50);
const amount = z.number().finite().positive();

export function createExpenseTools(store) {
  const define = (name, description, schema, run) =>
    tool((input) => JSON.stringify(run(input)), { name, description, schema });

  return [
    define("get_total_expenses", "Total amount spent this month in INR.", none, () => store.total()),
    define(
      "get_category_expenses",
      "Amount spent in one category. Reports when the category has no recorded expenses.",
      z.object({ category: category.describe("Spending category, for example 'food'") }),
      (input) => store.byCategory(input.category),
    ),
    define(
      "get_expense_breakdown",
      "Spending grouped by category, highest first. Use for comparisons, the highest category and savings advice.",
      none,
      () => store.breakdown(),
    ),
    define(
      "get_budget_status",
      "Monthly budget, amount spent and balance left. Pass proposedAmount to check whether a planned purchase fits.",
      z.object({ proposedAmount: amount.optional().describe("Planned extra spending in INR") }),
      (input) => store.budgetStatus(input.proposedAmount),
    ),
    define(
      "add_expense",
      "Prepare a new expense when the user asks to add one. It is NOT recorded until the user confirms the returned confirmationId.",
      z.object({ category: category.describe("Spending category"), amount: amount.describe("Amount in INR") }),
      (input) => store.propose(input),
    ),
  ];
}
