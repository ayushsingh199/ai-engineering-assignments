import { createHttpApp } from "@course/shared/http";
import { UpstreamError } from "@course/shared/errors";
import { requireText } from "@course/shared/validate";

/** Logs every tool LangChain really executes, including Tavily. */
const toolLogger = {
  handleToolStart(tool, input, runId, parentRunId, tags, metadata, name) {
    console.log(`[tool:start] ${name ?? tool?.name ?? tool?.id?.at(-1) ?? "tool"} ${input}`);
  },
  handleToolError(error) {
    console.error("[tool:error]", error.message);
  },
};

/** Run an agent for one user message. Returns its final text and the full message trace. */
export async function runAgent(agent, content) {
  let messages;
  try {
    ({ messages } = await agent.invoke(
      { messages: [{ role: "user", content }] },
      { callbacks: [toolLogger], recursionLimit: 25 },
    ));
  } catch (error) {
    throw new UpstreamError(error);
  }
  const last = messages.at(-1);
  const text = last?.type === "ai" && !last.tool_calls?.length ? last.text.trim() : "";
  if (!text) throw new UpstreamError(new Error("Agent finished without a text answer"));
  return { text, messages };
}

/** App with a single `{ prompt }` -> `{ response }` agent endpoint. */
export function createPromptApp(path, answer, registerMore = () => {}) {
  return createHttpApp((app) => {
    app.post(path, async (req, res) => {
      const prompt = requireText(req.body?.prompt, "prompt");
      res.json({ response: await answer(prompt) });
    });
    registerMore(app);
  });
}
