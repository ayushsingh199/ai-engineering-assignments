/** Runs the tutor without a key. The reply reports what the model was sent, which makes isolation visible. */
import { listen } from "@course/shared/http";
import { stubLlm } from "@course/shared/testing";
import { createApp } from "../app.js";

const llm = stubLlm(async (messages) => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const prompt = messages.at(-1).content;
  if (prompt === "fail") throw new Error("Simulated provider failure");
  const earlier = messages.slice(1, -1).filter((m) => m.role === "user").map((m) => `"${m.content}"`);
  return `[Offline stub, not Gemini] Earlier questions I was sent: ${earlier.join(", ") || "none"}`;
});
listen(createApp({ llm }), process.env.PORT || 8011, "Memory tutor (offline stub)");
