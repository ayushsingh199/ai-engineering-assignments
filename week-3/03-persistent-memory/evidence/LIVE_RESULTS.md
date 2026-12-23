# Week 3, Assignment 03: live results

Recorded 2026-12-23T09:34:24.380Z against the live configured model.

### First turn

Request:

```json
{
  "path": "/api/tutor/chat",
  "body": {
    "conversationId": "chat-a",
    "prompt": "My preferred language is JavaScript."
  }
}
```

Response (HTTP 200):

```json
{
  "conversationId": "chat-a",
  "response": "Got it! JavaScript is a fantastic language to learn. \n\nWhenever you're ready, let me know what you'd like to work on today—whether it's understanding a basic concept, fixing a bug, or writing some code together!"
}
```

### Same ID after a restart

Request:

```json
{
  "path": "/api/tutor/chat",
  "body": {
    "conversationId": "chat-a",
    "prompt": "Which language do I prefer?"
  }
}
```

Response (HTTP 200):

```json
{
  "conversationId": "chat-a",
  "response": "You prefer JavaScript!"
}
```

### Different ID

Request:

```json
{
  "path": "/api/tutor/chat",
  "body": {
    "conversationId": "chat-b",
    "prompt": "Which language do I prefer?"
  }
}
```

Response (HTTP 200):

```json
{
  "conversationId": "chat-b",
  "response": "Based on our conversation so far, we haven't talked about your preferences yet, so I do not know which programming language you prefer! \n\nWould you like to tell me your favorite, or are you trying to decide which one to learn?"
}
```

### List conversations

Request:

```json
{
  "path": "/api/conversations"
}
```

Response (HTTP 200):

```json
[
  {
    "id": "chat-b",
    "title": "Which language do I prefer?",
    "updatedAt": "2026-12-23T09:34:34.829Z"
  },
  {
    "id": "chat-a",
    "title": "My preferred language is JavaScript.",
    "updatedAt": "2026-12-23T09:34:29.444Z"
  }
]
```

### Read chat A

Request:

```json
{
  "path": "/api/conversations/chat-a/messages"
}
```

Response (HTTP 200):

```json
{
  "conversationId": "chat-a",
  "messages": [
    {
      "role": "user",
      "content": "My preferred language is JavaScript."
    },
    {
      "role": "assistant",
      "content": "Got it! JavaScript is a fantastic language to learn. \n\nWhenever you're ready, let me know what you'd like to work on today—whether it's understanding a basic concept, fixing a bug, or writing some code together!"
    },
    {
      "role": "user",
      "content": "Which language do I prefer?"
    },
    {
      "role": "assistant",
      "content": "You prefer JavaScript!"
    }
  ]
}
```

### Unknown conversation

Request:

```json
{
  "path": "/api/conversations/missing/messages"
}
```

Response (HTTP 404):

```json
{
  "error": "Conversation not found"
}
```
