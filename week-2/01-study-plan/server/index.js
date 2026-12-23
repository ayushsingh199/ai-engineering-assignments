import "@course/shared/env";
import { connectDB } from "@course/shared/mongo";
import app from "./app.js";

try {
  await connectDB();
  const port = process.env.PORT || 8001;
  app.listen(port, "127.0.0.1", () => console.log("API listening on", port));
} catch (err) {
  console.error("Database startup failed:", err.name, err.message);
  process.exit(1);
}
