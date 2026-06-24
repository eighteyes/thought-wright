// verbs.mjs — THE ONE DOOR: the single model verb every front-end (cli, tui, web) calls.
// One line: structure(verb, inputs) → proposal, plus predict(node) → fitting next-moves (offers only).
// Responsibilities:
//   - Hold the VERBS library with the shared mnemonic table (one source of truth for cli subcommands, tui keys, web HUD)
//   - Hold CHAINS: named lines of inquiry (elenchus, laddering…) that auto-queue the next move via suggest[]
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
  { name: "cast",       mnemonic: "cast",            arity: "any",   proven: false, desc: "diverge into N angles to think against (N→N) — material, not prose" },
  { name: "synthesize", mnemonic: "syn",             arity: "nary",  proven: false, desc: "cross-space synthesis — reconcile marked nodes from different workspaces" },
  { name: "contrast",  mnemonic: "ctr",             arity: "nary",  proven: false, desc: "name the key differences between marked branches" },
  { name: "gap",       mnemonic: "gap",             arity: "unary", proven: false, desc: "surface what is missing or unaddressed" },
  { name: "assume",    mnemonic: "asm",             arity: "unary", proven: false, desc: "expose hidden assumptions the thought rests on" },
  { name: "oppose",    mnemonic: "opp",             arity: "unary", proven: false, desc: "construct the strongest objection to the claim" },
  { name: "extend",    mnemonic: "ext",             arity: "unary", proven: false, desc: "push the idea further in its own direction" },
  { name: "invert",    mnemonic: "inv",             arity: "unary", proven: false, desc: "argue the exact opposite — flip the claim and see what survives" },
  // inquiry tail — interrogative mood: output is a question you ANSWER (author a child), not a claim you strike. Chains auto-queue via suggest[] (see CHAINS).
  { name: "clarify",   mnemonic: "clr",             arity: "unary", proven: false, desc: "ask what a term or claim actually means — force a definition" },
  { name: "ground",    mnemonic: "grd",             arity: "unary", proven: false, desc: "ask what evidence the claim rests on — expose the warrant" },
  { name: "test",      mnemonic: "tst",             arity: "unary", proven: false, desc: "ask for the counterexample that would break the claim" },
  { name: "trace",     mnemonic: "trc",             arity: "unary", proven: false, desc: "ask where the belief came from and why it is held" },
  { name: "stake",     mnemonic: "stk",             arity: "unary", proven: false, desc: "ask what you actually want here and what is at risk" },
  { name: "follow",    mnemonic: "fol",             arity: "unary", proven: false, desc: "ask what follows if this holds — the consequence" },
  // append-in-place — the pull-detail counterpart to terse-by-default; on accept it MERGES into the source node's body (a new disposition)
  { name: "elaborate", mnemonic: "elb",             arity: "unary", proven: false, desc: "expand this node into fuller detail; append to its body on accept" },
  { name: "examples",  mnemonic: "eg",              arity: "unary", proven: false, desc: "ground this abstract idea in 2-3 concrete, specific examples" },
  // render-side — operates on a compiled subtree: smooths ONLY the seams between the user's own fragments, never rewrites them
  { name: "stitch",    mnemonic: "stc",             arity: "nary",  proven: false, desc: "write only the transitions between ordered fragments — connective tissue, never a rewrite" },
  { name: "title",     mnemonic: "ttl",             arity: "any",   proven: false, desc: "name each chunk of a document with one short title — for print-outline (doc→outline)" },
  // constraint layer — the validator. inputs[0]=document, inputs[1]=constraint block; findings land as results[] (one disposable bench node each).
  { name: "audit",     mnemonic: "aud",             arity: "nary",  proven: false, desc: "judge a document against the active constraints — one finding per violation (passage · constraint · why)" },
  // generate — operand-less generative category; conditioned by constraint-mode (constraints arrive via steer). inputs[0] = optional seed.
  { name: "generate",  mnemonic: "gen",             arity: "none",  proven: false, desc: "produce new material — operand-less, conditioned by constraint-mode (the guardrail)" },
];
export const verbByToken = t =>
  VERBS.find(v => v.name === t || v.mnemonic === t || v.key === t) || null;

