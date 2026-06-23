<!--
name: tasks.md
description: Checklist of automatable build workflows for the Workshop interface design (from workshop-interface-design.md).
responsibilities:
  - Break the gelled design into small, dependency-ordered, individually verifiable workflows
  - Each item names what changes and how to check it from the CLI
-->

# Tasks — Workshop interface build

Source spec: `.ai/explore/workshop-interface-design.md` (Build status table). Each item is one workflow: build → verify → check off. Ordered by dependency.

## 0 — Repair (blocks everything)

- [x] **Reconcile the `{short, sections}` drift.** Both consumers already on new shape — verified stale.

## 1 — Graph primitives (hand-engine)

- [x] **`note` makes a child at focus.** `wk note <text>` reads `.wk/focus.json`; no focus → root, focused on node → subnode; sets focus to new node.
- [x] **Workspaces.** `wk space new|N|ls`; `--space N` flag; space 1 = root dir, space N = `root/sN/`; bench is per-space.
  - Verified: nodes in space 1 absent from space 2 `ls`.
- [x] **`hoist` as a view op.** `wk hoist <id>` pushes to `.wk/hoist.json`; `wk ls` filters to subtree; `wk up` pops.
  - Verified: ls shows only subtree after hoist; full view after up.

## 2 — Ephemeral layer

- [x] **Per-node queue with `status: ephemeral`.** Verb outputs land in `.wk/bench-N.json`; no `.md` files minted for them.
  - Verified: fork → 3 bench items; corpus .md count unchanged.
- [x] **Bench = workspace view.** `wk bench` = all ephemerals in space; `wk inbox <id>` = node's queue. Same data, two zooms.
  - Verified: fork target's inbox shows 3 items; bench shows same 3.
- [x] **Verbs apply to ephemeral nodes.** `resolveAny` checks bench before throwing; `adj <eph1> <eph2>` yields new ephemeral, originals untouched.
- [x] **`promote` / `discard`.** Promote → committed subnode file (edges preserved); discard ephemeral → evaporates, no trash entry; `rm` on corpus node → `.wk/trash`.

## 3 — Projection + $EDITOR

- [x] **Document = big note.** `wk doc new [title]` creates `kind: document` node; active-doc tracked in `.wk/active-doc-N.json`.
  - Verified: ls shows `document` kind; file exists with `# title` body.
- [x] **`insert` projects node into document.** Appends `[^id]` to active doc body.
  - Verified: document file contains the `[^id]` guidepost.
- [x] **`edit` / `write` shell out to $EDITOR.** Runs via `sh -c "$EDITOR $1"` so complex EDITOR values expand.
  - Verified: `EDITOR='sh -c "echo X >> $1" --' wk edit abc` → X appears in body.
- [x] **Marker re-parse on save.** `[>N]` → ephemeral in space N + flips to `[<N]` in file.
  - Verified: `[>2]` marker produced bench item in space 2; file shows `[<2]`.

## 4 — Verb library (schema-only, no new code paths)

- [x] **`cast` schema (N→N divergent angles).** `cast` in VERBS; `results[]` path like fork; mock returns 3 angles.
  - Verified: `wk cast @` with 1 mark → 3 angle ephemerals on bench.
- [x] **Cross-space `synthesize`.** `syn` in VERBS; `resolveAny` searches all spaces; marks persist across space switch.
  - Verified: mark space-1 node, switch to space 2, mark space-2 node, `syn @` → synthesis ephemeral on space-2 bench.

## 5 — Carry-over from wk-cli tasks

- [ ] `wk show --group` side-by-side sibling view.
- [ ] `predict(node)` sweep precompute into `.wk/` (async, metadata-only).
- [ ] Port the web prototype onto the core mnemonic table (gap-report fixes in `.ai/tests/user-monkey-workshop.md`).

## Deferred (north-star, do not start until 0–4 hold)

- [ ] Two-pane operator-grammar TUI (document left, bench right) suspending to $EDITOR.

## Spec gaps to settle before their workflow starts (from doc's Open questions)

- `synthesize` → bench only, or straight into a document? (blocks item 4b polish, not its core)
- `insert` child-vs-sibling expression when slots are flattened numbers (blocks 3b polish)
- `[>N]` granularity: line vs block-to-blank-line (blocks 3d)
- Multiple documents per space: active-document switching (blocks TUI, not CLI)
