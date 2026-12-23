/** Runs the API with a throwaway database and canned AI text, so the UI works without any keys. */
import { listen } from "@course/shared/http";
import { startMemoryMongo, stubLlm } from "@course/shared/testing";
import { createApp } from "../app.js";
import InterviewProfile from "../models/InterviewProfile.js";
import { profiles } from "./seed.js";

await startMemoryMongo();
await InterviewProfile.create(profiles);
const llm = stubLlm(([system]) => system.content.includes("practice questions")
  ? "[Offline stub, not Gemini]\n1. Explain closures.\n2. What does useEffect do?"
  : "[Offline stub, not Gemini]\nVerdict: Partially correct\nOne concrete improvement: mention lexical scope.");
listen(createApp({ llm }), process.env.PORT || 8002, "Interview preparation API (offline stub)");