const NEXT_MOVES = `Pick 2-4 next moves — specific to what this opened, never generic:
- distill, premortem, steelman, decompose, meta4, drill-down, fork
- For lens-type moves: name the specific perspective as the verb ("antagonist", "economic", "temporal", "structural", "first-principles", etc.) — NOT the word "lens"`;

const SUGGEST_SCHEMA = `[{"verb":"<specific name>","why":"<one clause>"}]`;

// Named lines of inquiry — ordered verb sequences. The chain is NOT a primitive: it lives only
// as a bias on suggest[] (the prediction bridge auto-queues the next link). CHAINS is the single
// source of truth for the sequences; next-links are derived from it (nextInquiry).
export const CHAINS = {
  elenchus:    ["clarify", "ground", "test"],   // Socratic refutation
  laddering:   ["clarify", "follow", "stake"],  // means-end → values
  genealogy:   ["trace", "stake"],              // origin → whose-interest
  "five-whys": ["trace", "trace", "trace"],     // recurse to root
};

// The interrogative schemas — verb → questioning stance. Output is questions (results[]),
// never claims (sections[]); the human answers by authoring a child.
const INQUIRY = {
  clarify: "Force a definition. Ask what the key term or claim actually means — surface the ambiguity the thought glosses over.",
  ground:  "Ask what the claim rests on. What would count as evidence for or against it? Expose the unstated warrant.",
  test:    "Ask for the counterexample. What case, if it existed, would falsify this? Demand the breaking case.",
  trace:   "Ask for provenance. Where did this belief come from, and why is it held? Separate the idea from its origin.",
  stake:   "Turn the inquiry on the inquirer. Ask what they actually want here and what is at risk for them in the answer.",
  follow:  "Ask what follows. If this holds, what is then true — the so-what, the downstream consequence.",
};

// Next links for a verb, derived from CHAINS (deduped by verb+line) — the moves to auto-queue.
function nextInquiry(verb) {
  const seen = new Set(), out = [];
  for (const [line, seq] of Object.entries(CHAINS)) {
    seq.forEach((v, i) => {
      if (v === verb && i + 1 < seq.length) {
        const key = seq[i + 1] + "|" + line;
        if (!seen.has(key)) { seen.add(key); out.push([seq[i + 1], line]); }
      }
    });
  }
  return out;
}

