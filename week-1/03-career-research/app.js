import { createAgent } from "langchain";
import { HttpError } from "@course/shared/errors";
import { createHttpApp } from "@course/shared/http";
import { requireInteger, requireText } from "@course/shared/validate";
import { runAgent } from "../shared/agent.js";
import { removeUnretrievedLinks, retrievedUrls } from "../shared/evidence.js";
import { SYSTEM_PROMPT, buildProfileMessage } from "./prompt.js";

const NO_EVIDENCE =
  "Note: live search returned no usable results for this request, so nothing below is verified current market evidence.\n\n";

function parseProfile(body = {}) {
  const { currentSkills, weeksAvailable = 4 } = body;
  if (!Array.isArray(currentSkills) || currentSkills.length > 50) {
    throw new HttpError(400, "currentSkills must be an array of at most 50 strings");
  }
  return {
    targetRole: requireText(body.targetRole, "targetRole", 100),
    currentSkills: currentSkills.map((skill, i) => requireText(skill, `currentSkills[${i}]`, 100)),
    experienceLevel: requireText(body.experienceLevel, "experienceLevel", 100),
    location: requireText(body.location, "location", 100),
    weeksAvailable: requireInteger(weeksAvailable, "weeksAvailable", 1, 12),
  };
}

export function createCareerApp({ llm, searchTool }) {
  const agent = createAgent({ model: llm, tools: [searchTool], systemPrompt: SYSTEM_PROMPT });
  return createHttpApp((app) => {
    app.post("/career/analyze", async (req, res) => {
      const profile = parseProfile(req.body);
      const { text, messages } = await runAgent(agent, buildProfileMessage(profile));
      // The prompt asks for grounding; these two checks enforce it.
      const grounded = removeUnretrievedLinks(text, messages);
      res.json({ response: retrievedUrls(messages).length ? grounded : NO_EVIDENCE + grounded });
    });
  });
}
