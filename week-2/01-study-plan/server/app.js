import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { HttpError } from "@course/shared/errors";
import goals from "./routes/goals.js";
import plans from "./routes/plans.js";
import ai from "./routes/ai.js";
import auth, { apiGuard, requireUser } from "./routes/auth.js";

const app = express();
app.use(cors({ credentials: true, origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
// A 50,000 character plan can take up to 200 kB in UTF-8.
app.use(express.json({ limit: "300kb" }));
app.get("/", (req, res) => res.json({ message: "StudyPilot API is running" }));
app.use("/api", cookieParser(), apiGuard);
app.use("/api/auth", auth);
app.use("/api", requireUser);
app.use("/api/goals", goals);
app.use("/api/plans", plans);
app.use("/api/ai", ai);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, req, res, next) => {
  if (err instanceof HttpError) {
    if (err.status >= 500) console.error(err.name, err.cause?.message);
    return res.status(err.status).json({ error: err.message });
  }
  if (err.name === "ValidationError" || err.name === "CastError" || err.status === 400) {
    return res.status(400).json({ error: err.message });
  }
  if (err.status === 413) return res.status(413).json({ error: "Request body is too large" });
  console.error(err.name);
  res.status(500).json({ error: "Server error" });
});
export default app;
