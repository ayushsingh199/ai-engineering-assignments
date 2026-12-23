# Week 2, Assignment 02: interview preparation

Save a profile, generate questions for it, get feedback on an answer and return to that feedback later.

## Run

Copy `server/.env.example` to `server/.env` and fill it in, then use two terminals:

```sh
cd server && npm run dev
cd client && npm run dev     # http://localhost:5174
```

To try it without keys or MongoDB, run `npm run dev:offline` in `server`. It includes two sample profiles.

## API

| Request | Result |
| --- | --- |
| `POST /api/profiles` `{ role, experienceLevel, topics }` | 201 profile |
| `GET /api/profiles` | 200 list |
| `POST /api/practice/generate` `{ profileId, questionCount }` (1 to 10) | 201 practice set |
| `POST /api/practice/review` `{ profileId, question, answer, rubric? }` | 201 review |
| `GET /api/profiles/:id/reviews` | 200 list |
| `GET /api/profiles/:id/practice-sets` | 200 list (my addition, so questions survive a refresh) |

Errors: 400 invalid input, 404 unknown profile, 502 AI failure, 500 database failure. Failed AI calls save nothing.

## Model or code?

The model writes questions and feedback. Code validates input, loads the saved profile, and saves only successful replies. The candidate's answer is sent as JSON data, apart from the evaluator's rules.

Saving a review is not chatbot memory. Each model call receives one profile and one question, and earlier reviews are never sent back to the model.

**Bonus:** `rubric` can be `conceptual` (default) or `coding`, each with its own criteria.

## Tests

`npm test` in `server`. Real Gemini answers are in [`evidence/LIVE_RESULTS.md`](evidence/LIVE_RESULTS.md), and the screenshots beside it show them in the interface.
