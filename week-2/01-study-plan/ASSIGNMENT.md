# Week 2, Assignment 01: study plan preview

This extends the class project, StudyPilot. The original app and its [README](README.md) are the instructor's work. My changes:

| File | Change |
| --- | --- |
| [`server/services/planRules.service.js`](server/services/planRules.service.js) | Day and hour calculations, tested without AI |
| [`server/controllers/planPreview.js`](server/controllers/planPreview.js) | Preview and confirm endpoints |
| [`server/services/planner.service.js`](server/services/planner.service.js), [`server/prompts/GoalPrompt.js`](server/prompts/GoalPrompt.js) | Generation separated from saving; the prompt states the daily limit |
| [`server/app.js`](server/app.js) | App split from startup so it can be tested |
| [`client/src/pages/AiPlanPreview.jsx`](client/src/pages/AiPlanPreview.jsx) | Preview, regenerate, edit and confirm |
| [`server/test`](server/test) | New tests; the class test now runs on a temporary database |

The old `POST /api/plans/generate` is gone because it saved a plan the student had not seen.

## Run

Set `MONGO_URI`, `JWT_SECRET` and `GEMINI_API_KEY` in `server/.env`, then use two terminals:

```sh
cd server && npm run dev
cd client && npm run dev     # http://localhost:5173
```

After signing up, `npm run seed -- you@example.com` in `server` adds the React goal from the assignment. To try it without keys, run `npm run dev:offline` instead and sign in as `student@example.com` with `classroom-test`.

## API

Both endpoints need a signed-in session and the `X-StudyPilot: 1` header, like the rest of StudyPilot.

- `POST /api/plans/preview` with `{ goalId }` returns `goalId`, `days`, `availableHours`, `goalVersion`, `previewId` and `generatedPlan`. It saves nothing.
- `POST /api/plans/confirm` with `{ goalId, goalVersion, generatedPlan, previewId? }` returns the saved plan (201). Sending the same `previewId` again returns the same plan (200).

Errors: 400 invalid input, past deadline or over 30 days; 404 unknown goal, or one owned by another student; 409 goal edited since the preview; 502 AI failure; 500 database failure.

## Model or code?

The model writes the plan text. JavaScript and MongoDB decide everything else: the hours come from the saved goal, dates are inclusive UTC days, and stale or repeated confirmations are caught. A prompt can ask for "at most 1.5 hours a day", but only code can guarantee a rule, so the student reviews the text before saving it.

## Limits

- The server does not check that confirmed text came from the model, because the student may edit it.
- An edit made in the instant between the version check and the save would be missed.
- Days are UTC, so shortly after midnight in India "today" is still the previous day.
