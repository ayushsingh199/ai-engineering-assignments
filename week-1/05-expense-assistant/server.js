import { listen } from "@course/shared/http";
import { createLlm } from "@course/shared/llm";
import { createExpenseApp } from "./app.js";

listen(createExpenseApp({ llm: createLlm() }), process.env.PORT || 3005, "Expense assistant");
