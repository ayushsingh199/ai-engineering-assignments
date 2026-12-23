# Week 2, Assignment 03: project review dashboard

An instructor saves a rubric and a synthetic submission, asks for an AI draft, edits it and approves it.

## Run

Copy `server/.env.example` to `server/.env` and fill it in, then use two terminals:

```sh
cd server && npm run dev
cd client && npm run dev     # http://localhost:5175
```

To try it without keys or MongoDB, run `npm run dev:offline` in `server`. It includes a sample rubric and submission.

## API

| Request | Result |
| --- | --- |
| `POST /api/rubrics` `{ title, assignmentInstructions, criteria: [{ name, description }] }` | 201 rubric |
| `GET /api/rubrics` | 200 list (my addition, for the form) |
| `POST /api/submissions` `{ rubricId, projectName, summary, codeExcerpt? }` | 201 submission |
| `GET /api/submissions` | 200 list |
| `POST /api/submissions/:id/reviews` | 201 draft review |
| `GET /api/submissions/:id/reviews` | 200 list |
| `PATCH /api/reviews/:id/approve` `{ finalFeedback }` | 200 approved review |

Errors: 400 invalid input, 404 missing record, 409 repeated approval, 502 AI failure, 500 database failure.

## Model or code?

The model suggests feedback text. It cannot approve anything: approval is a separate request made by a person, and the database allows it once. `draftFeedback` never changes, and the instructor's version is stored in `finalFeedback`.

The rubric goes in the system prompt and the submission goes in the user message as untrusted JSON. The model is told to report missing evidence and never to claim it ran the code. That is an instruction, not a guarantee, which is one reason a person approves the text.

**Bonus:** extra drafts can be generated for comparison. An approved review is never replaced, and a unique index allows only one per submission.

Approving updates the review and then the submission. If the second write fails, approving again returns 409 and repairs the submission's status.

## Tests

`npm test` in `server`. Real Gemini answers are in [`evidence/LIVE_RESULTS.md`](evidence/LIVE_RESULTS.md), and the screenshots beside it show them in the interface.
