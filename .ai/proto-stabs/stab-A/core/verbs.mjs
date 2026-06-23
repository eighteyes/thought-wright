// verbs.mjs — THE ONE DOOR: the single model verb every front-end (cli, tui, web) calls.
// One line: structure(verb, inputs) → proposal, plus predict(node) → fitting next-moves (offers only).
// Responsibilities:
//   - Hold the VERBS library with the shared mnemonic table (one source of truth for cli subcommands, tui keys, web HUD)
//   - structure(verb, inputs, note): run a transform schema over node(s) on the large model (sonnet) → {result, results, suggest}
//   - predict(node): the prediction bridge — offer the few moves that fit THIS thought, on the fast model (haiku); never acts
//   - Stay front-end-agnostic: no HTTP, no DOM, no filesystem
import { query } from "@anthropic-ai/claude-agent-sdk";

// The starter schema library, seeded from the user's own thinking-tools.
// mnemonic = stable cli subcommand · key = single-char tui binding (only on harvested verbs) · proven = build-validated.
export const VERBS = [
  { name: "adjudicate", mnemonic: "adj",  key: "a", arity: "nary",  proven: true,  desc: "name the buried crux 2+ branches diverge on, then reconcile beyond reading both" },
  { name: "distill",    mnemonic: "dst",  key: "d", arity: "any",   proven: true,  desc: "compress to the load-bearing core" },
  { name: "fork",       mnemonic: "fork", key: "f", arity: "unary", proven: true,  desc: "branch into 2–3 framings worth holding open simultaneously" },
  // harvest tail — reachable by name, suggestable by the model, but not yet bound to a tui key (earned by use)
  { name: "lens",       mnemonic: "lens",           arity: "unary", proven: false, desc: "re-view through a named perspective (security, cost, user, time…)" },
  { name: "premortem",  mnemonic: "pre",            arity: "unary", proven: false, desc: "assume it failed — surface the failure modes and hidden risks" },
  { name: "steelman",   mnemonic: "steel",          arity: "unary", proven: false, desc: "build the strongest version of the weaker side" },
  { name: "decompose",  mnemonic: "dec",            arity: "unary", proven: false, desc: "break into parts via a consulting framework (issue tree, Porter, MECE)" },
  { name: "meta4",      mnemonic: "m4",             arity: "unary", proven: false, desc: "split into the four knowledge-work frames to see what shape it is" },
  { name: "drill-down", mnemonic: "drill",          arity: "unary", proven: false, desc: "develop one part deeper and more concrete" },
];
export const verbByToken = t =>
  VERBS.find(v => v.name === t || v.mnemonic === t || v.key === t) || null;

const NEXT_MOVES = `Pick 2-4 next moves — specific to what this opened, never generic:
- distill, premortem, steelman, decompose, meta4, drill-down, fork
- For lens-type moves: name the specific perspective as the verb ("antagonist", "economic", "temporal", "structural", "first-principles", etc.) — NOT the word "lens"`;

const SUGGEST_SCHEMA = `[{"verb":"<specific name>","why":"<one clause>"}]`;

