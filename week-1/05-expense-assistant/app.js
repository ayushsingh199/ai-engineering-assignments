import { createAgent } from "langchain";
import { HttpError } from "@course/shared/errors";
import { createPromptApp, runAgent } from "../shared/agent.js";
import { createExpenseStore } from "./expenses.js";
import { createExpenseTools } from "./tools.js";

const SYSTEM_PROMPT = `You are a budgeting assistant. All amounts are INR for one simulated month.

- Call the tools before stating any figure, and use several when a question has several parts.
- Never do arithmetic yourself. For "can I spend X", pass X as proposedAmount to get_budget_status.
- If a category is not found, say there are no recorded expenses in it.
- Base savings advice on get_expense_breakdown and present it as a suggestion, not a fact.
- add_expense only prepares an entry. Tell the user it is not recorded yet and give them the exact confirmationId.
- Answer briefly in plain text.`;

export function createExpenseApp({ llm, store = createExpenseStore() }) {
  const agent = createAgent({ model: llm, tools: createExpenseTools(store), systemPrompt: SYSTEM_PROMPT });
  return createPromptApp("/expenses/chat", async (prompt) => (await runAgent(agent, prompt)).text, (app) => {
    // Bonus: the write happens here, on the user's own request, where the model cannot reach it.
    app.post("/expenses/confirm/:id", (req, res) => {
      const expense = store.confirm(req.params.id);
      if (!expense) throw new HttpError(404, "Unknown or already used confirmation ID");
      res.status(201).json({ expense });
    });
  });
}
