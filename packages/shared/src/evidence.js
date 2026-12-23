import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Space out Gemini requests and retry rate limits and overloads, so a full run fits the
 * free tier. Set EVIDENCE_RPM to match your quota. Used by evidence scripts only.
 */
export function paceGemini(requestsPerMinute = Number(process.env.EVIDENCE_RPM) || 13) {
  const send = globalThis.fetch;
  let nextSlot = 0;
  globalThis.fetch = async (input, init) => {
    if (!String(input?.url ?? input).includes("generativelanguage.googleapis.com")) return send(input, init);
    for (let attempt = 1; ; attempt++) {
      const slot = Math.max(Date.now(), nextSlot);
      nextSlot = slot + 60000 / requestsPerMinute;
      await sleep(slot - Date.now());
      const response = await send(input instanceof Request ? input.clone() : input, init);
      if (![429, 503].includes(response.status) || attempt === 4) return response;
      console.log(`Gemini returned ${response.status}; waiting before retry ${attempt}`);
      nextSlot = Date.now() + 20000;
    }
  };
}

/** Collects real request/response pairs and writes them as a Markdown report. */
export function createReport(title) {
  const lines = [`# ${title}`, "", `Recorded ${new Date().toISOString()} against the live configured model.`, ""];
  let aiFailures = 0;
  const block = (value) => ["```json", JSON.stringify(value, null, 2), "```", ""];
  return {
    section: (name) => lines.push(`## ${name}`, ""),
    record(name, request, response, notes = []) {
      lines.push(`### ${name}`, "", "Request:", "", ...block(request), `Response (HTTP ${response.status}):`, "", ...block(response.body));
      if (notes.length) lines.push("Tool executions:", "", "```text", ...notes, "```", "");
      if (response.status === 502) aiFailures++;
      console.log(`HTTP ${response.status}  ${name}`);
    },
    save(path) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, lines.join("\n"));
      console.log("Saved", path);
      if (aiFailures) {
        console.error(`${aiFailures} AI calls failed, so this report is incomplete. Run it again.`);
        process.exitCode = 1;
      }
    },
  };
}
