import React from "react";
import { createRoot } from "react-dom/client";
import { api } from "@course/ui/api";
import "@course/ui/styles.css";
import ChatApp from "multi-chat-ui/ChatApp";

// Bonus: the Assignment 02 interface, now backed by the history API.
const history = {
  list: () => api("/conversations"),
  messages: async (id) => (await api(`/conversations/${id}/messages`)).messages,
};

createRoot(document.getElementById("root")).render(
  <ChatApp title="Coding tutor" note="Chats are saved in MongoDB and reopen after a refresh." history={history} />,
);
