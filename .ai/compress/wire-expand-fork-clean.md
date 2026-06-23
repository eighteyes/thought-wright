# Compressed Context
date: 2026-06-05
session: e7b1c496-be4a-4caa-829c-a86dad04f361

## Original Task
Wire `expand` and `fork` through the model, clean dead code, stay mindful of the shape.

## Files Changed
- `.ai/proto/server.mjs:27-61` — fork special-cased in `structPrompt` (diverge-to-N instruction + `results[]` JSON schema); `parseResult` now extracts `results[]` array
- `.ai/proto/workshop-00.html` — removed `sugFocus`, `fireSuggestion()`, mock `expand()`, mock `fork()`, `flashText`; added `doFork(n)` async function; wired `e` → `augment('drill-down',...)`, `f` → `doFork(current)`
- `CLAUDE.md` — created at project root (architecture, one-door contract, inviolates summary, shape doc index)

## Current State
All verbs are now model-wired. `e` in AUGMENT fires `drill-down` (unary, child node deeper). `f` in AUGMENT calls `doFork`: one `/structure` call returns `results[]` (2-3 framings), pending placeholder is deleted, N sibling proposal nodes are created in `n.group` — Tab cycles them, `y` accepts. Both endpoints curl-validated. Server running at http://localhost:8787.

## Open Threads
- **Lens outputs as node-annotations** — user observation: lens/fork framings feel like they belong TO the node (sub-nodes, artifacts inside the parent card), not as peer nodes on the canvas. Not a layout tweak — possibly a new node kind (`annotation`) rendered inside the parent card, or a named limit of the flat canvas. Needs a parts-list entry and a shape probe before building.
- **Persist unbuilt** — refresh wipes state (inviolate #4 violated). Deferred since session 1.
- **branch/sibling** — earned by `doFork` build but not yet promoted from seed packet to Planted in `workshop-seeds.md`. Promote after first real browser use confirms it.
- `braid`/`contrast` schemas lightly tested (run generic prompt path).
- Dead code remnant: `probe.mjs` (one-off auth probe, can delete).

## Key Decisions
- `fork` returns `results[]` (array) from server; `result` holds a one-sentence summary of what diverges. Browser `doFork` checks `j.results.length >= 2` before using array; falls back to `[j.result]` if model returns malformed output.
- Fork siblings land in `n.group` (same group as source), not a new group — Tab cycles source + all framings together. This is shape-correct: framings are alternatives to the source thought, held open at the same level.
- `augment()` is unchanged — still handles all unary/n-ary ops. Fork needed its own function only because it creates N nodes instead of one.
- User preference: **1 paragraph max** per response in this project.
- User observation logged: lens outputs feel like annotations belonging to the node, not canvas peers. "They belong TO the node, not outside of it."
