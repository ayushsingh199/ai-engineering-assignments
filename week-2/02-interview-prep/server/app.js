import { createHttpApp } from "@course/shared/http";
import { practiceController } from "./controllers/practice.js";
import { createProfile, listProfiles } from "./controllers/profiles.js";
import { createInterviewAI } from "./services/interviewAI.js";

export function createApp({ llm }) {
  const practice = practiceController(createInterviewAI(llm));
  return createHttpApp((app) => {
    app.route("/api/profiles").get(listProfiles).post(createProfile);
    app.get("/api/profiles/:id/reviews", practice.listReviews);
    app.get("/api/profiles/:id/practice-sets", practice.listSets);
    app.post("/api/practice/generate", practice.generate);
    app.post("/api/practice/review", practice.review);
  });
}
