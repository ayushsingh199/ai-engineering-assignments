# Week 3, Assignment 01: live results

Recorded 2026-12-23T09:33:40.514Z against the live configured model.

### Stateless: first message

Request:

```json
{
  "path": "/api/stages/stateless/chat",
  "body": {
    "conversationId": "s-1",
    "prompt": "My preferred language is JavaScript."
  }
}
```

Response (HTTP 200):

```json
{
  "conversationId": "s-1",
  "response": "Got it! JavaScript is a fantastic language to learn. \n\nWhenever you're ready, let me know what you'd like to work on today—whether it's learning a new concept, fixing a bug, or looking at a code example. What are we working on?"
}
```

### Stateless: follow-up

Request:

```json
{
  "path": "/api/stages/stateless/chat",
  "body": {
    "conversationId": "s-1",
    "prompt": "Which language do I prefer?"
  }
}
```

Response (HTTP 200):

```json
{
  "conversationId": "s-1",
  "response": "We haven't chatted before, so I don't know which programming language you prefer yet! \n\nWhich language are you working with or learning right now?"
}
```

### Chat A: first message

Request:

```json
{
  "path": "/api/tutor/chat",
  "body": {
    "conversationId": "chat-a",
    "prompt": "My preferred language is JavaScript. Show a tiny closure example."
  }
}
```

Response (HTTP 200):

```json
{
  "conversationId": "chat-a",
  "response": "Here is a tiny JavaScript example of a closure! \n\nA closure is just a function that remembers and has access to variables from its outer scope, even after that outer function has finished running.\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is a variable in the outer function\n  \n  return function() {\n    console.log(\"Hello, \" + name + \"!\");\n  };\n}\n\nconst sayHelloToAlice = createGreeter(\"Alice\");\n\nsayHelloToAlice(); // Prints: Hello, Alice!\n```\n\n### Why does this happen?\nEven though `createGreeter` has finished running by the time we call `sayHelloToAlice()`, the inner function still remembers the variable `name` (\"Alice\"). That remembered connection is a closure! \n\nDoes this make sense, or would you like to see another tiny example?"
}
```

### Chat B: first message

Request:

```json
{
  "path": "/api/tutor/chat",
  "body": {
    "conversationId": "chat-b",
    "prompt": "My preferred language is Python."
  }
}
```

Response (HTTP 200):

```json
{
  "conversationId": "chat-b",
  "response": "Got it! Python is a fantastic language to learn. \n\nWhenever you are ready, let me know what you would like to work on today. We can start with the absolute basics, look at a specific concept, or work through a coding problem together. What's on your mind?"
}
```

### Chat A: recall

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
  "response": "Based on our conversation, you prefer JavaScript!"
}
```

### Chat B: recall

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
  "response": "You prefer Python!"
}
```

### Chat A: simplify the previous example

Request:

```json
{
  "path": "/api/tutor/chat",
  "body": {
    "conversationId": "chat-a",
    "prompt": "Simplify the previous example."
  }
}
```

Response (HTTP 200):

```json
{
  "conversationId": "chat-a",
  "response": "Here is an even simpler version of the closure:\n\n```javascript\nfunction makeCounter() {\n  let count = 0;\n  \n  return function() {\n    count++;\n    console.log(count);\n  };\n}\n\nconst counter = makeCounter();\n\ncounter(); // Prints: 1\ncounter(); // Prints: 2\n```\n\nIn this example, the inner function remembers and updates the `count` variable, even after `makeCounter` has finished running!"
}
```

### Clear chat A

Request:

```json
{
  "path": "DELETE /api/tutor/conversations/chat-a"
}
```

Response (HTTP 204):

```json
null
```

### Chat A after clearing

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
  "response": "Since this is the very first message in our conversation, I do not know which programming language you prefer yet! \n\nWhich languages do you like to use or are you currently learning?"
}
```

### Chat B after clearing A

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
  "response": "You prefer Python!"
}
```

### Empty prompt

Request:

```json
{
  "path": "/api/tutor/chat",
  "body": {
    "conversationId": "chat-a",
    "prompt": ""
  }
}
```

Response (HTTP 400):

```json
{
  "error": "prompt must be a non-empty string"
}
```
