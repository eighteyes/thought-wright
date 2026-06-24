// verify-audit.mjs — headless verification for the `audit` verb (constraint layer, Phase 1).
// Asserts the validated behavior: findings track the constraints, and dropping the anti-shape
// constraint removes its findings (run-2 findings < run-1 findings).
// Run mock:  WK_MOCK=1 /opt/homebrew/bin/node .ai/tmp/verify-audit.mjs
// Run real:  cd src && env -u ANTHROPIC_API_KEY /opt/homebrew/bin/node ../.ai/tmp/verify-audit.mjs
import { structure } from "/Users/god/projects/ai-jank/thought-wright/src/core/verbs.mjs";

const DOCUMENT = `The tools we build to extend thought carry a hidden cost: they demand the same attention they promise to free. This is not an accident of poor design — it is structural. Tagging a note feels like progress and filing it feels like synthesis, but neither is. This is always true of every knowledge tool ever built. The resolution is the discipline to close the tab. Adopting this discipline is the single best productivity decision a thinker can make, and it costs nothing.`;

const INVIOLATE = `[CONSTRAINT 1 — inviolate]\nEvery claim must name its cost or tradeoff. A claim asserting a benefit, resolution, or recommendation without stating what it costs violates this.`;
const ANTI = `[CONSTRAINT 2 — anti-shape]\nNo unsupported superlatives. Absolute words ('best', 'always', 'never', 'every', 'single best', 'costs nothing') used as claims without evidence violate this.`;

const both = [INVIOLATE, ANTI].join("\n\n");
const inviolateOnly = INVIOLATE;

function show(label, r) {
  const n = (r.results || []).length;
  console.log(`\n== ${label} == findings: ${n}`);
  (r.results || []).forEach((f, i) => console.log(`  [${i + 1}] ${f}`));
  return n;
}

(async () => {
  const r1 = await structure("audit", [DOCUMENT, both]);
  const n1 = show("RUN 1 — both constraints", r1);
  const r2 = await structure("audit", [DOCUMENT, inviolateOnly]);
  const n2 = show("RUN 2 — anti-shape dropped (inviolate only)", r2);

  const mock = !!process.env.WK_MOCK;
  let pass = true, notes = [];
  if (n1 < 1) { pass = false; notes.push("run-1 produced no findings"); }
  if (!mock && !(n2 < n1)) { pass = false; notes.push(`expected run-2 (${n2}) < run-1 (${n1}) — dropping a constraint should remove its findings`); }
  if (mock && n2 !== n1) { notes.push(`(mock) run-1=${n1} run-2=${n2} — mock is constant, ok`); }

  console.log(`\n${pass ? "PASS" : "FAIL"}${notes.length ? " — " + notes.join("; ") : ""}`);
  process.exit(pass ? 0 : 1);
})().catch(e => { console.error("ERROR:", e.message); process.exit(2); });