function structPrompt(verb, inputs) {
  const content = inputs.length > 1
    ? inputs.map((t, i) => `[BRANCH ${i + 1}]\n${t}`).join("\n\n")
    : inputs[0] || "";

  if (verb === "fork") {
    return `You are an operator inside a thinking instrument. Diverge this thought into 2–3 framings worth holding open simultaneously — genuinely alternative, not synonyms or gradations. Each framing is one tight concrete paragraph.

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<one sentence: what diverges>","results":["<framing 1>","<framing 2>","<framing 3 — optional>"],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "adjudicate") {
    return `You are an operator inside a thinking instrument. Adjudicate these ${inputs.length} branches. NOT a summarizer — concatenation is failure. Name the single buried CRUX they actually diverge on, then reconcile beyond what reading both alone yields.

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<the crux in one line>","sections":[{"label":"The crux","content":"<named assumption they actually diverge on>"},{"label":"Reconciliation","content":"<which holds under which condition, or the synthesis>"}],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "lens") {
    return `You are an operator inside a thinking instrument. Apply 2-3 distinct lenses to this thought. Choose the specific perspectives that fit THIS material — name the actual angle (Antagonist, Temporal, Economic, Structural, First-principles, Operator, User, Historical, etc.). Each lens must reveal something the others don't.

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<one sentence: what territory these lenses cover>","sections":[{"label":"<perspective name>","content":"<what this lens reveals>"},{"label":"<perspective name>","content":"<...>"},{"label":"<optional 3rd>","content":"<...>"}],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "decompose") {
    return `You are an operator inside a thinking instrument. Decompose this thought using the framework that best fits the material (issue tree, MECE, Porter's Five Forces, JTBD, Value Chain, etc.). Name the framework. Name the actual components — no generic bucket labels.

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<framework used + what kind of breakdown>","sections":[{"label":"<component name>","content":"<what this part contains, specifically>"}],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "meta4") {
    return `You are an operator inside a thinking instrument. Apply the four knowledge-work frames to this thought. Fill each one specifically from the material — not generically.

${content}

${NEXT_MOVES}

Return ONLY valid JSON — exactly these four section labels in this order:
{"short":"<what shape this thought actually is>","sections":[{"label":"Definition","content":"<what this fundamentally IS>"},{"label":"Process","content":"<how it works — mechanism or sequence>"},{"label":"Relationship","content":"<how it connects — dependencies, tensions, synergies>"},{"label":"Value","content":"<why it matters — what breaks if this isn't understood>"}],"suggest":${SUGGEST_SCHEMA}}`;
  }

  // generic fallback
  const desc = VERBS.find(v => v.name === verb)?.desc || verb;
  return `You are an operator inside a thinking instrument. Apply the "${verb}" operation (${desc}) ${inputs.length > 1 ? "across these branches" : "to the thought below"}. Be concrete and specific, never generic.

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<≤1 sentence — what this reveals>","sections":[{"label":"<aspect name>","content":"<text>"}],"suggest":${SUGGEST_SCHEMA}}`;
}

function parseJSON(s, fallback) {
  const i = s.indexOf("{"), j = s.lastIndexOf("}");
  try { return JSON.parse(s.slice(i, j + 1)); } catch { return fallback; }
}

// ---- WK_MOCK gate: permanent deterministic test infra. ----
// When process.env.WK_MOCK is set, structure()/predict() return INSTANTLY a canned response
// derived purely from inputs (no clock, no randomness, no Agent SDK call). Shapes match the REAL
// returns exactly so the UI renders identically. Distinct inputs → distinct gist → distinguishable
// outputs (so a harness can assert the right node appeared). The REAL path is untouched when unset.
function mockGist(inputs) { return (inputs[0] || "").replace(/\s+/g, " ").trim().slice(0, 32); }
function mockStructure(verb, inputs) {
  const gist = mockGist(inputs);
  if (verb === "fork") {
    return {
      short: "MOCK fork: " + gist,
      sections: [],
      results: ["MOCK framing 1 — " + gist, "MOCK framing 2 — " + gist, "MOCK framing 3 — " + gist],
      suggest: [{ verb: "distill", why: "mock" }, { verb: "premortem", why: "mock" }],
    };
  }
  if (verb === "adjudicate" || verb === "merge") {
    return {
      short: "MOCK crux: " + gist,
      sections: [
        { label: "The crux", content: "MOCK crux — " + gist },
        { label: "Reconciliation", content: "MOCK reconciliation — " + gist },
      ],
      results: [],
      suggest: [{ verb: "fork", why: "mock" }],
    };
  }
  // distill / any other verb
  return {
    short: "MOCK " + verb + ": " + gist,
    sections: [{ label: "Core", content: "MOCK core — " + gist }],
    results: [],
    suggest: [{ verb: "fork", why: "mock" }],
  };
}
function mockPredict() {
  // fixed 2-3 move list; mnemonics resolved the same way the real path does (VERBS.find → mnemonic).
  return [{ verb: "distill", why: "mock" }, { verb: "premortem", why: "mock" }]
    .map(m => ({ ...m, mnemonic: VERBS.find(v => v.name === m.verb)?.mnemonic }))
    .filter(m => m.mnemonic);
}

async function ask(prompt, model) {
  let out = "";
  for await (const msg of query({ prompt, options: { maxTurns: 1, model } })) {
    if (msg.type === "result" && msg.subtype === "success") out = msg.result;
  }
  return out;
}

// THE ONE DOOR. short=one-line gist · sections=model-decided named parts · results=fork framings · suggest=next-move offers.
export async function structure(verb, inputs) {
  if (process.env.WK_MOCK) return mockStructure(verb, inputs);   // deterministic test infra (no model call)
  const out = await ask(structPrompt(verb, inputs), "sonnet");
  const o = parseJSON(out, { short: out.trim(), sections: [], results: [], suggest: [] });
  const sections = Array.isArray(o.sections)
    ? o.sections.map(s => ({ label: String(s.label||'').trim(), content: String(s.content||'').trim() })).filter(s => s.label || s.content)
    : [];
  const results = Array.isArray(o.results) ? o.results.map(r => String(r).trim()).filter(Boolean) : [];
  return {
    short: String(o.short || o.note || o.result || '').trim(),
    sections,
    results,
    suggest: Array.isArray(o.suggest) ? o.suggest.slice(0, 4) : []
  };
}

// THE PREDICTION BRIDGE. Fast model (haiku). Offers the few moves that fit THIS thought — never acts (inviolate #1).
export async function predict(text) {
  if (process.env.WK_MOCK) return mockPredict();   // deterministic test infra (no model call)
  const prompt = `You are the prediction bridge in a thinking instrument. Given the thought below, offer the 2-3 moves from the library that fit THIS thought right now — specific to what it is, never generic. You only offer; the human strikes.

THOUGHT:
${text}

LIBRARY:
${NEXT_MOVES}

Return ONLY valid JSON, no fence, exactly:
{"moves":[{"verb":"<name from library>","why":"<one short clause: why this move fits, now>"}]}`;
  const out = await ask(prompt, "haiku");
  const o = parseJSON(out, { moves: [] });
  const moves = Array.isArray(o.moves) ? o.moves : [];
  return moves
    .map(m => ({ ...m, mnemonic: VERBS.find(v => v.name === m.verb)?.mnemonic }))
    .filter(m => m.mnemonic)
    .slice(0, 4);
}
