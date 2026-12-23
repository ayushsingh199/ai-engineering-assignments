import { listen } from "@course/shared/http";
import { createLlm } from "@course/shared/llm";
import { createSearchTool } from "../shared/search.js";
import { createShoppingApp } from "./app.js";

const app = createShoppingApp({ llm: createLlm(), searchTool: createSearchTool() });
listen(app, process.env.PORT || 3006, "Shopping advisor");
