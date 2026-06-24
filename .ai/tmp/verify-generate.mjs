// verify-generate.mjs — headless verification for the operand-less `generate` verb (Phase 5).
// Asserts generate produces fragments (results[]) with no input selection, and runs seeded + within-constraints.
// Run mock:  WK_MOCK=1 /opt/homebrew/bin/node .ai/tmp/verify-generate.mjs
// Run real:  cd src && env -u ANTHROPIC_API_KEY /opt/homebrew/bin/node ../.ai/tmp/verify-generate.mjs
import { structure } from "/Users/god/projects/ai-jank/thought-wright/src/core/verbs.mjs";

(async () => {
  const mock = !!process.env.WK_MOCK;
  let pass = true, notes = [];

  // operand-less: no inputs, no seed
  const bare = await structure("generate", [""]);
  if (!(bare.results || []).length) { pass = false; notes.push("operand-less generate produced no fragments"); }
  console.log("bare generate:", (bare.results || []).map(x => x.slice(0, 56)));

  if (!mock) {
    // seeded + within-constraints (the guardrail directive arrives via steer, as constraint-mode does it)
    const within = "Honor the user's declared constraints — avoid absolute words like 'always' and 'never'; every claim names its cost.";
    const r = await structure("generate", ["the hidden cost of note-taking tools"], false, [], within);
    if (!(r.results || []).length) { pass = false; notes.push("seeded within-constraints generate produced no fragments"); }
    console.log("seeded+within generate:", (r.results || []).map(x => x.slice(0, 64)));
  }

  console.log(`\n${pass ? "PASS" : "FAIL"}${notes.length ? " — " + notes.join("; ") : ""}`);
  process.exit(pass ? 0 : 1);
})().catch(e => { console.error("ERROR:", e.message); process.exit(2); });
