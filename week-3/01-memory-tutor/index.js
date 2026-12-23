import { listen } from "@course/shared/http";
import { createLlm } from "@course/shared/llm";
import { createApp } from "./app.js";

listen(createApp({ llm: createLlm() }), process.env.PORT || 8011, "Memory tutor");
