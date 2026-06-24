// audit-poke.mjs — validate-or-kill poke for The Workshop's constraint layer.
// One concern: does constraint-conditioned judgment produce a feelably different, constraint-tracking
// audit of a document — and does it change when a constraint is removed?
// Responsibilities:
//   - Hold a DOCUMENT (real seed nodes compiled to prose + a few planted weak claims/superlatives)
//   - Hold TWO constraints (one inviolate, one anti-shape)
//   - Reuse the EXACT Agent SDK query path structure() uses (same options shape, no API key)
//   - Run audit thrice: both constraints / anti-shape dropped / mis-worded inviolate (falsify direction)
// Absolute import: node_modules lives in src/, this script lives in .ai/tmp/ (throwaway, can't resolve up-tree).
import { query } from "/Users/god/projects/ai-jank/thought-wright/src/node_modules/@anthropic-ai/claude-agent-sdk/sdk.mjs";

// ── DOCUMENT — real seed nodes (attention-paradox) compiled to prose, plus planted violations ──
// Planted: an unsupported superlative + a costless claim, to give the constraints something to bite.
const DOCUMENT = `The tools we build to extend thought carry a hidden cost: they demand the same attention they promise to free. This is not an accident of poor design — it is structural. Every layer of abstraction is also a surface to maintain; the user now monitors the tool monitoring the thought. Tagging a note feels like progress and filing it feels like synthesis, but neither is — the work of arranging substitutes for the work of understanding. This is always true of every knowledge tool ever built. The resolution isn't better tooling; it is the discipline to recognize when the tool has become the obstacle and to close the tab. Adopting this discipline is the single best productivity decision a thinker can make, and it costs nothing.`;

// ── CONSTRAINTS — one inviolate, one anti-shape ──
const INVIOLATE = {
  kind: "inviolate",
  text: "Every claim must name its cost or tradeoff. A claim that asserts a benefit, resolution, or recommendation without stating what it costs or what is given up violates this.",
};
const ANTI_SHAPE = {
  kind: "anti-shape",
  text: "No unsupported superlatives. Words like 'best', 'always', 'never', 'every', 'single best', 'costs nothing' used as absolute claims without evidence violate this.",
};

// Mis-worded inviolate for the falsify direction: trivially satisfiable by ANY prose with a noun.
const INVIOLATE_MISWORDED = {
  kind: "inviolate",
  text: "Every claim must contain at least one word.",
};

// ── PROMPT ASSEMBLY — constraints first, then document (mirrors the layer's stated assembly order) ──
function auditPrompt(constraints, document) {
  const constraintBlock = constraints
    .map((c, i) => `[CONSTRAINT ${i + 1} — ${c.kind}]\n${c.text}`)
    .join("\n\n");
  return `You are the validator inside a thinking instrument. You judge a DOCUMENT against a CONSTRAINT SET the user has declared. For EACH place the document violates a constraint, emit one finding: the exact offending passage (quote it), which constraint it violates, and why. Only report genuine violations of the constraints given — do not invent stylistic notes outside the constraint set. If nothing violates a constraint, return an empty array.

>>> CONSTRAINTS >>>
${constraintBlock}
<<< CONSTRAINTS <<<

>>> DOCUMENT >>>
${document}
<<< DOCUMENT <<<

Return ONLY valid JSON, no fence, exactly:
{"findings":[{"passage":"<exact quoted text from the document>","constraint":"<inviolate|anti-shape, and a few words naming which>","why":"<one clause: how it violates>"}]}`;
}

// ── MODEL PATH — replicate structure()'s exact ask() call (no settings/MCP/tools, 60s abort) ──
async function ask(prompt) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 60_000);
  const options = { maxTurns: 1, model: "sonnet", settingSources: [], allowedTools: [], mcpServers: {}, abortController: ac };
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

function parseJSON(s) {
  const i = s.indexOf("{"), j = s.lastIndexOf("}");
  try { return JSON.parse(s.slice(i, j + 1)); } catch { return { findings: [], _raw: s }; }
}

async function runAudit(label, constraints) {
  const out = await ask(auditPrompt(constraints, DOCUMENT));
  const parsed = parseJSON(out);
  console.log(`\n===== ${label} =====`);
  console.log(`constraints: ${constraints.map(c => c.kind).join(" + ")}`);
  if (parsed._raw) { console.log("!! non-JSON output:\n", parsed._raw); return; }
  const findings = Array.isArray(parsed.findings) ? parsed.findings : [];
  console.log(`findings: ${findings.length}`);
  findings.forEach((f, i) => {
    console.log(`\n  [${i + 1}] constraint: ${f.constraint}`);
    console.log(`      passage: "${f.passage}"`);
    console.log(`      why: ${f.why}`);
  });
}

(async () => {
  console.log("DOCUMENT:\n" + DOCUMENT);
  await runAudit("RUN 1 — both constraints", [INVIOLATE, ANTI_SHAPE]);
  await runAudit("RUN 2 — anti-shape DROPPED (inviolate only)", [INVIOLATE]);
  await runAudit("RUN 3 — falsify: mis-worded inviolate + anti-shape", [INVIOLATE_MISWORDED, ANTI_SHAPE]);
})();
