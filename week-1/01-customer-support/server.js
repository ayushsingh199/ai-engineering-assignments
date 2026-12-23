import { listen } from "@course/shared/http";
import { createSupportApp } from "./app.js";
import { createGemini } from "./client.js";

listen(createSupportApp(createGemini()), process.env.PORT || 3001, "Customer support");
