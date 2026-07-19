# HUMAN_REVIEW

Human-run review steps (not automated). Each command is standalone.

---

## shape-board — LIVE channel + generated conditional depth (tree mode)

Completed: 2026-07-14 · Session: eb195056 · Branch: n/a (global skill)
A second engine for shape-board: a persistent interview board whose depth is GENERATED AHEAD by Haiku workflows, so the human never waits. Files (all in ~/.claude/skills/shape-board): `serve-live.mjs` (persistent server: /flush, /inject, /poll, /finish), `board-live.html` (live page: `x` fires generation instantly, conditional `when` gating so tier-2 questions surface only on answer-blends, Enter=finish guarded), `workflows/depth-questions.js` (9-Haiku fan-out → two-tier blended question set), `test/live.test.mjs` (page flush/finish contract). SKILL.md documents it as seed δ (Live channel). Verified: the workflow produces tier-1 follow-ups + tier-2 questions each gated on ≥2-condition blends (`if A1 ∧ B2 → show B3`). Gotcha found + fixed: Workflow `args` arrives JSON-**stringified**, not as an object — the workflow parses it (`typeof args === 'string' ? JSON.parse(args) : args`); apply the same when reading `flush-*.json`.

### Human review — live mode
```
node ~/.claude/skills/shape-board/test/live.test.mjs        # → ok (flush/finish contract)
```
Full live loop (agent-driven): serve `serve-live.mjs` in background with `WK_BOARD_CHAN=<dir>`, Monitor `<dir>/flush-*.json`, and on each flush run `workflows/depth-questions.js` with `args:{extendId,question,answer,docText}` then `curl POST /inject` the `{tier1,tier2}`. Board gates tier-2 as answer-blends are met. Monitor exits on `SERVER GONE`.
```
node ~/.claude/skills/shape-board/serve-live.mjs seed.json   # persistent; open the printed URL, drive, ⏎ to finish
```

---

## shape-board — decision-tree depth frontier (Q&A board)

Completed: 2026-07-14 · Session: eb195056-c7e4-4ae5-a61d-f3beb6353d5f · Branch: n/a (global skill, uncommitted)
Scope: `~/.claude/skills/shape-board/board.html` + `SKILL.md`. Q&A cards can now form a tree via `id`/`parent`/`tier`. Only roots show; deeper cards are latent (prebaked, folded). Interaction is a **linear append-only queue** (not a nested outline): roots queue first; answering a branch collapses it to a receipt and auto-sets an **expand-mark**; `x` toggles that mark at any layer; **Enter** appends every marked branch's children to the END of the queue (with a `↳ parent` breadcrumb), or submits when nothing is markable (smart Enter — no double-press guard). A leaf's mark rides out as a growth request (`extended[]`). Elaborate moved `x`→`?`. Design converged from user feedback over 3 iterations: [vent eb195056: `x expand`/`d deepen` were two verbs for one concept]; [boost eb195056: the uniform expand-mark gesture — one mark, any layer, batched on Enter — is the keeper; both rules in playbook _staging/meta/workflow.md].

**user-monkey pass (2026-07-14, session eb195056):** naive-user walk driving the real keydown handler found 7 gaps (report: ~/.claude/skills/shape-board/.ai/tests/user-monkey-shape-board.md; repro harnesses test/monkey.mjs + test/monkey2.mjs). Fixed 3: (1+2) submit footgun — Enter now arms before committing when open cards remain, killing the cold-board-Enter and post-expand double-tap that used to submit the round; (3) `s`/`e`/`?`/`a` now toggle off (were one-way); (5) unified the `x` hint to "expand" everywhere. Deferred with rationale: `?`-vs-help convention collision (keymap judgment call), out-of-range-number silent no-op, escalate-counts-as-"answered" (both low-severity). New unit coverage in test/tree-depth.test.mjs for the guard + toggle.

### Human review — user-monkey fixes
```
node ~/.claude/skills/shape-board/test/tree-depth.test.mjs   # → ok
node ~/.claude/skills/shape-board/test/monkey.mjs            # last screen: "⏎ again to submit — 3 still open" (NOT submitted)
node ~/.claude/skills/shape-board/test/monkey2.mjs           # A) cold Enter shows board (not submitted); D2/F2) card returns to open
```
 Result gains `extended[]`, `expanded[]`, and a `frontier:{answered,open,latent,total}` counter. Dispositions emit for visible cards only. Flat payloads unchanged (tier-0 case). Test: `test/tree-depth.test.mjs` drives the shipped script headlessly.

### Human interactive checklist

Run the automated logic test (drives the real board script, no browser):
```
node /Users/god/.claude/skills/shape-board/test/tree-depth.test.mjs
```
Expect: `ok — all tree-depth assertions passed`

Serve a 3-tier tree and eyeball the frontier in a browser:
```
printf '{"docText":"","head":{"title":"Depth demo","frontier":"3-tier"},"batch":[{"id":"r1","tier":0,"q":"Root 1?","choices":[{"label":"A"},{"label":"B"}]},{"id":"r1a","tier":1,"parent":"r1","q":"R1 child A?","choices":[{"label":"x"},{"label":"y"}]},{"id":"r1a1","tier":2,"parent":"r1a","q":"R1A leaf?","choices":[{"label":"p"},{"label":"q"}]},{"id":"r2","tier":0,"q":"Root 2?","choices":[{"label":"A"},{"label":"B"}]}]}' > /tmp/sb-tree.json
```
```
node /Users/god/.claude/skills/shape-board/serve.mjs /tmp/sb-tree.json > /tmp/sb-tree.result.json
```
Verify by hand: only Root 1 / Root 2 show at first; footer reads `0 answered · 2 open · 2 latent`. Press `d` on Root 1 → its child appears, latent drops to 1. Press `d` again on the child → grandchild appears, latent 0. Press `d` on a leaf → `⇩ extend +1` badge (press again → +2, +3, off). Answer a card, hit Enter.

Confirm the returned JSON carries the depth signal:
```
jq -c '{extended, expanded, frontier}' /tmp/sb-tree.result.json
```
Expect `extended[]` listing any leaf you deepened, `expanded[]` listing branches you unfurled, and a `frontier` count.

---

## shape-board — tolerate `question`/`q` payload field drift (vent fix)

Completed: 2026-07-14 · Session: 3ab36f62-c84a-4ad3-837e-77f2d0b898a3 · Branch: `main` (uncommitted)
Scope: `board.html` line ~65 — batch items are normalized at load (`q ?? question`), because the intent-shape `shape-interrogator` workflow emits `question` while the board renders `q.q`; cards previously showed choices with no question text. Also synced to the installed copy at `~/.claude/skills/shape-board/board.html`. Playbook rule filed: `pb meta skills` `[vent] [schema] [shape-board]`.

