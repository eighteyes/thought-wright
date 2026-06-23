<!--
name: path.md
description: Scout path D (BRICOLEUR / leverage axis) — route to writing-usefulness assembled almost entirely from what already exists.
responsibilities:
  - Chart ONE whole candidate path from current build to "produces shareable written prose"
  - Bias every milestone to KEEP/REUSE existing repo code, libraries, and proven prior-art workflows
  - Name per milestone: assumption validated, cheapest poke (ideally "already proven by X, just wire it"), forks, reuse verdict
  - Flag which inviolate each milestone leans on / most risks
-->

# Path D — The Bricoleur's Route to Prose

> Archetype: BRICOLEUR. Axis: leverage. Stance: **don't build, reuse.** The corpus is already markdown. The verb door is already built and proven. The traversal helpers already exist. Prose is not a new system — it is a *read* of the substrate that already sits on disk. The whole path is wiring, one new schema, and one borrowed tradition.

## The one-sentence thesis of this path

The Workshop already stores thought as ordered markdown node-files with parent/child/sibling edges. **A document is just a depth-first walk of those files in sibling-order, with the bodies concatenated.** That is `cat` with a tree-walk — and `subtreeIds`, `kids`, `siblings` are *already in `core/corpus.mjs`*. Writing-usefulness is therefore reachable without inventing an editor, an export format, or a new substrate. We assemble it from the pile that already exists.

## The leverage inventory (what already exists, surveyed)

