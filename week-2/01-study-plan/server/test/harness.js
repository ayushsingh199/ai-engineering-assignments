import { randomUUID } from "node:crypto";
import { startMemoryMongo } from "@course/shared/testing";

/** Start StudyPilot on a throwaway database with one signed-in student. */
export async function startStudyPilot({ port = 0, live = false } = {}) {
  process.env.JWT_SECRET = randomUUID();
  if (!live) process.env.GEMINI_API_KEY = "offline";
  const { default: app } = await import("../app.js");
  const { llm } = await import("../services/llm.service.js");
  const db = await startMemoryMongo();
  const server = app.listen(port, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  let cookie = "";
  async function send(method, path, body) {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
      method, headers: { "Content-Type": "application/json", "X-StudyPilot": "1", Cookie: cookie }, body: JSON.stringify(body),
    });
    cookie = res.headers.get("set-cookie")?.split(";")[0] ?? cookie;
    return { status: res.status, body: res.status === 204 ? null : await res.json() };
  }
  const account = { email: "student@example.com", password: "classroom-test" };
  await send("POST", "/auth/signup", account);
  return {
    llm, send,
    async stop() { server.close(); server.closeAllConnections(); await db.stop(); },
  };
}
