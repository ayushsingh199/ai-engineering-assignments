/** Runs the acceptance scenarios with the real model and a throwaway database. */
import mongoose from "mongoose";
import { createReport, paceGemini } from "@course/shared/evidence";
import { createLlm } from "@course/shared/llm";
import { connectDB } from "@course/shared/mongo";
import { serve, startMemoryMongo } from "@course/shared/testing";
import { createApp } from "../app.js";

paceGemini();
const llm = createLlm();
const db = await startMemoryMongo();
const report = createReport("Week 3, Assignment 03: live results");
let api = await serve(createApp({ llm }));
async function ask(name, conversationId, prompt) {
  const body = { conversationId, prompt };
  report.record(name, { path: "/api/tutor/chat", body }, await api.post("/api/tutor/chat", body));
}
const read = async (name, path) => report.record(name, { path }, await api.get(path));

await ask("First turn", "chat-a", "My preferred language is JavaScript.");
await api.close();
await mongoose.disconnect();
await connectDB(db.uri);
api = await serve(createApp({ llm }));
await ask("Same ID after a restart", "chat-a", "Which language do I prefer?");
await ask("Different ID", "chat-b", "Which language do I prefer?");
await read("List conversations", "/api/conversations");
await read("Read chat A", "/api/conversations/chat-a/messages");
await read("Unknown conversation", "/api/conversations/missing/messages");
report.save("../evidence/LIVE_RESULTS.md");
await api.close();
await db.stop();
