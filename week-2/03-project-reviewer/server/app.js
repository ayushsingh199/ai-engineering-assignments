import { createHttpApp } from "@course/shared/http";
import { reviewsController } from "./controllers/reviews.js";
import { createRubric, listRubrics } from "./controllers/rubrics.js";
import { createSubmission, listSubmissions } from "./controllers/submissions.js";
import { createReviewer } from "./services/reviewer.js";

export function createApp({ llm }) {
  const reviews = reviewsController(createReviewer(llm));
  return createHttpApp((app) => {
    app.route("/api/rubrics").get(listRubrics).post(createRubric);
    app.route("/api/submissions").get(listSubmissions).post(createSubmission);
    app.route("/api/submissions/:id/reviews").get(reviews.list).post(reviews.generate);
    app.patch("/api/reviews/:id/approve", reviews.approve);
  });
}
