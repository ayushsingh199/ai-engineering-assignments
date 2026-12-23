/** Runs the acceptance conversation against the real model. */
import { createReport, paceGemini } from "@course/shared/evidence";
import { createLlm } from "@course/shared/llm";
import { serve } from "@course/shared/testing";
import { createApp } from "../app.js";

paceGemini();
const api = await serve(createApp({ llm: createLlm() }));
const report = createReport("Week 3, Assignment 01: live results");
async function ask(name, conversationId, prompt, path = "/api/tutor/chat") {
  const body = { conversationId, prompt };
  report.record(name, { path, body }, await api.post(path, body));
}
const which = "Which language do I prefer?";
await ask("Stateless: first message", "s-1", "My preferred language is JavaScript.", "/api/stages/stateless/chat");
await ask("Stateless: follow-up", "s-1", which, "/api/stages/stateless/chat");
await ask("Chat A: first message", "chat-a", "My preferred language is JavaScript. Show a tiny closure example.");
await ask("Chat B: first message", "chat-b", "My preferred language is Python.");
await ask("Chat A: recall", "chat-a", which);
await ask("Chat B: recall", "chat-b", which);
await ask("Chat A: simplify the previous example", "chat-a", "Simplify the previous example.");
report.record("Clear chat A", { path: "DELETE /api/tutor/conversations/chat-a" }, await api.delete("/api/tutor/conversations/chat-a"));
await ask("Chat A after clearing", "chat-a", which);
await ask("Chat B after clearing A", "chat-b", which);
await ask("Empty prompt", "chat-a", "");
report.save("evidence/LIVE_RESULTS.md");
await api.close();
