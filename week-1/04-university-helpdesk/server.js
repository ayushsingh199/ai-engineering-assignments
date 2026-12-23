import { listen } from "@course/shared/http";
import { createLlm } from "@course/shared/llm";
import { createHelpdeskApp } from "./app.js";

listen(createHelpdeskApp({ llm: createLlm() }), process.env.PORT || 3004, "University helpdesk");
