# Week 3, Assignment 01: memory-enabled tutor

A coding tutor built in three stages, all still runnable so they can be compared.

| Stage | Endpoint | Behaviour |
| --- | --- | --- |
| Stateless | `POST /api/stages/stateless/chat` | Every question starts from nothing |
| Shared array | `POST /api/stages/shared-array/chat` | Remembers, but mixes all chats together |
| Map by ID | `POST /api/tutor/chat` | Each conversation has its own history |

[`evidence/MODEL_INPUTS.md`](evidence/MODEL_INPUTS.md) shows exactly what the model receives at each stage. `npm run trace` regenerates it without a key.

## Run

With `GEMINI_API_KEY` set (see the [main README](../../README.md)), `npm run dev` starts it on port 8011. `npm run dev:offline` needs no key.

## API

- `POST /api/tutor/chat` with `{ conversationId, prompt }` returns `{ conversationId, response }`.
- `DELETE /api/tutor/conversations/:id` clears one conversation and returns 204.

IDs are 1 to 100 letters, digits, hyphens or underscores. Errors: 400 invalid input, 502 AI failure. A failed turn is not stored.

## Limits

- **Not authentication.** Anyone who knows a conversation ID can use it.
- **Lost on restart.** The Map lives in the server's memory.
- **Grows without limit.** Every turn is stored and sent again, so long chats cost more and eventually exceed the model's context.
- **Simultaneous questions** in one conversation do not see each other, because both read the history before either is saved.

## Tests

`npm test`. The memory service tests use only Node's test runner (the bonus task). Real Gemini answers are in [`evidence/LIVE_RESULTS.md`](evidence/LIVE_RESULTS.md).
