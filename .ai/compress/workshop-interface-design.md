# Compressed Context
date: 2026-06-06
session: 9aed95a3

## Original Task
"i want to riff on the .ai/intent-shape a bit and how we might implement it better. the current site is close, but /user-monkey should take some shots at it" — with the goal of building a high-skill-ceiling AI interface. Evolved into: (1) user-monkey the web prototype, (2) build a `wk` stdout CLI on a shared core, (3) a long design riff that gelled the interface model for The Workshop as a structured-thinking instrument upstream of writing.

## Files Changed
- `.ai/proto/core/verbs.mjs` — the one door. `VERBS` (mnemonic/key/arity/proven), `structure(verb,inputs)` on sonnet, `predict(text)` on haiku. **USER EDITED**: output shape is now `{short, sections, results, suggest}` (per-verb prompts for fork/adjudicate/lens/decompose/meta4 + generic fallback). No longer `{result,...}`.
- `.ai/proto/core/corpus.mjs` — file-per-node corpus: frontmatter edges, auto-mint, kids/parentsOf/siblings/near, writeProposal/strike/discard, marks, `.wk/` sidecar.
- `.ai/proto/bin/wk.mjs` — CLI front-end (verbs adj/dst/fork + tail, nav, dispose, add, mark/@, moves). NOTE: still reads `j.result` — drifted from verbs.mjs's new `{short,sections}` shape.
- `.ai/proto/server.mjs` — refactored to import `structure`+`VERBS` from core; `PORT=process.env.PORT||8787`.
- `.ai/explore/workshop-interface-design.md` — **THE living design doc** (rewritten/edited many times; read this first to continue).
- `.ai/explore/workshop-cli-approaches.md` — 5-approach CLI synthesis (wk scored 5).
- `.ai/explore/verb-basis-audit.md` — 9-agent audit: the {cardinality,lateral,vertical}×{generate,reorganize} basis is a partial truth, not orthogonal.
- `.ai/tests/user-monkey-workshop.md` — web prototype gap report (i/a edit destroys text; M-adjudicate dead key; no persistence; palette caps skill ceiling).
- `.ai/intent-shape/workshop-seeds.md` — riff additions (cast schema, compose-context refinement, hold + disposition-as-harvest packet candidates, axes-audit note).
- `.ai/plan/wk-cli/{plan,context,tasks}.md`, `HUMAN_REVIEW.md`, `CLAUDE.md` (architecture section), memory `project_wk-cli-direction.md`.

## Current State
`wk` CLI is built and verified live (adjudicate n-ary, fork results[], distill, accept/inbox/show, predict, file persistence). Web refactored onto the shared core and verified (GET / 200, POST /structure fork returns results[]). The interface design has gelled into a refined model in workshop-interface-design.md — **design only, NOT built** (TUI, hoist, queue/ephemeral, projection, documents, workspaces, markers are all spec, no implementation).

## Open Threads
- **Active drift**: user changed `core/verbs.mjs` `structure()` to return `{short, sections, results, suggest}`; `bin/wk.mjs` (runVerb digest) and the web HTML still consume `j.result`. Reconcile the consumers to the new shape before running wk again.
- Build the designed interface: ephemeral layer (per-node queue, verbs apply, promote|discard), projection (document=big note), workspaces+hoist, the marker protocol, the operator-grammar TUI (north-star).
- Design-doc open questions (bottom of the doc): synthesize→bench vs straight-to-doc; cross-space mark visibility; insert child-vs-sibling granularity; `[>N]` line-vs-block; switching active document per workspace.

## Key Decisions
- **Core principle**: AI informs; the human writes. Model is a thinking instrument, never a ghostwriter — no AI words survive into the artifact.
- **Three kinds** (landmarks), rule = *actions uniform, kinds distinct*: workspace (clean slate, `Ctrl-1..9`) · node (unit of thought; `note` makes a child — seed in a workspace, subnode on a node) · document (a big note projecting a linear path through nodes via `[^id]` refs + prose).
- **Ephemeral layer**: queue = ephemeral nodes (full verb grammar applies); bench & queue are two views of it; dispositions = promote (→committed subnode) | discard (evaporate, no file). `merge` (select node+subnode → new node) is the converge verb, NOT a queue disposition.
- **$EDITOR owns prose** (build the new, shell the solved): node bodies + the document open in $EDITOR; one-file source of truth; two-way for structure+markers, one-way for prose. TUI suspends to $EDITOR (lazygit-style).
- **Marker protocol** (footnote-style): `[^id]` guidepost (AI→buffer, strip when metabolized) · `[>N]` send to space N · `[<N]` backlink. Bracketed = Workshop token, unmarked = your prose; finished piece has zero markers.
- **Verb grammar**: verb = operand (× target) → engine (model | hands | $EDITOR). Two model tiers: sonnet transforms, haiku prediction.
- **Graveyard (do not re-litigate)**: everything-is-fractal, node-as-workspace, detached-document, ai-fills-the-flesh — all rejected.
- **Direction**: wk stdout CLI on a shared `core/`; TUI is the deferred north-star (operator-grammar buffer, not the spatial-plane TUI which scored lower). Harvest rule: ship proven verbs (adjudicate/distill/fork), earn the tail by use.
