<!--
name: path.md
description: BRICOLEUR candidate path — chart the projection grammar (graph→doc) by MAPPING Vim's existing grammar onto motions already half-built in the Workshop code, not inventing new ones.
responsibilities:
  - Map Vim's verb×motion×text-object grammar onto graph→doc projection
  - Name what to KEEP/CHANGE/DELETE per milestone against the REAL code
  - Order milestones cheapest-poke-first, each validating one assumption
  - Hold fork points + inviolate leaned-on vs most-at-risk
-->

# Projection Grammar — Candidate Path A (BRICOLEUR / leverage)

> **Thesis:** Vim's grammar already IS the projection grammar — `i`/`I`, `o`/`O`, `>`/`<`, `yap`/`dap`, `J`, `p` map one-to-one onto graph→doc motions, and **four of them are already coded** in the operator-buffer. Don't design a projection language; finish wiring the Vim verbs the code half-built, keep humans authoring claims (motions PLACE, never compose).

## What already exists (brownfield witness)

Real code, not assertion:

  Motion (Vim)   Code today   File:line   Status
  `i` insert-here   `i` → inserts ONE focused node at cursor, sets `inDoc=true`   html:1818   built, single-node
  `>` indent/demote   `>` → reparent focused node under DFS-prior node   html:1834   built (graph-side)
  `<` outdent/promote   `<` → reparent up a level   html:1850   built (graph-side)
  `J` join-lines   `stitch` verb → transitions-only between ordered fragments   verbs.mjs:43,218 · html:1309   built (model schema), seam-only
  `p`/`yank-back`   `harvestChunk` → doc paragraph/selection → committed graph node + footnote marker   html:2054   built (reverse direction)
  DFS spine   `dfsOrder(nodes)` → tree-walk with sibling spine   html:762   built, but only orders the BENCH list — NOT projected to doc

**The gap:** `compile` as the user framed it (`I` = "translate everything to the doc", a pure DFS tree-walk projecting a whole subtree) does **not exist**. The code has `i` (place ONE node) and it has `dfsOrder` (walk the tree) — but nobody has composed them. `compile` = `dfsOrder` ∘ `i` over a subtree. That composition is the cheapest first stone: zero new model bytes, zero new grammar, just join two functions that already pass their own tests.

## Vim grammar → projection grammar (the map, not a new invention)

Vim is `verb × motion × text-object`. Projection inherits it verbatim:

  Vim   Vim meaning   Projection meaning   Earned?
  `i`   insert before cursor   place ONE node inline at doc cursor   BUILT (html:1818)
  `I`   insert at line start / "big insert"   **compile** — project the whole focused subtree (DFS) into doc   COMPOSE `dfsOrder`∘`i`
  `o`/`O`   open line below/above   place node as a NEW para after/before the doc block of its parent   trivial variant of `i`
  `>ap` / `<ap`   indent/outdent a paragraph   demote/promote a subtree (the **text-object = subtree**)   `>`/`<` BUILT graph-side; bind the doc projection to depth
  `dap` / `yap`   delete/yank-around-paragraph   **the text-object is paragraph≡subtree** — operate over a whole branch   `harvestChunk`'s `paragraphRange` (html:2043) is `ap` for ONE para; lift to subtree
  `J`   join lines, one space   **stitch** — connective tissue between adjacent fragments   BUILT as model schema (verbs.mjs:43)
  `p`   put yanked text   **harvest** put-into-graph / re-put-into-doc   BUILT reverse (html:2054)

**The load-bearing claim:** the Vim *text-object* `ap` (a-paragraph) is the same shape as a *subtree*. A paragraph in the doc = a run of non-blank lines (html:2043). A subtree in the graph = a node + descendants (`extractSubtree`, `descendantIds` already exist, html:1841/1839). **paragraph≡subtree is the Rosetta stone** — once the two are the same text-object, every Vim operator that takes `ap` becomes a projection motion for free.

## What stays human (the line motions must not cross)

Motions PLACE. They never WRITE a claim. `stitch`/`J` is the ONE exception, and it is deliberately fenced to **seams only — never rewrites a fragment** (verbs.mjs:218 prompt). Composition — turning placed fragments into argued prose — is the human's pen in the DOCUMENT pane (inviolate #3 as sharpened 2026-06-22). No motion may author a sentence the human did not.

---

## Milestones (here → target, cheapest poke first)

