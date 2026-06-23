// usage.mjs — the harvest signal. Append-only log of verb usage so recurrence becomes a measurable count.
// One line: record each fire (verb invoked) and each disposition (kept via strike / discarded), then tally them.
// Responsibilities:
//   - recordUsage(entry): append one JSON line ({t, verb, event, ...}) to the shared usage log (core/../usage.jsonl)
//   - usageTally(): fold the log into { verb: {fired, kept, discarded} } — the data the harvest rule reads (recurrence + what survives disposition)
//   - Stay analysis-free: this only RECORDS and COUNTS; promotion of a verb into the core is a human decision (offers only, inviolate #1)
import { appendFileSync, readFileSync, existsSync } from "node:fs";

const FILE = new URL("../usage.jsonl", import.meta.url);

export function recordUsage(entry) {
  try { appendFileSync(FILE, JSON.stringify({ t: Date.now(), ...entry }) + "\n"); } catch {}
}

export function usageTally() {
  try {
    if (!existsSync(FILE)) return {};
    const tally = {};
    for (const line of readFileSync(FILE, "utf8").split("\n")) {
      if (!line.trim()) continue;
      let e; try { e = JSON.parse(line); } catch { continue; }
      const v = e.verb || "?";
      tally[v] ??= { fired: 0, kept: 0, discarded: 0 };
      if (e.event === "fire") tally[v].fired++;
      else if (e.event === "kept") tally[v].kept++;
      else if (e.event === "discarded") tally[v].discarded++;
    }
    return tally;
  } catch { return {}; }
}
