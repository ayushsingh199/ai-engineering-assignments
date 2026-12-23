import { TavilySearch } from "@langchain/tavily";
import { requireEnv } from "@course/shared/env";

export const createSearchTool = () =>
  new TavilySearch({
    tavilyApiKey: requireEnv("TAVILY_API_KEY"),
    maxResults: 5,
    topic: "general",
    searchDepth: "basic",
  });
