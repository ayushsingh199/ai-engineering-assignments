import { listen } from "@course/shared/http";
import { createLlm } from "@course/shared/llm";
import { createInterviewApp } from "./app.js";

listen(createInterviewApp({ llm: createLlm({ temperature: 0 }) }), process.env.PORT || 3002, "Interview evaluator");
