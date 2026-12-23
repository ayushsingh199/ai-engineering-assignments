import { listen } from "@course/shared/http";
import { createLlm } from "@course/shared/llm";
import { connectDB } from "@course/shared/mongo";
import { createApp } from "./app.js";

const app = createApp({ llm: createLlm() });
await connectDB();
listen(app, process.env.PORT || 8003, "Project reviewer API");