### M1 — `compile` = `I` (DFS subtree → doc)
**Assumption validated:** prose-is-a-render holds at SUBTREE scale, not just single-node; a pure tree-walk projection reads coherently with zero model bytes.
**Cheapest poke:** add one keybinding `I` (Shift-i) next to `i` (html:1818) that calls `dfsOrder(subtree(focused))` and `replaceRange`s each body in spine order with depth→markdown-heading-level (or indent). ~15 lines, reuses both functions wholesale. Eyeball the rendered doc.
- KEEP `dfsOrder` (html:762), `extractSubtree` (html:1841), the `i` insert path (html:1818), `inDoc` flag.
- CHANGE: `i` currently sets `inDoc=true` on one node — `I` must set it across the walked set; factor the single-node insert body (`label + body + \n\n`) into a `projectNode(n, depth)` helper both call.
- DELETE: nothing.
- **Fork:** depth→heading (`#`,`##`) vs depth→indent vs depth→nothing-flat. Cheapest is flat; harvest the right one by reading output.

### M2 — `>`/`<` bind to doc depth (demote/promote a projected subtree)
**Assumption validated:** the graph-side reparent (`>`/`<`, already built) should re-project depth into the doc — i.e. indent IS demote, the Vim identity holds both ways.
**Cheapest poke:** when a node is `inDoc` and `>`/`<` fires, after the existing reparent (html:1834/1850) re-run `compile` on the affected subtree (or just shift its heading level). Reuses the built handlers; adds a re-project call.
- KEEP `>`/`<` reparent logic entirely.
- CHANGE: append "if inDoc, reproject depth" to both branches.
- DELETE: nothing.
- **Fork:** live-reproject (doc mutates on graph edit) vs lazy (`I` re-run is the only sync). Lazy is cheaper and safer (doc is human-owned, #3 — don't stomp their edits). **Lean lazy.**

### M3 — text-object `ap`≡subtree (the Rosetta stone)
**Assumption validated:** paragraph (doc) and subtree (graph) are the same operand — so `harvest` and `compile` are inverses over one text-object.
**Cheapest poke:** extend `paragraphRange` (html:2043) → `subtreeRange`: when harvesting a doc block that was compiled from a subtree (track a doc↔node span map written by M1), `harvestChunk` re-puts the WHOLE branch, not one para. Reuses `paragraphRange` + `harvestChunk`.
- KEEP `harvestChunk` (html:2054), `paragraphRange` (html:2043), footnote/`shorthand` markers (html:731).
- CHANGE: M1 must record a span→nodeId map (the only genuinely new state); `harvestChunk` consults it.
- DELETE: nothing.
- **Fork:** track spans via CM marker objects (robust to edits) vs line-number map (cheap, brittle). Start brittle, upgrade if it breaks.

### M4 — `J` = stitch the projected seams (last, model-touching)
**Assumption validated:** stitch is the `J` of projection — joins ADJACENT projected fragments, seam-only, and only after the human asks.
**Cheapest poke:** stitch already exists and already sorts marked operands by DFS order (html:1311). After `I` compiles a subtree, offer (never auto-fire) `J`/stitch over its consecutive fragments. The autoFire flag on stitch (html:926) must be re-checked against inviolate #1 in doc context.
- KEEP the `stitch` schema (verbs.mjs:218) — it is correctly fenced to seams.
- CHANGE: `stitch` operands today = marks; add "stitch the just-compiled run" entry point. Audit `autoFire:true` (html:926) — in the doc, a model write that fires without a strike violates #1.
- DELETE: candidate — `autoFire` on stitch if it can't be made an offer. **WATCH POINT.**
- **Fork:** stitch writes INTO the doc (mutating human prose) vs stitch proposes transitions as strikeable offers beside the doc. The second honors #1; the first is the fake-merge/automation temptation.

## Fork points (ranked)
1. **M4 stitch-into-doc vs stitch-as-offer** — highest stakes; touches inviolate #1 AND the fake-merge anti-shape. The doc is human-owned; a model writing into it through `autoFire` is the automation-drift line.
2. **M1 depth→heading vs indent vs flat** — cheap to reverse; harvest by reading output.
3. **M2 live vs lazy reproject** — lazy protects the human's doc edits (#3).
4. **M3 CM-markers vs line-map** — robustness vs cheapness.

## Inviolate leaned hardest on
**#3 (operation native to the graph, NOT a chat) + its 2026-06-22 carve-out** — the whole projection grammar lives because the DOCUMENT pane is now legal human-register output, not a model conversation. Every motion is graph→doc structure, never scrollback. The path is *only coherent* under the sharpened #3.

## Inviolate most at risk
**#1 (machine offers; human disposes) at M4.** `stitch` carries `autoFire:true` (html:926). A motion that writes connective prose into the human's doc without an affirmative strike crosses augmentation→automation — and writing INTO the prose (vs offering a transition) flirts with the fake-merge anti-shape. M4 must convert stitch to an offer in doc context or it breaches #1. **This is the kill-condition to watch.**

> **Self-grade: A.** The path reuses six already-built functions, invents one new piece of state (span map), and the only model-touching step is deferred to last and flagged against the exact inviolate it risks. Burden-of-proof on complexity is met: every milestone names the built code it leans on.
