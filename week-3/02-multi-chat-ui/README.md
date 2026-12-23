# Week 3, Assignment 02: multi-conversation chat

A React interface for the [Assignment 01 tutor](../01-memory-tutor/README.md) with several independent chats.

## Run

```sh
cd ../01-memory-tutor && npm run dev     # or dev:offline, which needs no key
npm run dev                              # in this folder: http://localhost:5176
```

With the offline tutor, each reply lists the earlier questions it was sent, so isolation is visible. Send `fail` to see the error state.

## How it works

- [`src/chatState.js`](src/chatState.js) holds the state as a pure reducer: the active ID, the order, and one record per chat.
- Each new chat gets one `crypto.randomUUID()`, used for all its requests.
- You can switch chats while waiting. The ID is captured before the request, so the reply goes to the chat that asked.
- A failed request shows an error, adds nothing to the transcript and puts the question back in the box.

There are three different things here. The **UI state** is what this page shows, and a refresh clears it. The **server's Map** is what the tutor remembers until it restarts. The **model input** is the history the server sends with each question, and it is all the model ever knows.

**Bonus:** Delete chat clears the server's history for that ID as well as the local transcript.

## Tests

`npm test` covers the reducer. [`evidence`](evidence) has screenshots with real Gemini replies: an isolated second chat and the restored first chat. The error screenshot uses the offline tutor.