### Human interactive checklist
Serve a payload whose batch uses `question` (not `q`):
```
printf '{"docText":"# t","batch":[{"question":"does the fix render?","choices":[{"label":"yes","what_changes":"n/a"}],"anchor":"parti:0"}]}' > /tmp/sb-fieldfix.json
WK_BOARD_NO_OPEN=1 /opt/homebrew/bin/node /Users/god/projects/thought-wright/skills/shape-board/serve.mjs /tmp/sb-fieldfix.json
```
- [ ] Open the printed URL: the card shows "Q1 does the fix render?" (question text present, not blank).
- [ ] Submit with `1` + `⏎`; stdout dispositions carry `"q":"does the fix render?"`.

---

## shape-board skill (Q&A board for the shape-interrogation loop)

Completed: 2026-07-03 · Session: 30a9a706-526c-46d5-95d1-76736a1b546b · Branch: `main` (uncommitted)
Scope: a proto-buddy-style skill Patches@ai invokes to serve ONE round of a keyboard-driven multiple-choice board over an intent-shape doc, blocking until the human disposes of every card, returning `{dispositions, invalidated, escalated}` as JSON. Static board + escalate hook. Files: `skills/shape-board/{SKILL.md, serve.mjs, board.html}`.

### Headless round-trip already passed (for reference)
Serve → POST /submit → clean JSON on stdout → exit 0; injected PAYLOAD parses as valid JSON.
```
WK_BOARD_NO_OPEN=1 /opt/homebrew/bin/node /Users/god/projects/ai-jank/thought-wright/skills/shape-board/serve.mjs /private/tmp/claude-501/-Users-god-projects-ai-jank-thought-wright/30a9a706-526c-46d5-95d1-76736a1b546b/scratchpad/sb-payload.json
```

### Human interactive checklist
Serve the sample board (opens your browser on :3335):
```
/opt/homebrew/bin/node /Users/god/projects/ai-jank/thought-wright/skills/shape-board/serve.mjs /private/tmp/claude-501/-Users-god-projects-ai-jank-thought-wright/30a9a706-526c-46d5-95d1-76736a1b546b/scratchpad/sb-payload.json
```
- [ ] Left column shows the shape doc read-only; right column shows 2 question cards.
- [ ] `1` on the focused card picks choice 1 ("✓ picked 1"); pressing `2` ADDS it (multi-select → "✓ picked 1, 2"); pressing `1` again toggles it off.
- [ ] The `⚓ inviolate:2` anchor label shows on each card (display-only — no greying, no cross-card behavior).
- [ ] `s` skips, `c` prompts for custom text, `e` marks "▸ escalated", `↑`/`↓` move the focus ring.
- [ ] `⏎` submits; the tab shows "Submitted"; the terminal prints `{dispositions, escalated}` and exits.

> Note: `node` is shadowed by a broken nvm shell function in some shells — use the absolute `/opt/homebrew/bin/node` if `node` loops on `_load_nvm`.

---

## Shape Layer (audit · promote · web HUD)  — formerly "Constraint Layer"

Completed: 2026-06-23 · Session: brainstorm→explore-latent/constraint-layer · Branch: `constraint-layer`
Scope: the validated core (`audit` door verb) + CLI (`wk constrain/constraints/audit`, owned-file persistence) + web (promote `g`/`G`, the display-only constraint rail, audit `A`). Constraint-mode toggle, falsify, and generate are planned (Phases 4–5, [.ai/plan/constraint-layer/plan.md](.ai/plan/constraint-layer/plan.md)) and NOT yet built. Web constraint state is RAM-only (same as the graph-doc layer).

### Headless verification already passed (for reference)
Core (real model): drop a constraint → its findings disappear (run-1=3, run-2=2).
```
cd /Users/god/projects/ai-jank/thought-wright/src && env -u ANTHROPIC_API_KEY /opt/homebrew/bin/node ../.ai/tmp/verify-audit.mjs
```
CLI persistence (no model): a promoted node drops out of compile but stays addressable.
```
/opt/homebrew/bin/node /Users/god/projects/ai-jank/thought-wright/.ai/tmp/verify-promote.mjs
```
Web (real Chrome keystrokes, WK_MOCK) — PASS, 0 JS errors: `g` promotes (rail glyph + state), `A` lands findings.
```
cd /Users/god/projects/ai-jank/thought-wright/src && WK_MOCK=1 PORT=3942 /opt/homebrew/bin/node server.mjs &
```
```
PORT=3942 /opt/homebrew/bin/node /Users/god/projects/ai-jank/thought-wright/.ai/tmp/verify-constraint-web.cjs
```

### Human interactive checklist (real model)
Pre-work — run the prototype with funded auth:
```
cd /Users/god/projects/ai-jank/thought-wright/src && env -u ANTHROPIC_API_KEY node server.mjs
```
```
open http://localhost:3334
```
- [ ] On the bench, focus a node and press `g` — the rail beneath the document shows `◆ <node text>`; press `g` again to toggle it off.
- [ ] Press `G` on another node — the rail shows `▮ <node text>` (anti-shape).
- [ ] Put a few sentences with absolutes ("always", "the best", "costs nothing") into the DOCUMENT pane, return to the bench, press `A` — findings land as ephemeral `◇` nodes you can promote/discard.
- [ ] Confirm the rail launches NO verb (display only).
- [ ] CLI parity: `wk constrain <id> --inviolate`, `wk constraints`, `wk audit <id>`.
- [ ] CLI loop: `wk mode on` (then any verb runs within the walls) · `wk reword <id> "..."` · `wk falsify <id>` (drops it, scar kept) · `wk generate "a seed"` (operand-less; within constraints when mode is on).

---

## Graph↔Document Layer (S1–S5)

Completed: 2026-06-23 · Session: explore-latent/projection-grammar · Branch: `graph-doc-layer` (worktree)
Commits: `ccb5d99` S1 · `5636a85` S2 · `933cac2` S3 · `a38b939` S5 · Handoff: `.ai/handoff/outline-doc-workspace-0622.md`

Scope: many outlines/documents (session-RAM) + the projection motions. Disk persistence deliberately deferred (watch-point).

