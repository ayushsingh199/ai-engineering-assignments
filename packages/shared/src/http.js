import express from "express";
import { HttpError } from "./errors.js";

/**
 * Create an Express app with JSON parsing, the given routes, a 404 and one error handler.
 * Express 5 forwards rejected async handlers to that handler, so routes need no try/catch.
 */
export function createHttpApp(registerRoutes) {
  const app = express();
  app.use(express.json({ limit: "200kb" }));
  registerRoutes(app);
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use(errorHandler);
  return app;
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof HttpError) {
    if (err.status >= 500) console.error(`[${err.name}]`, err.cause?.message ?? err.message);
    return res.status(err.status).json({ error: err.message });
  }
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Request body is not valid JSON" });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body is too large" });
  if (err.name === "ValidationError") return res.status(400).json({ error: err.message });
  console.error("[unexpected]", err.name, err.message);
  return res.status(500).json({ error: "Server error" });
}

/** Listen on loopback only: these are local classroom apps without authentication. */
export function listen(app, port, name) {
  const server = app.listen(port, "127.0.0.1", (error) => {
    if (error) {
      console.error(`${name} could not start:`, error.message);
      process.exit(1);
    }
    console.log(`${name} running on http://localhost:${port}`);
  });
  return server;
}
