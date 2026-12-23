import { createHttpApp } from "@course/shared/http";
import { chat, listConversations, listMessages } from "./controllers/chat.js";

export const createApp = ({ llm }) => createHttpApp((app) => {
  app.post("/api/tutor/chat", chat(llm));
  app.get("/api/conversations", listConversations);
  app.get("/api/conversations/:id/messages", listMessages);
});
