# Week 3, Assignment 03: persistent conversation history

The tutor from Assignment 01 with MongoDB in place of the Map. The chat request and response are unchanged.

## Run

Copy `server/.env.example` to `server/.env` and fill it in, then use two terminals:

```sh
cd server && npm run dev
cd client && npm run dev     # http://localhost:5177
```

To try it without keys or MongoDB, run `npm run dev:offline` in `server`.

## API

| Request | Result |
| --- | --- |
| `POST /api/tutor/chat` `{ conversationId, prompt }` | 200 `{ conversationId, response }` |
| `GET /api/conversations` | 200 `[{ id, title, updatedAt }]`, latest activity first |
| `GET /api/conversations/:id/messages` | 200 `{ conversationId, messages }`, oldest first |

Errors: 400 invalid input, 404 unknown conversation (reading only), 502 AI failure, 500 database failure.

## How a turn works

1. Read this conversation's messages, sorted by `createdAt` and then `_id`, and keep only `role` and `content`.
2. Send the system prompt, those messages and the new question to the model. Storing history gives the model no memory by itself; this step does.
3. After a successful reply, upsert the conversation (the title is set only on the first turn), then insert both messages.
4. Respond only when the writes have finished.

For example, after one turn the database holds:

```text
conversations  { _id: "chat-a", title: "My preferred language is JavaScript.", createdAt, updatedAt }
messages       { conversationId: "chat-a", role: "user", content: "My preferred language is JavaScript.", ... }
               { conversationId: "chat-a", role: "assistant", content: "...", ... }
```

## Limits

- **The writes are not atomic.** If inserting messages fails, the client gets a 500 and the conversation may exist without that turn, or with only half of it.
- **IDs are not ownership.** Anyone who can reach the server can list and read every conversation.
- **Simultaneous questions** in one conversation do not see each other, and their turns may interleave.
- **History grows without limit**, and all of it is sent every time.

**Bonus:** the client reuses the Assignment 02 interface, so saved chats reopen after a refresh.

## Tests

`npm test` in `server` includes a reconnect that stands in for a restart. Real Gemini answers are in [`evidence/LIVE_RESULTS.md`](evidence/LIVE_RESULTS.md).
