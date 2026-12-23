/** Runs the API with a throwaway database and a stub model that reports what it was sent. */
import { listen } from "@course/shared/http";
import { startMemoryMongo, stubLlm } from "@course/shared/testing";
import { createApp } from "../app.js";

await startMemoryMongo();
const llm = stubLlm((messages) => {
  const earlier = messages.slice(1, -1).filter((m) => m.role === "user").map((m) => `"${m.content}"`);
  return `[Offline stub, not Gemini] Earlier questions I was sent: ${earlier.join(", ") || "none"}`;
});
listen(createApp({ llm }), process.env.PORT || 8013, "Persistent tutor (offline stub)");
