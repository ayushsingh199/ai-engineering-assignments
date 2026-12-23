import { listen } from "@course/shared/http";
import { createLlm } from "@course/shared/llm";
import { createApp } from "./app.js";
import { connectDB } from "@course/shared/mongo";

const app = createApp({ llm: createLlm() });
await connectDB();
listen(app, process.env.PORT || 8002, "Interview preparation API");
