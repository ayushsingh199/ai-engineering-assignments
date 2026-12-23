import { AIMessage } from "@langchain/core/messages";
import { fakeModel } from "@langchain/core/testing";
import { tool } from "@langchain/core/tools";
import { z } from "zod";

/** Scripted model: arrays become tool calls, strings become final answers. */
export function script(...steps) {
  return steps.reduce(
    (model, step) => (Array.isArray(step) ? model.respondWithTools(step) : model.respond(new AIMessage(step))),
    fakeModel(),
  );
}

export const call = (name, args = {}) => ({ name, args });

/** Parsed results of the tools the agent really executed, as the model saw them. */
export const toolResults = (model) =>
  model.calls.at(-1).messages.filter((m) => m.type === "tool").map((m) => JSON.parse(m.text));

/** Stand-in for Tavily that returns a fixed payload and counts its calls. */
export function fakeSearch(payload) {
  const queries = [];
  const search = tool(({ query }) => { queries.push(query); return JSON.stringify(payload); }, {
    name: "tavily_search", description: "Search the web", schema: z.object({ query: z.string() }),
  });
  return { search, queries };
}

export const quiet = (t) => {
  t.mock.method(console, "log", () => {});
  t.mock.method(console, "error", () => {});
};
