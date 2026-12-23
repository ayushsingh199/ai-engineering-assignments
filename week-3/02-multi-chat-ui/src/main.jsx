import React from "react";
import { createRoot } from "react-dom/client";
import { api } from "@course/ui/api";
import "@course/ui/styles.css";
import ChatApp from "./ChatApp.jsx";

createRoot(document.getElementById("root")).render(
  <ChatApp
    title="Coding tutor"
    note="Chats are not saved. Refreshing the page clears this list."
    onDelete={(id) => api(`/tutor/conversations/${id}`, "DELETE")}
  />,
);
