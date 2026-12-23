import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const rootEnv = fileURLToPath(new URL("../../../.env", import.meta.url));

const isPlaceholder = (value) => value.startsWith("your-");

// The app's own .env wins; the repository-level .env fills gaps, including copied placeholders.
const { parsed = {} } = dotenv.config({ path: ".env", quiet: true });
for (const [name, value] of Object.entries(parsed)) {
  if (isPlaceholder(value) && process.env[name] === value) delete process.env[name];
}
dotenv.config({ path: rootEnv, quiet: true });

/** Read a required setting without ever printing its value. */
export function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value || isPlaceholder(value)) {
    throw new Error(`Missing ${name}. Copy .env.example to .env and set it.`);
  }
  return value;
}

export const modelName = () => process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
