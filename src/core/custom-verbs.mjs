// custom-verbs.mjs — the registry of user-minted verbs (name + shorthand), shared across all front-ends.
// One line: persist the {name, shorthand} pairs the user defines at runtime; firing is name-only via the generic door, so no behavior lives here.
// Responsibilities:
//   - Read/write the custom-verb registry file (core/../custom-verbs.json) — the one shared store cli/tui/web read
//   - loadCustomVerbs(): return the saved [{name, shorthand}] (empty + safe if missing or corrupt)
//   - addCustomVerb(name, shorthand): upsert by shorthand, persist, return the full list
//   - Stay execution-agnostic: a custom verb runs through structure()'s generic fallback BY NAME; this file holds only the registry for palette + legend
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const FILE = new URL("../custom-verbs.json", import.meta.url);

export function loadCustomVerbs() {
  try {
    if (!existsSync(FILE)) return [];
    const arr = JSON.parse(readFileSync(FILE, "utf8"));
    return Array.isArray(arr)
      ? arr.filter(v => v && v.name && v.shorthand).map(v => ({
          name: String(v.name).trim(),
          shorthand: String(v.shorthand).trim(),
          action: String(v.action || v.name).trim(),   // optional description; defaults to the name
        }))
      : [];
  } catch { return []; }
}

export function addCustomVerb(name, shorthand, action) {
  name = String(name || "").trim();
  // the typeability invariant lives HERE (the one shared door) so cli/tui/raw-POST can't persist a junk shorthand:
  // letters+digits only, lowercased, capped — never spaces/symbols/oversized.
  shorthand = String(shorthand || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
  action = String(action || name).trim();
  if (!name || !shorthand) throw new Error("custom verb needs name and a [a-z0-9] shorthand");
  const list = loadCustomVerbs().filter(v => v.shorthand !== shorthand);
  list.push({ name, shorthand, action });
  writeFileSync(FILE, JSON.stringify(list, null, 2));
  return list;
}