function structPrompt(verb, inputs) {
  const content = inputs.length > 1
    ? inputs.map((t, i) => `[BRANCH ${i + 1}]\n${t}`).join("\n\n")
    : inputs[0] || "";

  if (verb === "fork") {
    return `You are an operator inside a thinking instrument. Diverge this thought into 2–3 framings worth holding open simultaneously — genuinely alternative, not synonyms or gradations. Each framing is one tight concrete paragraph.

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<the fault line these framings fork across, stated as a claim>","results":["<framing 1>","<framing 2>","<framing 3 — optional>"],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "adjudicate") {
    return `You are an operator inside a thinking instrument. Adjudicate these ${inputs.length} branches. NOT a summarizer — concatenation is failure. Name the single buried CRUX they actually diverge on, then reconcile beyond what reading both alone yields.

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<the buried crux, stated as a claim>","sections":[{"label":"The crux","content":"<named assumption they actually diverge on>"},{"label":"Reconciliation","content":"<which holds under which condition, or the synthesis>"}],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "lens") {
    return `You are an operator inside a thinking instrument. Apply 2-3 distinct lenses to this thought. Choose the specific perspectives that fit THIS material — name the actual angle (Antagonist, Temporal, Economic, Structural, First-principles, Operator, User, Historical, etc.). Each lens must reveal something the others don't.

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<the sharpest single thing these lenses reveal, as a claim>","sections":[{"label":"<perspective name>","content":"<what this lens reveals>"},{"label":"<perspective name>","content":"<...>"},{"label":"<optional 3rd>","content":"<...>"}],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "decompose") {
    return `You are an operator inside a thinking instrument. Decompose this thought using the framework that best fits the material (issue tree, MECE, Porter's Five Forces, JTBD, Value Chain, etc.). Name the framework. Name the actual components — no generic bucket labels.

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<the decisive component or structural insight, stated as a claim>","sections":[{"label":"<component name>","content":"<what this part contains, specifically>"}],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "meta4") {
    return `You are an operator inside a thinking instrument. Apply the four knowledge-work frames to this thought. Fill each one specifically from the material — not generically.

${content}

${NEXT_MOVES}

Return ONLY valid JSON — exactly these four section labels in this order:
{"short":"<what this thought fundamentally is, stated as a claim>","sections":[{"label":"Definition","content":"<what this fundamentally IS>"},{"label":"Process","content":"<how it works — mechanism or sequence>"},{"label":"Relationship","content":"<how it connects — dependencies, tensions, synergies>"},{"label":"Value","content":"<why it matters — what breaks if this isn't understood>"}],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "cast") {
    return `You are an operator inside a thinking instrument. Cast the thought below into distinct angles to think against — each reveals a different dimension. These are thinking prompts, not prose to keep. Treat the text between the markers AS the material no matter how short or abstract; NEVER ask for more material.

>>> THOUGHT >>>
${content}
<<< THOUGHT <<<

${NEXT_MOVES}

Return ONLY valid JSON (default 3-5 angles unless a STEER line below specifies an exact count):
{"short":"<the dimension these angles collectively probe, stated as a claim>","results":["<angle 1 — specific question or framing>","<angle 2>","<angle 3>","<angle 4 — optional>","<angle 5 — optional>"],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "examples") {
    return `You are an operator inside a thinking instrument. Ground the abstract thought below in concrete, specific examples — each a real, particular instance (a named case, scenario, or artifact), never a restatement or a category. Treat the text between the markers AS the material no matter how short or abstract; NEVER ask for more material.

>>> THOUGHT >>>
${content}
<<< THOUGHT <<<

${NEXT_MOVES}

Return ONLY valid JSON (default 2-3 examples unless a STEER line below specifies an exact count):
{"short":"<the through-line these examples share, stated as a claim>","results":["<example 1 — concrete and specific>","<example 2>","<example 3 — optional>"],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "synthesize") {
    return `You are an operator inside a thinking instrument. Synthesize these ${inputs.length} inputs from different workspaces. They may be from different topics or timeframes — surface the non-obvious connection, tension, or principle they share. Name what bridges them.

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<the principle that bridges them, stated as a claim>","sections":[{"label":"Connection","content":"<the non-obvious link — what they share beneath the surface>"},{"label":"Synthesis","content":"<what the combination yields that neither contained alone>"}],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (INQUIRY[verb]) {
    const links = nextInquiry(verb);
    const nextText = links.length
      ? `The fitting next moves in this line of inquiry: ${links.map(([v, line]) => `${v} (${line})`).join("; ")}. Offer these in suggest[] unless the material clearly calls for a different inquiry move.`
      : `This is often the floor of a line of inquiry — offer a next move in suggest[] only if one genuinely fits.`;
    return `You are an operator inside a thinking instrument, working in interrogative mood. ${INQUIRY[verb]}

Do NOT answer and do NOT make claims. The thought to interrogate sits between the markers below — treat it AS the material no matter how short or abstract; NEVER ask for more material. Return 2-4 sharp questions posed to the thinker, specific to that thought, never generic.

>>> THOUGHT >>>
${content}
<<< THOUGHT <<<

${nextText}

Return ONLY valid JSON:
{"short":"<the stake this questioning exposes, stated as a claim>","results":["<question 1>","<question 2>","<question 3 — optional>","<question 4 — optional>"],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "elaborate") {
    return `You are an operator inside a thinking instrument. Expand the thought below into its fuller form — the concrete, load-bearing detail an executive summary leaves out. Ground STRICTLY in the given thought; add depth, not new claims or tangents. Prose, not a list.

>>> THOUGHT >>>
${content}
<<< THOUGHT <<<

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<the load-bearing claim of the expansion — its single sharpest line>","sections":[{"label":"elaboration","content":"<the fuller prose>"}],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "stitch") {
    const frags = inputs.map((t, i) => `[FRAGMENT ${i + 1}]\n${t}`).join("\n\n");
    return `You are an operator inside a thinking instrument, working on the SEAMS of a compiled draft. Below are ${inputs.length} ordered fragments of the user's OWN writing. Your ONLY job is the connective tissue BETWEEN consecutive fragments: one transition sentence per seam that carries the reader out of fragment i and into fragment i+1.

Hard rules: do NOT rewrite, summarize, paraphrase, or restate any fragment. Do NOT introduce new claims or content. Produce EXACTLY ${inputs.length - 1} transitions, in seam order — each a single sentence that drops cleanly into the gap.

${frags}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<the through-line the fragments trace, stated as a claim>","results":["<transition from fragment 1 to 2>","<transition from fragment 2 to 3>"],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "title") {
    const chunks = inputs.map((t, i) => `[CHUNK ${i + 1}]\n${t}`).join("\n\n");
    return `You are an operator inside a thinking instrument. Below are ${inputs.length} ordered chunks of a document being turned into an outline. For EACH chunk, write ONE short title (≤8 words) naming what that chunk is about — a node label, not a summary, not a rewrite of the chunk.

Produce EXACTLY ${inputs.length} titles, in chunk order.

${chunks}

Return ONLY valid JSON:
{"short":"<the through-line these chunks share, stated as a claim>","results":["<title for chunk 1>","<title for chunk 2>"],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "invert") {
    return `You are an operator inside a thinking instrument. Invert this thought: assume its exact opposite is true and argue that in earnest — a genuine flip, not a critique. Then name what survives the inversion (what holds under BOTH the claim and its negation).

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<the inverted claim, stated as a claim>","sections":[{"label":"Inversion","content":"<the opposite, argued seriously>"},{"label":"What survives","content":"<what holds true regardless of which way the claim runs>"}],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "audit") {
    const document = inputs[0] || "";
    const constraints = inputs[1] || "";
    return `You are the validator inside a thinking instrument. Judge the DOCUMENT against the CONSTRAINT SET the user declared. For EACH place the document violates a constraint, emit one finding: the offending passage, which constraint, and why. Report ONLY genuine violations of the constraints given — never stylistic notes outside the set. If nothing violates, return an empty results array.

>>> CONSTRAINTS >>>
${constraints}
<<< CONSTRAINTS <<<

>>> DOCUMENT >>>
${document}
<<< DOCUMENT <<<

Do NOT use double-quote characters inside any JSON string value (paraphrase the passage, or use single quotes) — unescaped quotes break parsing.

Return ONLY valid JSON:
{"short":"<the sharpest single thing the document gets wrong vs the constraints, as a claim — or 'no violations' if clean>","results":["<finding: [which constraint] offending passage — why it violates>"],"suggest":${SUGGEST_SCHEMA}}`;
  }

  if (verb === "generate") {
    const seed = inputs[0] || "";
    return `You are an operator inside a thinking instrument. Generate 2-3 fresh fragments of thinking-material that open new ground${seed ? " on the seed below" : " (a STEER instruction below may direct or constrain you)"}. Raw material for thinking, not prose to keep — each a tight, concrete, genuinely new angle, never a synonym of another.
${seed ? `\n>>> SEED >>>\n${seed}\n<<< SEED <<<\n` : ""}
${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<the ground these fragments open, stated as a claim>","results":["<fragment 1>","<fragment 2>","<fragment 3 — optional>"],"suggest":${SUGGEST_SCHEMA}}`;
  }

  // generic fallback
  const desc = VERBS.find(v => v.name === verb)?.desc || verb;
  return `You are an operator inside a thinking instrument. Apply the "${verb}" operation (${desc}) ${inputs.length > 1 ? "across these branches" : "to the thought below"}. Be concrete and specific, never generic.

${content}

${NEXT_MOVES}

Return ONLY valid JSON:
{"short":"<the single highest-signal claim this reveals — signal, not summary>","sections":[{"label":"<aspect name>","content":"<text>"}],"suggest":${SUGGEST_SCHEMA}}`;
}

function parseJSON(s, fallback) {
  const i = s.indexOf("{"), j = s.lastIndexOf("}");
  try { return JSON.parse(s.slice(i, j + 1)); } catch { return fallback; }
}

async function ask(prompt, model, systemPrompt) {
  // structure() only generates text — strip settings/MCP/tool loading (faster boot, no hang on a stalled MCP server).
  // 60s abort ceiling so a hung subprocess fails with a clear error instead of pulsing the UI forever.
  // systemPrompt (string) REPLACES the default coding system prompt — a minimal brevity directive = less context, faster, terser.
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 60_000);
  const options = { maxTurns: 1, model, settingSources: [], allowedTools: [], mcpServers: {}, abortController: ac };
  if (systemPrompt) options.systemPrompt = systemPrompt;
  let out = "";
  try {
    for await (const msg of query({ prompt, options })) {
      if (msg.type === "result" && msg.subtype === "success") out = msg.result;
    }
  } finally {
    clearTimeout(timer);
  }
  return out;
}

// Brevity directive — executive-summary density by default; note:true = the absolute minimum. Replaces the default system prompt.
const BREVITY = "You are a transform inside a thinking instrument. Output is raw material for thinking, not an essay — executive-summary density. Every sentence load-bearing; no preamble, no restating the input, no hedging. Follow the JSON schema exactly and return nothing else.";
const sysFor = note => note ? BREVITY + " Maximum brevity: 2-3 sentences total across the whole response." : BREVITY;

// HARD LIMITS in the USER prompt (a soft system directive gets overridden by the per-verb schema). This is what actually makes output terse — and terse = fast, since latency is generation-bound.
const LIMITS = note => note
  ? `\n\nHARD LIMITS — minimum viable: "short" only, ≤2 sentences total. At most 1 section, ≤1 sentence. At most 2 "suggest".`
  : `\n\nHARD LIMITS — executive-summary density: "short" ≤1 sentence. Each section "content" ≤2 sentences, load-bearing only, no preamble. At most 3 sections. At most 2 "suggest". For results[] (fork/cast/inquiry), each item ≤1 sentence.`;

// Deterministic mock (WK_MOCK=1): instant, reproducible, shape-matched — the test-harness path (no clock/randomness).
function mockStructure(verb, inputs) {
  const gist = (inputs[0] || "").replace(/\s+/g, " ").trim().slice(0, 32);
  if (verb === "fork") return { short: `MOCK fork: ${gist}`, sections: [], results: [`MOCK framing 1 — ${gist}`, `MOCK framing 2 — ${gist}`, `MOCK framing 3 — ${gist}`], suggest: [{ verb: "distill", why: "mock" }, { verb: "premortem", why: "mock" }] };
  if (verb === "cast") return { short: `MOCK cast: ${gist}`, sections: [], results: [`MOCK angle 1 — ${gist}`, `MOCK angle 2 — ${gist}`, `MOCK angle 3 — ${gist}`], suggest: [{ verb: "adjudicate", why: "mock" }] };
  if (verb === "stitch") return { short: `MOCK stitch: ${gist}`, sections: [], results: inputs.slice(1).map((_, i) => `MOCK transition ${i + 1}→${i + 2} — ${gist}`), suggest: [{ verb: "distill", why: "mock" }] };
  if (verb === "title") return { short: `MOCK titles: ${gist}`, sections: [], results: inputs.map((t, i) => `MOCK title ${i + 1} — ${String(t).replace(/\s+/g, " ").trim().slice(0, 24)}`), suggest: [{ verb: "distill", why: "mock" }] };
  if (verb === "adjudicate" || verb === "synthesize" || verb === "merge") return { short: `MOCK crux: ${gist}`, sections: [{ label: "The crux", content: `MOCK crux — ${gist}` }, { label: "Reconciliation", content: `MOCK reconciliation — ${gist}` }], results: [], suggest: [{ verb: "fork", why: "mock" }] };
  if (INQUIRY[verb]) { const nx = nextInquiry(verb); return { short: `MOCK ${verb}: ${gist}`, sections: [], results: [`MOCK question 1 — ${gist}?`, `MOCK question 2 — ${gist}?`], suggest: nx.length ? nx.map(([v, line]) => ({ verb: v, why: `mock ${line}` })) : [{ verb: "clarify", why: "mock" }] }; }
  if (verb === "elaborate") return { short: `MOCK elaborate: ${gist}`, sections: [{ label: "elaboration", content: `MOCK fuller detail — ${gist} — expanded into a paragraph of grounded specifics.` }], results: [], suggest: [{ verb: "distill", why: "mock" }] };
  if (verb === "audit") return { short: `MOCK audit: ${gist}`, sections: [], results: [`MOCK finding 1 — [anti-shape] ${gist}`, `MOCK finding 2 — [inviolate] ${gist}`], suggest: [{ verb: "falsify", why: "mock" }] };
  if (verb === "generate") return { short: `MOCK generate: ${gist}`, sections: [], results: [`MOCK fragment 1 — ${gist}`, `MOCK fragment 2 — ${gist}`], suggest: [{ verb: "fork", why: "mock" }] };
  return { short: `MOCK ${verb}: ${gist}`, sections: [{ label: "Core", content: `MOCK core — ${gist}` }], results: [], suggest: [{ verb: "fork", why: "mock" }] };
}

// Speed tier: light/single-pass verbs run on the fast model (~5s); multi-step reasoning stays on sonnet (~20s).
// Reversible policy — move a verb between tiers by editing this set. Unknown/custom verbs default to sonnet.
const FAST_VERBS = new Set([...Object.keys(INQUIRY), "lens", "extend", "drill-down", "gap", "assume", "oppose", "cast", "title"]);
const pickModel = verb => FAST_VERBS.has(verb) ? "haiku" : "sonnet";

// elaborate is the deliberate exception to terse-by-default — it exists to ADD detail, so it gets an expansive prompt, not the brevity limit.
const ELAB_SYS = "You are a transform inside a thinking instrument. Expand the given thought into fuller, concrete, load-bearing detail grounded strictly in it — depth, not new claims. Follow the JSON schema exactly and return nothing else.";
const ELAB_LIMIT = `\n\nLIMIT: one focused paragraph (4-7 sentences) — depth, not sprawl.`;

// Reuse-aware tagging — appended to every verb prompt so all schemas inherit it without per-schema edits.
// Tags are shorthand for collecting related ideas across the workspace, so recurrence beats novelty.
const tagDirective = knownTags => {
  const known = Array.isArray(knownTags) && knownTags.length
    ? `Tags already used in this workspace: ${knownTags.slice(0, 40).join(", ")}. REUSE one of these whenever it fits; `
    : "";
  return `\n\nALSO include a top-level "tags" field in the JSON: an array of 1-3 short lowercase tags (single word or hyphenated) naming the themes this result touches. ${known}mint a new tag only when none fits. These tags collect related ideas across the workspace — prefer recurring tags over novel ones.`;
};

// The guiding principle of the instrument: every field is the highest-signal form of itself.
// "short" is the load-bearing CLAIM the result makes — never a description of the operation or a restatement of the input.
const SIGNAL = `\n\nMAX SIGNAL — the governing rule: every field carries the highest signal it can. "short" is the single load-bearing CLAIM this result makes, stated as a claim a reader can act on — NEVER a description of what the operation did ("what diverges", "what this covers"), never a restatement of the input. If "short" could begin with "This result…" or name the verb, it has failed.`;

// One place that turns (verb, inputs, note) into the model call's three parts — shared by structure() and structureStream().
// steer = a free-text instruction (Tab-to-steer, ^ref operands, cast's N) appended SEPARATELY so it never
// pollutes inputs[] (which would mis-frame single-node verbs as multi-branch).
function promptFor(verb, inputs, note, knownTags, steer) {
  const isElab = verb === "elaborate";
  const steerLine = steer && String(steer).trim() ? `\n\nSTEER — obey this instruction for this operation: ${String(steer).trim()}` : "";
  return {
    prompt: structPrompt(verb, inputs) + (isElab ? ELAB_LIMIT : LIMITS(note)) + steerLine + SIGNAL + tagDirective(knownTags),
    model: pickModel(verb),
    sys: isElab ? ELAB_SYS : sysFor(note),
  };
}

// One place that turns raw model text into the typed proposal — shared by both doors.
function parseStructure(out) {
  const o = parseJSON(out, { short: out.trim(), sections: [], results: [], suggest: [] });
  const sections = Array.isArray(o.sections)
    ? o.sections.map(s => ({ label: String(s.label||'').trim(), content: String(s.content||'').trim() })).filter(s => s.label || s.content)
    : [];
  const results = Array.isArray(o.results) ? o.results.map(r => String(r).trim()).filter(Boolean) : [];
  const tags = Array.isArray(o.tags)
    ? o.tags.map(t => String(t).trim().toLowerCase().replace(/[^a-z0-9-]/g, '')).filter(Boolean).slice(0, 3)
    : [];
  return {
    short: String(o.short || o.note || o.result || '').trim(),
    sections,
    results,
    tags,
    suggest: Array.isArray(o.suggest) ? o.suggest.slice(0, 4) : []
  };
}

// THE ONE DOOR. short=one-line gist · sections=model-decided named parts · results=fork framings · suggest=next-move offers.
export async function structure(verb, inputs, note = false, knownTags = [], steer = "") {
  if (process.env.WK_MOCK) return mockStructure(verb, inputs);
  const { prompt, model, sys } = promptFor(verb, inputs, note, knownTags, steer);
  return parseStructure(await ask(prompt, model, sys));
}

// THE STREAMING DOOR (web). Same prompt/parse as structure(), but emits text deltas to onDelta as the model generates,
// so a long call shows live progress instead of a dead pulse. Returns the same typed proposal once complete.
export async function structureStream(verb, inputs, note = false, onDelta = () => {}, knownTags = [], steer = "") {
  if (process.env.WK_MOCK) return mockStructure(verb, inputs);
  const { prompt, model, sys } = promptFor(verb, inputs, note, knownTags, steer);
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 60_000);
  let out = "";
  try {
    for await (const m of query({ prompt, options: { maxTurns: 1, model, settingSources: [], allowedTools: [], mcpServers: {}, abortController: ac, systemPrompt: sys, includePartialMessages: true } })) {
      if (m.type === "stream_event" && m.event?.type === "content_block_delta" && m.event.delta?.type === "text_delta") onDelta(m.event.delta.text);
      if (m.type === "result" && m.subtype === "success") out = m.result;
    }
  } finally {
    clearTimeout(timer);
  }
  return parseStructure(out);
}

// THE PREDICTION BRIDGE. Fast model (haiku). Offers the few moves that fit THIS thought — never acts (inviolate #1).
export async function predict(text) {
  if (process.env.WK_MOCK) return [{ verb: "distill", why: "mock move", mnemonic: "dst" }, { verb: "premortem", why: "mock move", mnemonic: "pre" }];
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
