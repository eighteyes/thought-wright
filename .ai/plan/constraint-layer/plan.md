# Shape Layer Implementation Plan
*(formerly "Constraint Layer" — renamed 2026-06-25; the `constraint`/`constrain` mechanism terms stay)*

> **For agentic workers:** implement task-by-task. Steps use checkbox (`- [ ]`) syntax. This repo verifies with **headless scripts + HUMAN_REVIEW.md**, not a unit-test framework — follow that idiom (see context.md). Run all model calls with `ANTHROPIC_API_KEY` unset and `/opt/homebrew/bin/node`.

**Goal:** Give The Workshop a constraint layer — promote bench material into inviolates/anti-shapes, condition augment ops on them, and validate the assembled document against them in both directions (audit + falsify).

**Architecture:** Constraints are node frontmatter in the owned corpus (#4), rendered as a display-only HUD docked beneath the document pane. `audit` is a new schema on the existing one door returning `results[]` findings that land as bench nodes. `constraint-mode` injects the active constraints into every augment call. `generate` (operand-less, on Space) and `falsify` close the loop. Build the validated core (`audit`) first, outward to the UI.

**Tech Stack:** Node ESM (`.mjs`), Claude Agent SDK (local auth), vanilla-JS single-file web front-end + CodeMirror, Markdown-frontmatter corpus.

**Grade: B+** — validated core, repo-native verification, cheap-to-reverse (new schema + additive frontmatter; no migration of existing corpus).

---

## Phase 1 — `audit` core (the validated verb) · headless

**Files:** Modify `src/core/verbs.mjs` (VERBS array ~line 14; `structPrompt` ~line 90; `mockStructure` ~line 302). Test: `src/.ai`-free — `.ai/tmp/verify-audit.mjs`.

- [ ] **1.1 Add the `audit` VERBS entry.** After the `title` entry in the VERBS array:
```js
  { name: "audit", mnemonic: "aud", arity: "nary", proven: false, desc: "judge a document against the active constraints — one finding per violation (passage · constraint · why)" },
```

- [ ] **1.2 Add the `audit` branch to `structPrompt(verb, inputs)`** (before the generic fallback). inputs[0]=document, inputs[1]=constraint block:
```js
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
```

- [ ] **1.3 Add an `audit` case to `mockStructure`** (so `WK_MOCK=1` is shape-matched):
```js
  if (verb === "audit") return { short: `MOCK audit: ${gist}`, sections: [], results: [`MOCK finding 1 — ${gist}`, `MOCK finding 2 — ${gist}`], suggest: [{ verb: "falsify", why: "mock" }] };
```

- [ ] **1.4 Write `.ai/tmp/verify-audit.mjs`** — import `structure` from `../../src/core/verbs.mjs` (absolute path), define the poke's document + two constraints, run audit twice (both / inviolate-only), assert: run-1 findings > 0, run-2 findings < run-1 findings (dropping the anti-shape removes its findings). Print PASS/FAIL.

- [ ] **1.5 Verify mock path:** `WK_MOCK=1 /opt/homebrew/bin/node .ai/tmp/verify-audit.mjs` → shape-matched, no crash.

- [ ] **1.6 Verify real path:** `cd src && env -u ANTHROPIC_API_KEY /opt/homebrew/bin/node ../.ai/tmp/verify-audit.mjs` → PASS (findings track constraints; run-2 < run-1).

- [ ] **1.7 Commit:** `git add src/core/verbs.mjs .ai/tmp/verify-audit.mjs && git commit -m "feat(core): add audit verb — judge a document against a constraint set"`

## Phase 2 — constraint persistence + promote + audit (CLI) · headless

**Files:** Modify `src/core/corpus.mjs`, `src/bin/wk.mjs`. Test: `.ai/tmp/verify-promote.mjs`.

- [ ] **2.1 `corpus.mjs` — `promote(id, role)`** writes `status: <role>` and a `constraint: {role, wording: <label>, history: []}` block to the node's frontmatter (role ∈ inviolate|anti-shape). Reuse the existing frontmatter writer; do NOT move/copy the node.
- [ ] **2.2 `corpus.mjs` — `listConstraints()`** returns all nodes whose `status` is inviolate|anti-shape, as `{id, role, wording}`.
- [ ] **2.3 `corpus.mjs` — `serializeConstraints()`** builds the constraint block text: `[CONSTRAINT n — <role>]\n<wording>` joined — the inputs[1] the door's audit expects.
- [ ] **2.4 `wk.mjs` — `wk promote <id> --inviolate|--anti`** → `promote()`. `wk constraints` → prints `listConstraints()`. `wk audit [--doc <name>]` → compiles the active outline to a document, calls `structure('audit', [doc, serializeConstraints()])`, prints findings (node id + digest per finding, via writeProposal).
- [ ] **2.5 Verify:** `.ai/tmp/verify-promote.mjs` mints two nodes, promotes one inviolate + one anti, asserts `listConstraints()` returns both and `serializeConstraints()` contains both wordings. `WK_MOCK=1` for the audit leg. Real-path audit once via CLI.
- [ ] **2.6 Commit.**

## Phase 3 — web: promote · HUD · audit-lands-nodes · browser

**Files:** Modify `src/web/option-c-operator-buffer.html`. Verify: HUMAN_REVIEW.md.

- [ ] **3.1 Promote gesture:** in the keydown handler, `g` (free key — promote) opens a 2-key chooser in the op-line: `i`=inviolate, `s`=anti-shape. Mints a `constraint{role,wording}` on the focused node's data; render a glyph on the bench node. CLI parity already exists (Phase 2).
- [ ] **3.2 Constraint HUD:** a `<div id="constraintRail">` docked beneath `#docEditor` (after html:572). Two rows (INVIOLATE / ANTI-SHAPE), each a list of `wording`. Reached as a third `activePan` value in the existing `←/→` pane cycle; `↑↓` move a cursor, Enter jumps to the source node. **No verb fires from the HUD** (display + navigate only — code-enforced).
- [ ] **3.3 Audit on the doc:** a key on the doc pane runs audit — POST `/structure {verb:'audit', inputs:[docText, serializedConstraints]}` — findings land as ephemeral bench nodes via the existing `data.results.map(...)` path (html:1380).
- [ ] **3.4 Record browser checks in HUMAN_REVIEW.md** (promote glyph shows; HUD renders + navigates; audit findings land as disposable nodes; HUD launches no verb). Commit.

## Phase 4 — constraint-mode toggle · web + CLI

- [ ] **4.1 A toggle** (a key, e.g. `\`) flips `constraintMode` on/off; when on, every augment call appends the serialized constraints to `steer` (or as an extra input) so the op runs within them. Show a HUD indicator when on.
- [ ] **4.2 Verify** an augment under constraint-mode visibly differs from the same op with it off (headless A/B on one verb). Record. Commit.

## Phase 5 — falsify + generate · web + CLI

- [ ] **5.1 `falsify`:** mark a constraint + a finding/bench node, run an explicit `falsify` (reword the constraint's `wording`, pushing the old text to `constraint.history[]`, or kill it: `status→falsified`). Never inferred — an affirmative strike (#1).
- [ ] **5.2 `generate`:** operand-less, on Space — `structure('generate', [], note, tags, serializedConstraints)` produces candidate fragments landing as bench nodes; conditioned by constraint-mode. WATCH: log the go-wide edge.
- [ ] **5.3 Verify + record. Commit.**

---

## Self-review

- **Spec coverage:** promote ✓(P2/P3) · constraint-mode ✓(P4) · generate ✓(P5) · validate{audit ✓P1, falsify ✓P5} · HUD ✓(P3) · pin → deferred to its own plan (separate side-project, shares only the assembly seam). Constraint scope (per-doc vs global) deferred per the explore doc — Phase 2 uses the active outline; revisit before multi-doc.
- **Type consistency:** `serializeConstraints()` (corpus) feeds `inputs[1]` of `structure('audit', ...)` (door) — names aligned. `constraint{role,wording,history}` shape identical across corpus/web.
- **Cheap-to-reverse:** every change is additive (new schema, new frontmatter keys, new keys-on-nodes). No existing-corpus migration. [BORING AND CORRECT]
