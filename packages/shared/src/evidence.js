import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

/** Collects real request/response pairs and writes them as a Markdown report. */
export function createReport(title) {
  const lines = [`# ${title}`, "", `Recorded ${new Date().toISOString()} against the live configured model.`, ""];
  const block = (value) => ["```json", JSON.stringify(value, null, 2), "```", ""];
  return {
    section: (name) => lines.push(`## ${name}`, ""),
    record(name, request, response, notes = []) {
      lines.push(`### ${name}`, "", "Request:", "", ...block(request), `Response (HTTP ${response.status}):`, "", ...block(response.body));
      if (notes.length) lines.push("Tool executions:", "", "```text", ...notes, "```", "");
      console.log(`HTTP ${response.status}  ${name}`);
    },
    save(path) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, lines.join("\n"));
      console.log("Saved", path);
    },
  };
}