### Pre-work — run the worktree build
```
cd /Users/god/projects/ai-jank/thought-wright/.claude/worktrees/graph-doc-layer/src
```
```
PORT=3356 node server.mjs
```
```
open http://localhost:3356
```
(Port 3356 avoids your existing 3334 server. Open via http://, not file://.)

### Headless verification already passed (for reference)
```
node --check /Users/god/projects/ai-jank/thought-wright/.claude/worktrees/graph-doc-layer/src/core/verbs.mjs
```
Inline script parses · `compileMarkdown` depth/body/pending-exclude · `title` schema N→N (mock + REAL model: 3 chunks → 3 aligned titles) · chunking 4-block split · `[^id]` ref parse — all PASS.

**Interactive verification (real keystrokes via playwright-core + Chrome) — 12/12 PASS, 0 JS errors:**
```
cd /Users/god/projects/ai-jank/thought-wright/.claude/worktrees/graph-doc-layer/src && WK_MOCK=1 PORT=3356 node server.mjs &
```
```
node /Users/god/projects/ai-jank/thought-wright/.claude/worktrees/graph-doc-layer/.ai/tmp/verify-graph-layer.cjs
```
Drives F1 switcher (open/create/switch-back, kind-aware DOC), `I` compile (markdown + zero model bytes + pane switch), Shift-Cmd-Enter print-outline (5 nodes + MOCK titles), Cmd-Enter harvest (6→7), `r` ref-pointer insert, Alt-Enter jump-to-node. The checklist below is a human confirmation of the same paths (uses the REAL model for titling).

### S1 — Multi-workspace + F1 kind-aware switcher
- [ ] Outline pane, press **F1** → operator buffer shows an `OUTLINE` switcher with the `attention-paradox` chip.
- [ ] Type `scratch` → `+ scratch` chip → **Enter** → bench switches to a new empty outline (flash `created outline: scratch`).
- [ ] **F1**, type `att`, **Enter** → switches back; original nodes reappear.
- [ ] Focus the document pane, **F1** → switcher reads `DOC` (kind-aware), not OUTLINE.
- [ ] DOC switcher: type `notes` + **Enter** → editor clears to new doc; **F1** → `att` → **Enter** restores original text.
- [ ] **Esc** in either switcher cancels with no change.

### S2 — compile / `I` (outline → document)
- [ ] Outline pane, focus root, press **`I`** (shift-i) → a new document opens with the subtree as markdown (root `#`, children `##`…).
- [ ] Compiled text is **verbatim** node content — no model prose (zero model bytes).
- [ ] Focus a child, **`I`** → compiles just that subtree.
- [ ] Lowercase **`i`** still inserts a single node inline (the one-node sibling of `I`).

### S3 — print-outline (document → new outline)
- [ ] In a doc with several blank-line paragraphs, press **Shift-Cmd-Enter** (or Shift-Ctrl-Enter).
- [ ] Bench switches immediately to a NEW outline; nodes appear as **ephemeral proposals**, one per paragraph, bodies = paragraph text.
- [ ] Within seconds, placeholder labels become **model titles** (flash `titled N/N — strike to commit`).
- [ ] Striking a node commits it (#1: nothing commits through inaction).
- [ ] Source document is **unchanged**; new outline root carries a `fromDoc` back-reference.

### S4 — harvest (document chunk → node)  *(existing harvestChunk, now workspace-aware)*
- [ ] Switch to a target outline (F1). In a doc, cursor in a paragraph (or select), press **Cmd-Enter** (or Ctrl-Enter).
- [ ] A new node appears in the **active** outline (first sentence = label, rest = body).
- [ ] The doc keeps the text and gets a `[^…]` provenance marker appended (copy, not move).

### S5 — reference / `r` (insert pointer) + Alt-Enter (follow)
- [ ] Outline pane, focus a node, press **`r`** → a `[^<node-id>]` marker inserts into the doc at its cursor (a pointer, NOT the body — contrast `i`).
- [ ] In the doc, cursor on a line with a `[^<id>]` marker, press **Alt-Enter** → bench focuses that node. Keyboard only.
- [ ] Marker for a node not in the active outline → flash `ref target not in this outline`.

### Watch-points (known, deliberate)
- **Session-RAM only** — outlines/documents vanish on reload (disk persistence deferred).
- **Chunking granularity** — blank-line paragraphs → nodes (reversible default).
- **Cross-outline ref jump** — Alt-Enter resolves only targets in the active outline.
- **Compiled doc includes ephemeral nodes** except `pending` — refine to committed-only if noisy.

---

## Palette autoselect fix + cast/P-demote/edit-tags/invert/add-verb batch (core + server + web)

Completed: 2026-06-16 · Session: n/a (palette-batch) · Commit: n/a (repo not git-initialized)

What changed (all backed by 2 adversarial-verification workflows + 2 browser user-monkey sessions):
- **Palette autoselect** (`option-c-operator-buffer.html`): predicted verbs are now reachable by the cursor. One `paletteOrder()` (predicted-first, deduped, context-valid) drives BOTH the keyboard and `renderModal` (single `verbRow(shorthand)` renderer) — render-order ≡ nav-order by construction. Backspace recomputes `augSel` in the live path; empty-context Space refuses to open; execVerb completion re-syncs an open palette.
- **cast** (`core/verbs.mjs` + web): was fundamentally broken — refused on haiku ("I need the thought") because it lacked a thought delimiter. Added `>>> THOUGHT >>>` markers + "never ask for more". The operand `N` now reaches the model via a dedicated **steer channel** (execVerb→server→`structure(...,steer)`→prompt), NOT pushed into `inputs[]` (which mis-framed single-node verbs as `[BRANCH 2]`). N is clamped 2–5. Verified: 4 angles unsteered, exactly 2 when steered.
- **dispose**: `P` demotes committed→ephemeral (so `x` removes); `p`/`P`/`x` all `pushUndo` now (z works); `x` lifts children to the grandparent instead of orphaning them to root; p/x show "still running" on pending nodes.
- **edit panel tags**: 3rd field edits `#tag-name` (space/comma-sep, junk/unicode tokens rejected); save is undoable (guards accidental wipe of model tags); 3-field Tab cycle.
- **invert**: first-class verb (`inv`) — core VERBS + dedicated prompt (Inversion / What survives) + web VERB_DESC.
- **`:` add-verb**: was producing unusable verbs (phrase-as-shorthand). Now `name, shorthand[, action]`; shorthand sanitized to `[a-z0-9]`≤8 (the invariant lives in core `addCustomVerb`, so CLI/raw-POST inherit it); optional action persisted.
- **tag-filter trail** no longer leaks hoist labels; "1 node" pluralization.

REQUIRES server restart (core/server changed). Repeatable browser tests: `.ai/tmp/user-monkey.cjs`, `.ai/tmp/user-monkey-2.cjs`. Gap list: `.ai/tests/user-monkey-workshop-web.md`.

Pre-work — restart:

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto && pkill -f "node server.mjs"; sleep 1; node server.mjs &
```

Check 1 — predicted autoselect. Fire any verb, then on its result fire another (Space) — confirm the model's predicted verbs sit at the TOP of the palette and ArrowDown/Enter can land on them (not just the library).

Check 2 — cast respects N. Focus a node, Space, type `cast`, Tab, type `3`, Enter. Confirm exactly 3 angle nodes land (not 3-5 random, not a refusal).

Check 3 — dispose + undo. On an ephemeral ◇: `p` (→●), `P` (→◇), `x` (removed), `z` (restored as ◇). Confirm z brings it back as ephemeral, not committed.

Check 4 — x keeps children. Focus a node WITH children, `P` then `x`. Confirm its children re-nest under its parent (still indented), not jumped to top level.

Check 5 — edit tags. `e` on a node, in the tags field type `#alpha #beta`, ⌘Enter. Confirm `e` again shows them; clearing + save is reversible with `z`.

Check 6 — `:` add-verb. Space, `:`, type `reframe, rfr, recast it`, Enter → "saved verb: reframe · rfr"; appears as `rfr` in palette. Then try `:invert, turn this around` → rejected "shorthand too long".

Check 7 — category legend + 1-9 filter. Space (AUGMENT) → the category legend shows at the TOP next to the AUGMENT badge (`1 Combine 2 Diverge 3 Reduce 4 Critique 5 Inquire 6 Expand`; 7 Custom if any; Combine dimmed unless 2+ marks). The verb list below is FLAT (no inline headers). Press `4` → legend highlights "4 Critique" and the list filters to opp/pre/steel/gap/asm. Press `0` → filter clears, full list returns. Cursor navigation stays within the active filter (render ≡ nav).

---

## Verb tags: reuse-aware tagging + collect-by-tag (core + server + web)

Completed: 2026-06-16 · Session: n/a (verb-tags) · Commit: n/a (repo not git-initialized)

What changed: every verb result now carries 1-3 short tags, used as shorthand to collect ideas. (1) Core `verbs.mjs`: a shared `tagDirective` appended in `promptFor` asks the model for a top-level `tags` array and — given the workspace's existing tags via a new `knownTags` arg — to REUSE an existing tag when it fits (mint new only when none does); `parseStructure` cleans/returns `tags`; `structure`/`structureStream` thread `knownTags`. (2) `server.mjs`: passes `knownTags` from the request body into core on both routes. (3) Web `option-c-operator-buffer.html`: `collectTags()` sends existing tags with each request and feeds the picker; result nodes store `data.tags`, rendered as `#tag` chips in the bench row; `t` collects by the focused node's tag (cycles its tags, then clears); `T` opens a tag picker across all workspace tags; `visibleNodes()` honors `tagFilter` as a flat cross-tree view (overrides hoist); active filter shown in the hoist-trail bar. REQUIRES server restart (core/server are loaded once at boot). Live-verified: a `/structure` call with `knownTags:["attention","tooling"]` returned `tags:["attention","tooling"]` (reuse confirmed).

Pre-work — restart + confirm the server (core changes need a fresh process):

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto && pkill -f "node server.mjs"; sleep 1; node server.mjs &
```

```
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3334/
```

Check 1 — tags come back + reuse. Run this twice; confirm the second response reuses a tag from the first (pass the first call's tags as knownTags):

```
curl -s -X POST http://localhost:3334/structure -H 'content-type: application/json' -d '{"verb":"distill","inputs":["Organizing notes displaces the act of thinking."],"note":true,"knownTags":["attention","tooling"]}'
```

Check 2 — chips render. In the browser (http://localhost:3334), focus a node, Space, fire a verb (e.g. `dst`). When the ◇ result lands, confirm `#tag` chips appear in its bench row.

Check 3 — `t` collects by tag. Focus a node that has a tag, press `t`. Confirm the bench filters to every node carrying that tag (across the tree), and the hoist-trail bar shows `#tag · N nodes`. Press `t` again to cycle the node's other tags, then once more to clear.

Check 4 — `T` picker. Press `T`. Confirm a `TAG #` prompt opens listing all workspace tags with counts; type a prefix to narrow, Enter to collect by the match.

Check 5 — clear. With a tag filter active, press Esc. Confirm the full bench returns.

---

## Verb entry: no auto-commit, Tab-to-steer, footnote-ref operands (web front-end)

Completed: 2026-06-16 · Session: n/a (verb-entry-steer) · Commit: n/a (repo not git-initialized)

What changed: `option-c-operator-buffer.html` AUGMENT verb entry. (1) Removed the 120ms auto-commit timer — typing a verb prefix only narrows/highlights; nothing fires on its own. (2) `Enter` explicitly fires the highlighted verb (autoFire verbs run; `cast` still locks for its N). (3) `Tab` completes the highlighted verb name and enters an elaboration phase WITHOUT firing. (4) In that phase, free text is sent to the model as a steering instruction (appended to `execVerb` inputs as `Steering instruction for this <verb>: …`). (5) A `^ref` token in the tail targets the bench node whose footnote marker (computed `shorthand(label)`) matches — an alternative to marking ahead; multiple `^refs` → multiple operands; result nests under the first. Operand is otherwise implicit (marks if any, else focused node) — per-keystroke node re-picking by digit/`@` in this phase is gone. Note: `^ref` resolves against each node's COMPUTED shorthand, so it matches harvested footnotes exactly; hand-authored seed markers (`tdwptf`, `odt`) may not line up.

Pre-work — confirm server up:

```
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3334/
```

Check 1 — no auto-commit. In the BENCH, press Space (→ AUGMENT), type a verb prefix that uniquely matches one verb (e.g. `dst`). Confirm it highlights but does NOT fire on its own; nothing happens until you act.

Check 2 — Enter fires. With a verb highlighted, press Enter. Confirm the verb runs (a pending ◇ node appears).

Check 3 — Tab to steer. Navigate to a node, Space, type a verb (e.g. `fork`), press Tab. Confirm the verb name locks and the op line shows "type to steer · ^ref = footnote". Type an instruction (e.g. `only legal angles`), press Enter. Confirm the verb runs (the steer text is sent to the model — visible in the result's framing).

Check 4 — footnote-ref operand. First harvest a paragraph (DOC pane, Cmd+Enter) so a `[^xxx]` marker exists and a matching bench node is created. Back in BENCH: Space, type `elb`, Tab, then type `^xxx` (the marker letters). Press Enter. Confirm `elaborate` operated on THAT node (not the focused one) — without having marked it first.

Check 5 — operand still implicit otherwise. With no `^ref` typed, confirm a steered verb still operates on the focused node (or @marks if any).

---

## Harvest chunk: Document → Bench (web front-end)

Completed: 2026-06-16 · Session: n/a (harvest-to-bench) · Commit: n/a (repo not git-initialized)

What changed: `option-c-operator-buffer.html` — while editing in the DOCUMENT pane, `Cmd+Enter` (or `Ctrl+Enter`) harvests a prose chunk back to the BENCH. Chunk = current text selection if any, else the paragraph at the cursor (bounded by blank lines). A blue left-edge line marks the paragraph-at-cursor that would be harvested (selection rides its own highlight). The chunk's first sentence becomes the node label, the remainder the body; it lands as a COMMITTED ROOT node. Copy semantics: doc text is left intact and an inline footnote marker is appended to the chunk, matching the doc's existing seed style — a short initialism via `shorthand(label)` (e.g. `[^odt]`), no definition block. (Bench node keeps a full slug id internally; the doc marker is the abbreviation only.) Also escaped `node.label` in `renderBench` for freeform-prose safety. Plan artifacts in `.ai/plan/harvest-to-bench/`.

Pre-work — confirm the server is up (serves this file fresh per request, no restart needed):

```
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3334/
```

Open the page:

```
open http://localhost:3334/
```

Check 1 — paragraph-at-cursor harvest. Right-arrow into DOC, click into a paragraph (no selection). Confirm a blue vertical line runs down the left edge spanning exactly that paragraph.

Check 2 — harvest by paragraph. With the line showing, press Cmd+Enter. Confirm: a new committed (●) root node appears at the bottom of the BENCH whose label is the paragraph's first sentence; the doc paragraph now ends with a short initialism marker like `[^odt]`, matching the seed footnotes. No definition block is added at the doc bottom.

Check 3 — harvest by selection. Select a span across two paragraphs (shift+arrows), press Cmd+Enter. Confirm the selection (not just one paragraph) became the node, and the marker landed at the selection end.

Check 4 — label/body split. Navigate to a harvested node in the BENCH and view detail. Confirm first sentence = label, remainder = body (one-liner ⇒ empty body).

Check 5 — non-destructive. Confirm the original prose still reads intact in the doc (only the footnote marker was added).

---

## Inquiry verbs + dynamic custom verbs (web front-end)

Completed: 2026-06-13 · Session: n/a (inquiry-verbs) · Commit: n/a (repo not git-initialized)

What changed: added six interrogative "inquiry" verbs (clarify/ground/test/trace/stake/follow) to `core/verbs.mjs` as schemas that return questions (results[]) and auto-queue their next move via suggest[]; sequences encoded as `CHAINS` (single source) with next-links derived. Web palette now shows `shorthand · fullname · action`. New vim-style `:` command mode (Space then `:`) in `option-c-operator-buffer.html`: `name,shorthand` defines+saves a verb, bare `name` fires it. Custom verbs persist to a shared registry (`core/custom-verbs.mjs` → `proto/custom-verbs.json`) via new `GET/POST /verbs` routes; web hydrates on load. Verbs now listed in `?` help. Firing is name-only (generic door) — core stores no behavior. NOTE: CLI/TUI can read the registry (`loadCustomVerbs`) but are not yet wired to surface custom verbs.

Pre-work — start the server:

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto
```

```
pkill -f "node server.mjs"; node server.mjs
```

Open http://localhost:3334 (NOT 8787 — unrelated process answers 401 there).

Checklist — inquiry verbs:

- [ ] Focus a node, `Space`, type `clr` — clarify fires; result lands as question nodes (◇), not a claim.
- [ ] AUGMENT "predicted" panel shows the auto-queued next move (clarify → ground/follow).

```
WK_MOCK=1 node -e 'import("./core/verbs.mjs").then(async m=>{const r=await m.structure("clarify",["test thought"]);console.log(JSON.stringify(r,null,2))})'
```

```
node -e 'import("./core/verbs.mjs").then(m=>console.log(JSON.stringify(m.CHAINS)))'
```

Checklist — legibility + help:

- [ ] Each AUGMENT verb row reads `clr · clarify · force a definition`.
- [ ] `?` shows a VERBS column listing every shorthand → name (custom marked `·*`).

Checklist — `:` custom verbs:

- [ ] `Space` then `:` opens a command line; type `branch,brx` + Enter — flashes "saved verb".
- [ ] Reload — the custom verb persists (hydrated from registry).
- [ ] `Space`, `:`, type `branch` + Enter on a focused node — fires it.

```
curl -s -X POST http://localhost:3334/verbs -H 'content-type: application/json' -d '{"name":"branch","shorthand":"brx"}'
```

```
curl -s http://localhost:3334/verbs
```

Reset the registry to clean:

```
node -e 'import("node:fs").then(fs=>fs.writeFileSync("/Users/god/projects/ai-jank/thought-wright/.ai/proto/custom-verbs.json","[]\n"))'
```

---

## Stab A — three-column model rebuild (spatial-canvas)

Completed: 2026-06-08 · Session: 9aed95a3 · Commit: n/a (repo not git-initialized)

What changed: rebuilt `.ai/proto-stabs/stab-A/workshop-A.html` onto DOCUMENT (left) | WORKBENCH (middle, committed ●) | QUEUE (right, ephemeral proposals ◦) with the right→left flow. Columns are now fixed in the viewport (no free 2D pan; only vertical scroll-to-current); A's spatial flavor moved inside the columns (depth-indented outline + animated card landing). ENTER = accept on a focused QUEUE proposal (else facets); `p` stays bound as the accept alias. Origin split: HUMAN add/note → WORKBENCH; MODEL verbs → QUEUE. Demote inverse (A-only) and the `[^ref]` orphan guard preserved. Terminology purged (TREE/BENCH → WORKBENCH/QUEUE). No server.mjs / corpus.mjs changes.

Pre-work (start an isolated server on a throwaway corpus — never touch 8788/8789/8790):

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-A && PORT=8811 WK_CORPUS=$(mktemp -d) node server.mjs
```

Checklist (open http://localhost:8811/ in a browser):

- [ ] Three columns render with headers: DOCUMENT (left), ● WORKBENCH (middle), ◦ QUEUE (right)
- [ ] Press `A`, type a thought, Enter — it lands committed (●) in the WORKBENCH, not the queue (origin split)
- [ ] Press `A` again for a second seed; `m` on each (navigate with ↑/↓); `Space` then `j` — adjudication lands as a proposal (◦) in the QUEUE
- [ ] With the QUEUE proposal focused, press ENTER — it moves to the WORKBENCH (●). Reload the page (same corpus): it is still committed in the WORKBENCH (accept survives reload)
- [ ] `D` mint a doc (DOCUMENT column, left), `←/→` cross columns (DOCUMENT ⇄ WORKBENCH ⇄ QUEUE), `↑/↓` move within a column
- [ ] Focus a WORKBENCH node, `I` inserts a `[^ref]` into the DOCUMENT; `w` writes prose; `S` (caret on chip) strips the marker
- [ ] Demote (A-only): focus a committed WORKBENCH node, `d` returns it to the QUEUE (◦); a node referenced by a `[^ref]` is BLOCKED from demote AND discard
- [ ] Converge loop repeats: `M` clears marks (advertised in footer + `?` HUD), re-seed, re-mark, re-adjudicate with no leftover-mark contamination
- [ ] `?` HUD lists the three columns, the flow, accept/discard/insert, and column motion

Stop the server when done:

```
lsof -ti:8811 | xargs kill 2>/dev/null
```

---

## wk — Workshop stdout CLI on a shared core

Completed: 2026-06-05 · Session: 9aed95a3 · Commit: n/a (repo not git-initialized)

What changed: extracted the one door into `core/verbs.mjs` (sonnet transforms + haiku prediction bridge), added `core/corpus.mjs` (file-per-node corpus) and `bin/wk.mjs` (the CLI), and refactored `server.mjs` to import the shared core. See .ai/plan/wk-cli/.

Pre-work (run once, sets a throwaway corpus):

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto
export WK_CORPUS=/Users/god/projects/ai-jank/thought-wright/.ai/tmp/wk-review
```

Checklist:

- [ ] Help shows the verb surface and the corpus path

```
node bin/wk.mjs help
```

- [ ] Author a root and two opposed framings (auto-minted ids print)

```
node bin/wk.mjs add "How should we price the product?"
```
```
node bin/wk.mjs add --parent how-should "Price LOW to win share fast — speed of adoption is the moat."
```
```
node bin/wk.mjs add --parent how-should "Price HIGH to signal value — a premium price selects for serious users."
```

- [ ] Siblings are unified (both framings list under one parent)

```
node bin/wk.mjs sibs price-low
```

- [ ] Adjudicate names a buried crux (not a summary), lands as a proposal, prints address + digest + offers — NOT the full reasoning

```
node bin/wk.mjs mark price-low && node bin/wk.mjs mark price-high && node bin/wk.mjs adj @
```

- [ ] The proposal awaits disposition (machine offers; nothing committed)

```
node bin/wk.mjs inbox
```

- [ ] Reading content is a separate, deliberate move

```
node bin/wk.mjs show adj
```

- [ ] The human strike commits it; inbox then empties

```
node bin/wk.mjs accept adj && node bin/wk.mjs inbox
```

- [ ] Fork yields distinct framings as proposal siblings (two-parent DAG visible)

```
node bin/wk.mjs fork price-high && node bin/wk.mjs kids price-high
```

- [ ] Prediction bridge offers fitting moves on a node WITHOUT running a verb first (fast model)

```
node bin/wk.mjs moves price-low
```

- [ ] Corpus persists as one owned markdown file per node

```
ls -1 "$WK_CORPUS"
```

- [ ] Web front-end still serves on the shared core (start, then open http://localhost:8787)

```
node server.mjs
```

---

## CLI fix — wk merge verbs were writing empty nodes (consumer drift)

Completed: 2026-06-08 · Session: 9aed95a3-c230-49fa-a4bc-9db88194e1f3 · Commit: n/a (repo not git-initialized)

What changed: `bin/wk.mjs` `runVerb` read the dead `j.result`, but `structure()` returns `{short, sections, results, suggest}`. Every non-fork verb (adj/dst/lens/…) wrote `label: undefined` → `*-undefined-*` nodes with empty bodies. Fix: added a `render(j)` helper (short + sections) for the node body; digest prints from `j.short`. The fork path was already correct (uses `j.results`).

Pre-work (throwaway corpus):

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto && export WK_CORPUS=$(mktemp -d)
```

- [ ] Seed two opposed framings (auto-minted ids print)

```
node bin/wk.mjs add "monorepo: atomic cross-cutting commits, one shared toolchain"
```

- [ ] Adjudicate them — node id is NOT `*-undefined-*`, digest shows a crux, offers list

```
node bin/wk.mjs add "polyrepo: independent deploys, hard ownership boundaries"
```

- [ ] (use the two ids printed above)

```
node bin/wk.mjs adj <id1> <id2>
```

- [ ] `show` proves the body carries the crux + reconciliation (not empty)

```
node bin/wk.mjs ls
```

- [ ] (use the adjudicate-… id from ls)

```
node bin/wk.mjs show <adjudicate-id>
```

- [ ] fork still yields 3 framings (no regression)

```
node bin/wk.mjs fork <id1>
```

---

## Workshop interface build — items 0–4 (corpus + CLI)

Completed: 2026-06-10 · Session: (current) · Commit: n/a

What changed: `core/corpus.mjs` and `bin/wk.mjs` rewired onto the gelled design from `workshop-interface-design.md`. New: spaces (`wk space new|N|ls`, `--space N`), focus-aware `wk note`, `wk hoist`/`up` subtree view, ephemeral bench layer (`wk bench`, `wk inbox <id>`, `wk promote`, evaporate on `wk rm`), document/projection (`wk doc new|ls|<id>`, `wk insert`, `wk edit`, `wk write` with `$EDITOR` shell-out), marker re-parse (`[>N]` → cross-space ephemeral + flip to `[<N]`), `cast` and `synthesize` verb schemas, cross-space `resolveAny` for marks. Plan: `.ai/plan/workshop-interface/tasks.md` (items 0–4 checked off).

Pre-work:

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto
export WK_CORPUS=$(mktemp -d)
```

- [ ] Help shows new commands (space, note, hoist, bench, doc, insert, edit, write)

```
WK_MOCK=1 node bin/wk.mjs help
```

- [ ] `note` creates root, then subnode at focus

```
WK_MOCK=1 node bin/wk.mjs note "seed thought"
WK_MOCK=1 node bin/wk.mjs note "child thought"
WK_MOCK=1 node bin/wk.mjs ls
```

- [ ] Spaces partition (seed in space 1 absent from space 2)

```
WK_MOCK=1 node bin/wk.mjs space new
WK_MOCK=1 node bin/wk.mjs ls
WK_MOCK=1 node bin/wk.mjs space 1
WK_MOCK=1 node bin/wk.mjs ls
```

- [ ] Fork → bench (not disk); promote → committed; discard → evaporates

```
ID=$(WK_MOCK=1 node bin/wk.mjs ls 2>/dev/null | head -1 | awk '{print $2}')
WK_MOCK=1 node bin/wk.mjs fork $ID
WK_MOCK=1 node bin/wk.mjs bench
EPH=$(WK_MOCK=1 node bin/wk.mjs bench 2>/dev/null | head -1 | awk '{print $2}')
WK_MOCK=1 node bin/wk.mjs promote $EPH
WK_MOCK=1 node bin/wk.mjs ls
```

- [ ] Document: new, insert, edit with X-append, marker re-parse

```
WK_MOCK=1 node bin/wk.mjs doc new "My essay"
WK_MOCK=1 node bin/wk.mjs insert $ID
EDITOR='sh -c "echo X >> $1" --' WK_MOCK=1 node bin/wk.mjs edit $ID
WK_MOCK=1 node bin/wk.mjs show $ID
```

- [ ] Cross-space synthesize

```
WK_MOCK=1 node bin/wk.mjs mark $ID
WK_MOCK=1 node bin/wk.mjs space new
WK_MOCK=1 node bin/wk.mjs note "space 2 concept"
ID2=$(WK_MOCK=1 node bin/wk.mjs ls 2>/dev/null | awk '{print $2}')
WK_MOCK=1 node bin/wk.mjs mark $ID2
WK_MOCK=1 node bin/wk.mjs syn @
WK_MOCK=1 node bin/wk.mjs bench
```

---

## Three-stab web bake-off — build, user-monkey, fixes

Completed: 2026-06-08 · Session: 9aed95a3-c230-49fa-a4bc-9db88194e1f3 · Commit: n/a

What this is: three divergent web interpretations of the gelled design over a shared substrate (A spatial-canvas, B modal-buffer, C projection-cockpit), cold user-monkeyed via headless Chrome, then mechanically fixed + two user-decided design changes (demote inverse on A; hybrid space-membership persistence on all 3). All three are runnable and `usableNow`. This is a bake-off, not a down-select — no winner picked.

Docs: synthesis `.ai/explore/workshop-3-stabs-synthesis.md`; usability `.ai/tests/user-monkey-stabs-summary.md`; fix logs `.ai/tests/user-monkey-fixes-applied.md` and `.ai/tests/workshop-design-fixes-applied.md`.

- [ ] Drive stab A (run, then open http://localhost:8788/)

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-A && PORT=8788 WK_CORPUS=/tmp/wkA-drive node server.mjs
```

- [ ] Drive stab B (run, then open http://localhost:8789/)

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-B && PORT=8789 WK_CORPUS=/tmp/wkB-drive node server.mjs
```

- [ ] Drive stab C (run, then open http://localhost:8790/)

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-C && PORT=8790 WK_CORPUS=/tmp/wkC-drive node server.mjs
```

Open watch-points (non-blocking, no inviolate breach): A — marks hijack focus / no keyboard clear-all; A — same-day workspace ordering non-deterministic; C — arrow/`?` hint only in the boot flash, not persistent chrome.

---

## src/ elevation + cancel/sweep-mark/lineage/define-verb batch (core + server + web)

Completed: 2026-06-21 · Session: 4900fce8-0308-4e29-b23e-02017257df25 · (no commit — not a git repo)

What changed:
- **Codebase elevated to `src/`.** The runnable prototype moved from `.ai/proto` + `.ai/brainstorm/option-c-operator-buffer.html` into a flat `src/` tree (`src/core`, `src/bin`, `src/server.mjs`, `src/web/option-c-operator-buffer.html`); originals trashed.
- **`x` cancels an in-flight job.** On a pending (pulsing ◇) verb node, pressing `x` aborts the in-flight model request (AbortController), evaporates the node, flashes "x: cancelled …", and lands NO error node.
- **Ctrl+↑/↓ (or Ctrl+J/K) sweep-mark.** Holding Ctrl while pressing ↑/↓ (or J/K) navigates AND marks both the origin and destination node, building a contiguous run of marks; the mark-set counter climbs. Shift+↑/↓ still reorders siblings (unchanged).
- **Yellow lineage dot.** A node produced from 2+ marked operands stores its operand ids in a `from` field. When you focus such a node, its immediate predecessor nodes show a gold ● dot (`.bn-pred`). Single-operand results intentionally show no dot.
- **Define-verb reachability fix.** `:` now opens the verb command line directly from HUMAN mode (previously it only worked inside AUGMENT, which was hard-blocked on an empty board). Server-side save errors are now surfaced ("save failed: <reason>") instead of a blank message, and comma-less input hints the define syntax. Backend persistence (POST /verbs → custom-verbs.json → re-hydrate on boot) was already healthy.

App file: `src/web/option-c-operator-buffer.html` (served per-request — no restart needed for HTML edits). Server default port 3334.

GOTCHA: open http://localhost:3334 — NOT http://127.0.0.1:3334. An unrelated proto-buddy plugin squats on IPv4 127.0.0.1:3334; our server binds IPv6/localhost.

### Feature 1 — src/ elevation

What changed: prototype moved into a flat `src/` tree; originals trashed.

Pre-work — boot the server from src/:

```
cd /Users/god/projects/ai-jank/thought-wright/src && /opt/homebrew/bin/node server.mjs
```

- [ ] Server boots from `src/` and serves the page (200, ~82000 bytes):

```
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3334/
```

```
curl -s http://localhost:3334/ | wc -c
```

- [ ] CLI imports resolve from src/:

```
cd /Users/god/projects/ai-jank/thought-wright/src && /opt/homebrew/bin/node bin/wk.mjs help
```

### Feature 2 — `x` cancels an in-flight job

What changed: `x` on a pulsing ◇ verb node aborts the model request, evaporates the node, flashes "x: cancelled …", lands no error node.

- [ ] Start the server (open http://localhost:3334 NOT 127.0.0.1):

```
cd /Users/god/projects/ai-jank/thought-wright/src && /opt/homebrew/bin/node server.mjs
```

- [ ] In the browser: Space (enter AUGMENT), fire a slow verb (e.g. `fork`), then press `x` on the pulsing ◇ node while it is still running. Confirm: the node disappears cleanly, "x: cancelled …" flashes, and NO error node lands.

### Feature 3 — Ctrl+↑/↓ (or Ctrl+J/K) sweep-mark

What changed: Ctrl+↑/↓ (or Ctrl+J/K) navigates AND marks both origin and destination, building a contiguous run; mark-set counter climbs. Shift+↑/↓ still reorders siblings.

NOTE: on macOS Ctrl+arrows may be intercepted by Mission Control / App Exposé — if so, use Ctrl+J/K.

- [ ] Start the server (open http://localhost:3334 NOT 127.0.0.1):

```
cd /Users/god/projects/ai-jank/thought-wright/src && /opt/homebrew/bin/node server.mjs
```

- [ ] In the browser: with several nodes on the bench, hold Ctrl and press ↓ a few times (or Ctrl+J if arrows are intercepted). Confirm each step both moves focus AND marks the node it leaves and the node it lands on, building a contiguous run; the mark-set counter climbs with each step.
- [ ] Confirm Shift+↑/↓ still reorders siblings (unchanged behavior).

### Feature 4 — Yellow lineage dot

What changed: a result from 2+ marked operands stores operand ids in `from`; focusing it shows a gold ● dot (`.bn-pred`) on its immediate predecessors. Single-operand results show no dot.

- [ ] Start the server (open http://localhost:3334 NOT 127.0.0.1):

```
cd /Users/god/projects/ai-jank/thought-wright/src && /opt/homebrew/bin/node server.mjs
```

- [ ] In the browser: mark 2+ nodes (`m`, or Ctrl-sweep), fire a multi-operand verb (`adjudicate` / `synthesize`), then focus the result. Confirm the source operand nodes show the gold ● dot.
- [ ] Fire a single-operand verb and focus its result. Confirm NO gold dot appears (intentional).

### Feature 5 — Define-verb reachability fix

What changed: `:` opens the verb command line directly from HUMAN mode (no longer AUGMENT-gated); save errors surface as "save failed: <reason>"; comma-less input hints the define syntax. Backend persistence was already healthy.

- [ ] Start the server (open http://localhost:3334 NOT 127.0.0.1):

```
cd /Users/god/projects/ai-jank/thought-wright/src && /opt/homebrew/bin/node server.mjs
```

- [ ] In the browser on an empty board (HUMAN mode): press `:`, type `branch, br, split into branches`, Enter. Confirm the verb saves (no blank error).
- [ ] Reload the page and confirm the custom verb persists.
- [ ] Curl check — POST a custom verb directly:

```
curl -s -X POST http://localhost:3334/verbs -H 'content-type: application/json' -d '{"name":"branch","shorthand":"br","action":"split into branches"}'
```

- [ ] Confirm it reads back from the registry (expect the `branch`/`br` entry):

```
curl -s http://localhost:3334/verbs
```

- [ ] Reset the registry to clean afterward:

```
/opt/homebrew/bin/node -e 'import("node:fs").then(fs=>fs.writeFileSync("/Users/god/projects/ai-jank/thought-wright/src/custom-verbs.json","[]\n"))'
```

---

# Writing-synthesis prose poke (compile + stitch)
date: 2026-06-22 · commit: n/a (no git) · session: writing-synthesis-prose-poke-0622

Cheapest cut from the writing-synthesis explore-latent cycle: `compile` (pure projection) + `stitch` (transitions-only offers). Resolves the inviolate-#3 gate.

## Pre-work
```
cd /Users/god/projects/ai-jank/thought-wright/src
export WK_CORPUS=/Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-A/corpus
NODE=/opt/homebrew/bin/node    # nvm shim recurses; use the real binary
```

## Checklist

- [ ] compile renders a subtree to clean markdown (question heading → three framing paragraphs)
```
$NODE bin/wk.mjs compile what-is-the-right-fjf9 --all
```

- [ ] compile is provably pure — every prose line is verbatim from a node body, no model bytes
```
$NODE --input-type=module -e 'import * as C from "/Users/god/projects/ai-jank/thought-wright/src/core/corpus.mjs"; const {markdown}=C.compileSubtree("what-is-the-right-fjf9",{all:true}); const bodies=C.allNodes().map(n=>(n.label||"").trim()); const lines=markdown.split("\n").filter(l=>l.trim()&&!l.startsWith("#")); console.log(lines.every(l=>bodies.some(b=>b.includes(l.trim())))?"PURE":"IMPURE");'
```

- [ ] stitch produces N-1 transition offers that land on the bench (◇), never in the prose
```
$NODE bin/wk.mjs stitch fork-bottoms-up-viral-y6lx fork-infrastructure-capture-the-4z00 fork-contributor-compounding-the-zl75
$NODE bin/wk.mjs bench
```

- [ ] grep-purity: no transition byte appears in the compiled doc (substitute your own transition fingerprint)
```
$NODE bin/wk.mjs compile what-is-the-right-fjf9 --all | grep -c "land-grab"   # expect 0
```

- [ ] arity guard: stitch refuses a single node
```
$NODE bin/wk.mjs stitch fork-bottoms-up-viral-y6lx    # expect: "stitch needs 2+ nodes"
```

- [ ] cleanup test ephemerals from the fixture bench when done
```
for id in $($NODE bin/wk.mjs bench | awk '{print $2}'); do $NODE bin/wk.mjs rm "$id"; done
```

## Files touched
- src/core/corpus.mjs — `compileSubtree()`
- src/core/verbs.mjs — `stitch` VERBS row + schema + mock
- src/bin/wk.mjs — `compile` case, `stitch` in results-lander, help lines

## stitch wired into web HUD (2026-06-22 · session: writing-synthesis-prose-poke-0622)

- [ ] reload http://localhost:3334 (HTML is served fresh; no restart needed)
- [ ] create/have 2+ nodes; press `m` on each to mark them (mark order doesn't matter — stitch sorts by reading order)
- [ ] press `Space` to cross into AUGMENT; `stitch` appears under **Combine** (only when 2+ marked)
- [ ] fire it — N-1 transition nodes land as ephemeral offers (status:ephemeral), disposed of like any verb output
- [ ] verify server path directly:
```
curl -s -X POST http://localhost:3334/structure -H 'content-type: application/json' \
  -d '{"verb":"stitch","inputs":["frag one","frag two","frag three"]}' | /opt/homebrew/bin/node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).results))'
```
- Files: web/option-c-operator-buffer.html (VERB_DESC + VERB_SECTIONS + stitch-order sort in execVerb)

## Settings under ? — swap doc/outline sides (2026-06-22 · session: writing-synthesis-prose-poke-0622)

- [ ] reload http://localhost:3334
- [ ] press `?` — overlay shows a new **SETTINGS** section: `w  swap doc / outline sides`
- [ ] with `?` open, press `w` — panes swap (outline ↔ doc); flash confirms; divider moves with them
- [ ] press `w` again — restores; press `?` to close
- [ ] reload the page — swapped state persists (localStorage `wk_panes_swapped`)
- [ ] `w` does nothing when `?` is closed or while in AUGMENT (gated `helpOpen && !augMode`)
- Files: web/option-c-operator-buffer.html (CSS `.split.swapped`, SETTINGS help row, `panesSwapped` state, `applyPanesSwap()`, keydown `w` branch, init restore)
- Note: verified via syntax-parse + served-HTML grep; the live keypress path was not driven headlessly.

## boost: headless-verify-build-loop — 2026-07-05

**Pattern:** Build browser HITL interfaces as one payload-agnostic engine + thin per-interface HTML templates; verify each headless (sentinel/gesture/`node --check`) before serving live.
**Mechanism:** the generic serve→inject→block→return engine isolates each new interface to ~150 lines (zero engine risk); headless-verify catches injection/gesture/syntax bugs before the human looks (serving live is for feel, not correctness).
**Evidence:** shipped 8 board patterns on one unchanged engine this session; the headless step caught a first-match sentinel-injection bug on board #1.
**Auto-created:** playbook rule at [playbook/meta/workflow.md](file:///Users/god/projects/canopy/playbook/meta/workflow.md) (rule-shaped — the rule is the reinforcement; no new skill minted).
**Session:** 30a9a706-526c-46d5-95d1-76736a1b546b

Checklist:
- [ ] Confirm the pattern deserves persistence (drop `[unconfirmed]` on 2nd use, or delete).
- [ ] Spot-check the playbook rule wording.
