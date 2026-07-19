// orthogon.mjs
// Workshop transform: find the center and orthogonal trajectory of a weighted multitude of thoughts.
// Responsibilities:
//   - Build the model-geometric prompt that treats N weighted items as directions in meaning-space.
//   - Route the call through the real thought-wright agent SDK (or a deterministic mock).
//   - Parse the model's JSON into the typed proposal { short, center, trajectory, verdict, multitude, suggest }.
//   - Provide a CLI: read items+strengths from a JSON file or inline args, print the proposal.

import { createRequire } from "module";
import { pathToFileURL } from "url";
import { readFileSync } from "fs";

// --- model plumbing: resolve the SDK from the Workshop's src/ so the transform runs identically to a production verb ---
// This skill lives at <repo>/skills/orthogon/, so src/ is two levels up. Resolve relative to this file
// (repo-portable); WK_SRC overrides if the layout ever changes.
const REPO = process.env.WK_SRC
  ? pathToFileURL(process.env.WK_SRC.replace(/\/?$/, "/"))
  : new URL("../../src/core/verbs.mjs", import.meta.url);
async function loadQuery() {
  const require = createRequire(REPO);
  const entry = require.resolve("@anthropic-ai/claude-agent-sdk");
  const mod = await import(pathToFileURL(entry).href);
  return mod.query;
}

// --- the verb schema: a model-geometric transform in the Workshop idiom ---
// items: [{ text, strength }]  strength ∈ (0,1], the weight w_i on that item-vector.
function orthogonPrompt(items) {
  const block = items
    .map((it, i) => `[ITEM ${i + 1} · strength ${it.strength}]\n${it.text}`)
    .join("\n\n");

  return `You are an operator inside a thinking instrument. Treat each item below as a DIRECTION (a vector) in meaning-space, and its strength as the weight/magnitude on that direction. Do NOT summarize, reconcile, or average the items as prose — operate on them geometrically.

Return two objects and a verdict:

1. CENTER — the weighted centroid: the single thought that lies equidistant in their midst, pulled toward the strong items. This is where the set AGREES. It is a thought none of them states outright but all of them surround.

2. TRAJECTORY — the direction ORTHOGONAL to all of them at once: the one move that leaves their consensus without favoring any single item. It is the thing none of the items IS, but all of them jointly define by exclusion — the negative space of the set.

3. VERDICT — resolve the resultant r = Σ(strength · direction):
   - "arrow": the strengths REINFORCE — the multitude secretly agrees and has a live direction at its heart. Say where it points.
   - "calm": the strengths CANCEL — the set only LOOKS like it points; the center is a null, strength spent against itself. Say what tension nulls it.

4. MULTITUDE — if the items do NOT pin down a single orthogonal direction (they underdetermine the space), list the 2-4 distinct orthogonal directions they leave OPEN, ranked by how hard the strengths lean along each. If they DO pin a single normal (codimension one), return an empty array.

>>> ITEMS >>>
${block}
<<< ITEMS <<<

Return ONLY valid JSON:
{"short":"<the single load-bearing claim about what this set points at, or fails to>","center":"<the weighted midst — one tight sentence>","trajectory":"<the direction orthogonal to all — one tight sentence>","verdict":"arrow|calm","reason":"<why arrow or calm — where it points, or what nulls it>","multitude":["<open direction 1>","<open direction 2>"],"suggest":[{"verb":"fork","why":"<short>"},{"verb":"adjudicate","why":"<short>"}]}`;
}

const SYS =
  "You are a transform inside a thinking instrument. Output is raw material for thinking, not an essay — executive-summary density. Every sentence load-bearing; no preamble, no restating the input, no hedging. Follow the JSON schema exactly and return nothing else.";

function parseJSON(s, fallback) {
  const i = s.indexOf("{"),
    j = s.lastIndexOf("}");
  try {
    return JSON.parse(s.slice(i, j + 1));
  } catch {
    return fallback;
  }
}

