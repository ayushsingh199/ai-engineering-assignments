import { listen } from "@course/shared/http";
import { createLlm } from "@course/shared/llm";
import { createSearchTool } from "../shared/search.js";
import { createCareerApp } from "./app.js";

const app = createCareerApp({ llm: createLlm(), searchTool: createSearchTool() });
listen(app, process.env.PORT || 3003, "Career research");
