/** Runs the API with a throwaway database and canned AI text, so the UI works without any keys. */
import { listen } from "@course/shared/http";
import { startMemoryMongo, stubLlm } from "@course/shared/testing";
import { createApp } from "../app.js";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import { rubric, submission } from "./seed.js";

await startMemoryMongo();
const { _id } = await Rubric.create(rubric);
await Submission.create({ ...submission, rubricId: _id });
const llm = stubLlm(() => "[Offline stub, not Gemini]\nValidation\nObservation: the title check returns HTTP 400.\nMissing evidence: other fields.\nSuggestion: limit the title length.");
listen(createApp({ llm }), process.env.PORT || 8003, "Project reviewer API (offline stub)");
