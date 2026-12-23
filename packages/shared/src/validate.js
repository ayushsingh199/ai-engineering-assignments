import { HttpError } from "./errors.js";

/** Return the trimmed string, or throw a 400 naming the field. */
export function requireText(value, field, maxLength = 4000) {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, `${field} must be a non-empty string`);
  }
  const text = value.trim();
  if (text.length > maxLength) {
    throw new HttpError(400, `${field} must be at most ${maxLength} characters`);
  }
  return text;
}

export function requireOneOf(value, field, allowed) {
  if (typeof value !== "string" || !allowed.includes(value)) {
    throw new HttpError(400, `${field} must be one of: ${allowed.join(", ")}`);
  }
  return value;
}

export function requireInteger(value, field, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new HttpError(400, `${field} must be a whole number from ${min} to ${max}`);
  }
  return value;
}

export function requireObjectId(value, field) {
  if (typeof value !== "string" || !/^[a-f\d]{24}$/i.test(value)) {
    throw new HttpError(400, `${field} must be a valid ID`);
  }
  return value;
}

/** Conversation IDs: 1-100 letters, digits, hyphens or underscores. */
export function requireConversationId(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(value)) {
    throw new HttpError(400, "conversationId must be 1-100 letters, digits, hyphens or underscores");
  }
  return value;
}
