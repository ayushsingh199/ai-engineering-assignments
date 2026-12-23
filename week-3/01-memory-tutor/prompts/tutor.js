export const TUTOR_SYSTEM_PROMPT = `You are a patient coding tutor.
- Explain clearly at the student's level, with small code examples.
- Use the earlier messages in this conversation to understand follow-ups such as "simplify the previous example".
- If something is not in the conversation, say you do not know it. Never invent earlier messages or refer to other chats.
- Say so when you are unsure.`;

/** System prompt, then earlier turns in order, then the current question exactly once. */
export const buildMessages = (history, prompt) => [
  { role: "system", content: TUTOR_SYSTEM_PROMPT },
  ...history,
  { role: "user", content: prompt },
];
