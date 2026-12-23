# Week 1: AI backends

Six independent Express apps. Each folder has `server.js` (starts it), `app.js` (the endpoint) and its prompt or business logic.

Install and add keys as described in the [main README](../README.md), then run a command from this folder:

| Command | Endpoint | Body |
| --- | --- | --- |
| `npm run a1` | `POST localhost:3001/support/reply` | `customerName`, `complaint`, `tone` (professional, friendly or apologetic) |
| `npm run a2` | `POST localhost:3002/interview/evaluate` | `topic`, `difficulty`, `question`, `candidateAnswer`, optional `referenceAnswer` |
| `npm run a3` | `POST localhost:3003/career/analyze` | `targetRole`, `currentSkills` (array), `experienceLevel`, `location`, optional `weeksAvailable` (1 to 12) |
| `npm run a4` | `POST localhost:3004/helpdesk/chat` | `prompt` |
| `npm run a5` | `POST localhost:3005/expenses/chat` | `prompt` |
| `npm run a6` | `POST localhost:3006/shopping/chat` | `prompt` |

```sh
curl localhost:3005/expenses/chat -H 'Content-Type: application/json' \
  -d '{"prompt":"Where am I spending the most and how much budget is left?"}'
```

Success is `200 {"response": "..."}`. Invalid input is `400` and never reaches the model. A failed or empty AI reply is `502`.

## Design notes

- **Rules in code, wording in the model.** Totals, filters, stock and budget checks are plain JavaScript functions, tested without AI. The tools are thin wrappers with Zod schemas.
- **User text is data.** Instructions go in the system prompt. User input goes in the user message, as JSON where it has several fields.
- **Sources are checked.** In 03 and 06, any link in the answer that Tavily did not return is removed. In 03, an answer with no usable search results starts with a note saying so.
- **Tool calls are logged** as `[tool:start] name input` by a LangChain callback, so the log shows what really ran.
- **The helpdesk prompt lists topics, not policies**, so an answer has to come from the tool.

## Bonus work

- 02 grades against an optional reference answer.
- 03 adapts the roadmap to `weeksAvailable`.
- 05 has `add_expense`, which only prepares an entry. The user records it with `POST /expenses/confirm/:id`, which the model cannot call. Changes are in memory and reset on restart.
- 06 has `calculate_bundle`, which totals several products and checks stock and budget.

## Limits

The prompts ask the model to use tools and stay grounded, but it can still choose badly. Check the tool log when judging an answer. Interview scores are AI opinions, not grades.

## Tests

`npm test` covers the acceptance rules without keys. `npm run evidence` sends the assignment's acceptance prompts to the real model and saves [`evidence/LIVE_RESULTS.md`](evidence/LIVE_RESULTS.md), including the tool log. The `responses-*.png` images beside it are that report, rendered per assignment.