function parseOrthogon(out) {
  const o = parseJSON(out, { short: (out || "").trim() });
  return {
    short: String(o.short || "").trim(),
    center: String(o.center || "").trim(),
    trajectory: String(o.trajectory || "").trim(),
    verdict: o.verdict === "calm" ? "calm" : "arrow",
    reason: String(o.reason || "").trim(),
    multitude: Array.isArray(o.multitude)
      ? o.multitude.map((m) => String(m).trim()).filter(Boolean).slice(0, 4)
      : [],
    suggest: Array.isArray(o.suggest) ? o.suggest.slice(0, 3) : [],
  };
}

// Deterministic mock — proves the shape without a live call (finish-condition verifiable offline).
function mockOrthogon(items) {
  const totalW = items.reduce((s, it) => s + Number(it.strength || 0), 0);
  const gist = (items[0]?.text || "").replace(/\s+/g, " ").trim().slice(0, 40);
  const single = items.length >= 3; // pretend codim-1 once the set is rich enough
  return {
    short: `MOCK: ${items.length} items (Σw=${totalW.toFixed(2)}) surround "${gist}"`,
    center: `MOCK center — the weighted midst near "${gist}"`,
    trajectory: `MOCK trajectory — orthogonal to all ${items.length} items`,
    verdict: totalW > 1 ? "arrow" : "calm",
    reason: totalW > 1 ? "MOCK — strengths reinforce" : "MOCK — strengths cancel",
    multitude: single ? [] : ["MOCK open direction 1", "MOCK open direction 2"],
    suggest: [{ verb: "fork", why: "mock" }],
  };
}

export async function orthogon(items, { mock = false } = {}) {
  if (mock || process.env.WK_MOCK) return mockOrthogon(items);
  const query = await loadQuery();
  const prompt = orthogonPrompt(items);
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 60_000);
  let out = "";
  try {
    for await (const msg of query({
      prompt,
      options: {
        maxTurns: 1,
        model: "sonnet",
        settingSources: [],
        allowedTools: [],
        mcpServers: {},
        abortController: ac,
        systemPrompt: SYS,
      },
    })) {
      if (msg.type === "result" && msg.subtype === "success") out = msg.result;
    }
  } finally {
    clearTimeout(timer);
  }
  return parseOrthogon(out);
}

// --- CLI ---
// Usage:
//   node orthogon.mjs --file items.json [--mock]
//   node orthogon.mjs --mock "thought one" "thought two" "thought three"
//   inline strengths: "text::0.9" pins a strength; bare text defaults to 1.0
function parseItemsFromArgs(rest) {
  return rest.map((s) => {
    const m = String(s).match(/^(.*?)::([0-9]*\.?[0-9]+)$/);
    return m
      ? { text: m[1].trim(), strength: Number(m[2]) }
      : { text: String(s).trim(), strength: 1.0 };
  });
}

function render(r) {
  const line = (l, v) => (v ? `${l}  ${v}\n` : "");
  let s = "";
  s += `\n● short      ${r.short}\n`;
  s += line("● center    ", r.center);
  s += line("● trajectory", r.trajectory);
  s += `\n${r.verdict === "arrow" ? "→ ARROW" : "· CALM "}     ${r.reason}\n`;
  if (r.multitude.length) {
    s += `\n∴ multitude (${r.multitude.length} open directions):\n`;
    r.multitude.forEach((m, i) => (s += `   ${i + 1}. ${m}\n`));
  } else {
    s += `\n∴ single normal (codimension one — one clear trajectory)\n`;
  }
  if (r.suggest.length)
    s += `\nsuggest: ${r.suggest.map((x) => x.verb).join(", ")}\n`;
  return s;
}

async function main() {
  const argv = process.argv.slice(2);
  const mock = argv.includes("--mock");
  const fileIdx = argv.indexOf("--file");
  let items;
  if (fileIdx !== -1) {
    items = JSON.parse(readFileSync(argv[fileIdx + 1], "utf8"));
    if (!Array.isArray(items)) items = items.items;
  } else {
    const rest = argv.filter((a) => a !== "--mock");
    items = parseItemsFromArgs(rest);
  }
  if (!items || !items.length) {
    console.error(
      'no items. usage: node orthogon.mjs [--mock] "text::0.9" "text::0.4" ...',
    );
    process.exit(2);
  }
  const r = await orthogon(items, { mock });
  console.log(render(r));
}

// run as CLI only when invoked directly
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
