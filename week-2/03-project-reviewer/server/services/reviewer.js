import { invokeText } from "@course/shared/llm";
import { buildReviewMessages } from "../prompts/reviewer.js";

export const createReviewer = (llm) => ({
  draft: (rubric, submission) => invokeText(llm, buildReviewMessages(rubric, submission)),
});
