import { createHttpApp } from "@course/shared/http";
import { requireConversationId, requireText } from "@course/shared/validate";
import { createArrayMemory } from "./services/arrayMemory.js";
import { createMapMemory } from "./services/mapMemory.js";
import { createTutor } from "./services/tutor.js";

const chatRoute = (tutor) => async (req, res) => {
  const conversationId = requireConversationId(req.body?.conversationId);
  const prompt = requireText(req.body?.prompt, "prompt");
  res.json({ conversationId, response: await tutor(conversationId, prompt) });
};

export function createApp({ llm }) {
  const memory = createMapMemory();
  return createHttpApp((app) => {
    // The assignment's API.
    app.post("/api/tutor/chat", chatRoute(createTutor({ llm, stage: "map", memory })));
    app.delete("/api/tutor/conversations/:id", (req, res) => {
      memory.clear(requireConversationId(req.params.id));
      res.sendStatus(204);
    });
    // Earlier stages, kept so the three behaviours can be compared.
    app.post("/api/stages/stateless/chat", chatRoute(createTutor({ llm, stage: "stateless" })));
    app.post("/api/stages/shared-array/chat", chatRoute(createTutor({ llm, stage: "shared-array", memory: createArrayMemory() })));
  });
}