Existing thing   Where   What it buys the prose target
Markdown node files (`<slug>.md`, frontmatter edges + body)   `core/corpus.mjs`   The corpus is ALREADY prose-in-files. No new format. Owns inviolate #4 for free.
`subtreeIds`, `kids`, `siblings`, `siblingOrder`   `core/corpus.mjs:121-132`   A document = DFS over these. The ordering primitive prose needs is already computed.
`structure(verb, inputs, note)` — the one door   `core/verbs.mjs`   Every prose transform (stitch, smooth, distill-to-lede) is a NEW SCHEMA, not new code. Inviolate #5 via composition.
`distill` / `synthesize` / `adjudicate` (proven + present)   `VERBS` array   The "collapse N nodes into one passage" gesture already runs on the model. Prose synthesis reuses the proven door.
`writeProposal` / `strike` / `discard`   `core/corpus.mjs:146-165`   Generated prose lands as a PROPOSAL node, never auto-committed. Inviolate #1 satisfied for free — the draft is an offer.
3 front-ends over one core   `bin/wk.mjs`, `server.mjs`, `web/*.html`   A prose verb added to the core is instantly available in CLI + WWW. No per-surface work.
Spatial outline w/ depth = abstraction, time = derivation   `web/option-c-operator-buffer.html`   Outline order ALREADY encodes document order. The shape you navigate IS the manuscript skeleton. No drop to a linear editor (inviolate #3).

**Prior-art workflows borrowed wholesale (no code, just the recipe):**

- **Outliner → prose (the oldest tradition).** Word/OmniOutliner/Workflowy "promote outline to document": a tree, walked in order, each node a heading or paragraph. The Workshop's outline is already this tree.
- **Scrivener "Compile."** The canonical prove-by-existence: a binder of fragments → one manuscript by ordered concatenation + per-level formatting rules. We are reimplementing Compile over a markdown tree. ● This is the strongest single piece of leverage: a 15-year-shipped, beloved, *exactly-this* workflow.
- **Zettelkasten → manuscript ("folgezettel → draft").** Academic practice: atomic notes in a sequence become a paper by following the link-train and smoothing transitions. The corpus is already atomic notes with edges.
- **Literate programming (`tangle`).** Knuth: one source of fragments, two reads — a human document and a machine artifact. Our "read for prose" is `tangle` pointed at thought instead of code.
- **Pandoc.** The boring-and-correct last mile: markdown → docx/pdf/html is a solved, single-binary problem. We never write an exporter; we emit markdown and hand it to pandoc.

---

## Milestone 0 — Seed the corpus with real fragments (no build)

**Assumption validated:** the substrate can hold a real piece of writing's worth of messy fragments *as it arrives* (inviolate #2), without a tidy step.

**Cheapest poke:** drop ~15-30 real markdown fragments (an actual essay-in-pieces the user already has — brain/ is full of them) into `corpus/` via the existing auto-mint. `corpus/` is currently EMPTY (0 nodes) — there is no real-writing test bed yet. This is the prerequisite the whole path stands on.

**Fork that matters:** import shape. (a) Flat dump (all orphans, let the user fork/parent in-app) vs (b) pre-parented (mirror the source doc's heading tree into edges). ● Choose **(a) flat dump** — it honors the pile-on-the-floor and tests inviolate #2 honestly. (b) smuggles in the gardening the vision forbids.

**Reuse verdict:** KEEP `corpus.mjs` auto-mint untouched. KEEP brain/ fragments as the corpus. No new code.

**Inviolate leaned on / at risk:** leans hard on #2 (works in whatever state). Low risk — auto-mint already proven.

---

## Milestone 1 — "Read the tree as prose" (the Compile primitive)

**Assumption validated:** an ordered tree-walk of node bodies already reads as a coherent document skeleton — i.e., the spatial outline IS the manuscript order. This is the assumption the whole target rests on; validate it first, cheapest.

**Cheapest poke — already proven by Scrivener Compile + outliner-promote, just wire it:** a ~30-line pure function in `core/corpus.mjs` — `compile(rootId) → markdown` — DFS over `subtreeIds`/`kids` in `siblingOrder`, emit each node's body, depth → heading level (or block depth). **No model. No new dependency. No new file format.** It is `cat` with the tree-walk that already exists. Expose as `wk compile <id>` (one new argv branch in `bin/wk.mjs`) and pipe to a file.

**The proof is reading it.** If the walked-and-concatenated corpus already reads as a recognizable draft, the substrate-is-the-manuscript thesis holds and the rest of the path is smoothing. If it reads as disconnected rubble, that is the real finding — and it surfaces here for ~30 lines, not after building a prose UI.

**Forks:**
- `D`epth mapping: depth → markdown heading level vs depth → indentation/nesting. Cheap to try both; reversible.
- `O`rder source: sibling-order alone vs sibling-order + a `time` axis tiebreak (both fields already on nodes).
- `S`election scope: whole subtree vs a marked `selection` set (the planted Seed) → compile only marked nodes. ● Reuse `selection` — it already exists (`m` builds the set) and lets the user compose a document from anywhere in the graph without reparenting. This is the compose-context Seed earning a real use.

**Reuse verdict:** KEEP everything; ADD one pure function + one CLI branch. CHANGE nothing. DELETE nothing.

**Inviolate leaned on / at risk:** leans on #3 (operation has the shape of the substrate — compile is a *read* of the graph, the verb lives in the graph, no drop to a linear editor). Lowest-risk milestone in the path — it is the one most purely assembled from what exists.

---

## Milestone 2 — Smoothing as a schema (transitions, not rewriting)

**Assumption validated:** the model can turn ordered fragments into flowing prose *without becoming a ghostwriter that thinks for the user* — i.e., a prose transform fits inside the offer-only door without violating #1 or #5.

**Cheapest poke — already proven by the one-door pattern, just add a schema:** add a `stitch` (or `weave`) entry to the `VERBS` array — `arity: "any"`, the schema instructs: *insert transitions and smooth seams between these adjacent bodies; preserve every commitment; add no new claims.* It runs through the **existing** `structure()` door on sonnet. Output lands via the **existing** `writeProposal` as a proposal node — the smoothed draft is an OFFER the human strikes or discards. Zero new code paths; one row of data.

This is the literate-programming `weave` move and the zettelkasten "smooth the folgezettel transitions" move, expressed as one schema row.

**Forks — the one that matters most in the whole path:**
- `T`ransitions-only vs `R`ewrite. ● Choose **transitions-only** (smooth the seams, never touch the bodies). Rewrite is the anti-shape trap: a model that rewrites the user's sentences caps the ceiling (inviolate #5 — "think well for me" button) and quietly crosses into thinking *for* the user. **This is the fork where the prose target most endangers the constitution.** Stitch must add connective tissue and leave the thought the user's own.
- `W`hole-draft stitch vs `P`er-seam stitch (stitch only between two adjacent marked nodes, repeatedly). Per-seam keeps each strike small and the human disposing at every joint — more faithful to #1, more in-the-graph. Whole-draft is faster but one big take-it-or-leave-it offer.

**Reuse verdict:** ADD one schema row to `verbs.mjs`. REUSE `structure`, `writeProposal`, `strike`. The prose generator is *data*, not a subsystem.

**Inviolate leaned on / MOST AT RISK:** #1 (offer not act) and #5 (uncapped ceiling). The danger: prose-generation is the natural slope toward "draft it for me," which is the anti-shape ("don't go wide… a loom to thread a button") AND the automation line. Mitigation is baked into the fork choice: transitions-only + proposal-only + per-seam disposition keeps the thought the user's.

---

## Milestone 3 — Edit prose in the graph, not a scroll

**Assumption validated:** the user can revise the compiled draft *without dropping out of the navigable shape into a linear editor* (inviolate #3 — the precise seam the vision exists to close).

**Cheapest poke — reuse the editor that already exists:** the outline already supports HUMAN edit (`a`/`i`/`x` — add/edit/delete a node body) and reorder via sibling-order. **Revising the draft IS editing the nodes and reordering siblings, then recompiling.** No new editor. The "manuscript" never becomes a separate editable artifact — it is always a re-read of the graph. Recompile is idempotent and cheap (Milestone 1).

**Fork:** `L`ive preview pane (recompile-on-change, read-only prose alongside the outline) vs `O`n-demand compile (`wk compile` / a keypress). ● Choose **on-demand** first — a live preview pane risks becoming the linear-scroll surface the anti-shape forbids and tempts mouse-y affordances. Keep prose as an *output you ask for*, not a *surface you live in*. Reversible if the user wants preview later.

**Reuse verdict:** KEEP the existing HUMAN edit verbs and reorder. ADD nothing but a recompile keybinding. The "prose editor" is the outline editor that already shipped.

**Inviolate leaned on / at risk:** #3 (operation has the shape of the substrate). The risk is the live-preview fork sliding into a chat-sidebar-shaped scroll; the on-demand choice defends it.

---

## Milestone 4 — Last mile: shareable artifact (pandoc, borrowed whole)

**Assumption validated:** the produced prose is *shareable* — leaves the tool as a file a normal reader can open (the literal target word "shareable").

**Cheapest poke — already proven by pandoc, just shell out:** `wk compile <id> | pandoc -o draft.docx` (or `.pdf`/`.html`). The compile step already emits clean markdown (Milestone 1); pandoc is a single boring binary that has solved markdown→anything for a decade. We write ZERO export code. Optional one-line wrapper `wk export <id> <format>`.

**Fork:** `B`undle pandoc as a dependency/document it as a prereq vs `C`opy-markdown-to-clipboard and let the user paste into their own tool. ● Choose **(C) clipboard markdown** as the v1 default (matches the user's own clipboard convention; zero dependency; works everywhere), document pandoc as the power path. [BORING AND CORRECT]

**Reuse verdict:** REUSE pandoc (external, proven). REUSE the user's clipboard convention. ADD at most a one-line wrapper.

**Inviolate leaned on / at risk:** #4 (corpus persists, user owns it). Lowest risk — emitting plain markdown/docx is the purest expression of ownership and export. Pandoc touches nothing in the corpus.

---

## The whole route, in one line

Seed real fragments → **compile = tree-walk of existing markdown nodes** (the 30-line stone) → smooth seams as one new *schema* through the existing door (offer-only) → revise by editing nodes in-graph (existing HUMAN verbs) → ship via pandoc/clipboard. **Four of five milestones add a row of data or a CLI branch; none adds a subsystem.**

## The single most important fork in the path

**Milestone 2: transitions-only `stitch` vs. model rewrite.** This is where the prose target collides with the constitution. A rewrite-capable prose verb is the fastest demo and the exact betrayal — it crosses the augmentation line (#1) and caps the ceiling (#5), turning the workshop into the "think well for me" button the vision was built against. **Transitions-only, proposal-only, per-seam disposition** is the choice that lets the tool produce prose while keeping the thought the user's. Pick wrong here and the prose works but the thesis dies.

## The deepest tension this path must hold (the brownfield honesty note)

The vision says, in its own words: *"pointed not at prose generation"* (line 47) and *"It is not for every task. Asking it to draft an email is bringing a loom to thread a button."* The Scout's target — "produces shareable written prose" — sits in real tension with the authored vision. This path resolves the tension the only way the inviolates allow: **prose is a READ of the corpus, not a generation FROM a prompt.** The Workshop does not *write* for you; it *renders* the thinking you already structured into a shareable form. Compile (M1) is pure read. Stitch (M2) only smooths seams between your own bodies. That framing — prose-as-rendering, not prose-as-ghostwriting — is what keeps the prose target inside the constitution rather than across it. If the user actually wants the tool to *compose* prose from a thin prompt, that is a different project and this path correctly refuses it.

## Plan grade: A-

Reuse-maximal (4/5 milestones are wiring or data), validates the load-bearing assumption first and cheapest (M1, ~30 lines, no model), surfaces the constitution-killing fork explicitly (M2), and names the brownfield tension with the authored vision honestly rather than papering over it. Risk concentrated and flagged at M2. Executing earns the point.
