<!--
name: path.md
description: Scout B (CONTRARIAN, axis goal-validity) candidate path through The Workshop's latent space toward — or away from — the "useful for writing and synthesis, outputs written prose" target.
responsibilities:
  - Attack the premise that prose-output is the right target; test it as a possible category error
  - Propose ONE whole route (here → target, or here → corrected target), milestone by milestone
  - Per milestone: assumption validated, cheapest poke, fork points, keep/change/delete in existing code
  - Name the inviolate leaned on and the one most at risk
-->

# Scout B — The Contrarian Path: is "written prose" the target, or the temptation?

> Archetype: CONTRARIAN · Axis: goal-validity · Mode: propose-the-route-only (no build)
> Frontier interrogated: *Is the Workshop actually useful for real writing and synthesis — or is "prose output" a category error for what this instrument is?*

## The premise I am attacking

The frontier inherits the vision's line — *"the output artifact should be written prose"* — and the proto-stabs took it literally: all three (A spatial-canvas, B modal-buffer, C projection-cockpit) built a **second surface** for prose. A `DOCUMENT` column, a `WRITE` mode, a two-pane cockpit. In every case the prose surface is a **linear text buffer** (`kind:"document"`, body = markdown + `[^id]` markers) that you write *in*, then **strip the markers until zero remain** — "the finished artifact contains zero markers; the AI prose is metabolized into the user's own words, then STRIPPED."

Read that against inviolate #3: *the operation has the same shape as the substrate; the verb lives in the graph; you never drop out to a linear scroll to act.* **The prose document IS a linear scroll.** Every stab smuggled the enemy back in under a new name. They each passed their own self-audit because they framed PROSE/WRITE as "a third mode, model-inert" — but a model-inert linear buffer you author in is *exactly nano-stapled-to-the-graph*, just with the staple on the inside. The vision's own anti-shapes name this: "don't staple a chat box to the graph," "substrate is a graph, operation is a scroll, the whole thesis is that the two are one shape." A document column is a scroll. The thesis leaks at the document.

So the contrarian claim, stated plainly and falsifiably:

> **"Produce shareable written prose" is a downstream packaging concern, not the instrument's job. The Workshop is a THINKING instrument; its native output is a *resolved region of the graph* (an adjudicated, distilled, crux-named subtree). Prose is a projection of that region — a render target, like a PDF — not a place you go and write. The moment "writing" becomes a mode you enter, you've left the workshop and walked into Obsidian's editor with extra steps.**

I am NOT claiming prose is worthless. I am claiming the *target as framed* — "demonstrably useful... produces shareable WRITTEN PROSE" with prose as a first-class authored surface — inverts the value chain. The corrected target keeps the same deliverable (yes, prose comes out the other end) but **relocates where the work happens**: synthesis is the work, and it already lives in the graph via `structure→propose`. Prose is `structure(verb:"render-prose")` — one more schema, one more proposal, struck like any other. No new surface, no new mode, no scroll.

## The two candidate targets

`T0` (inherited): *Workshop is useful for writing+synthesis; user writes prose in a document surface; markers metabolized then stripped.* — what the stabs built toward.

`T1` (corrected, what this path proposes): *Workshop is useful for synthesis; the synthesis IS the artifact (a resolved graph region); prose is a LATE, OPTIONAL projection produced by a schema and disposed like any proposal — never a surface you author in.* The deliverable is identical from the outside (a prose block you can paste into Substack); the inside is inviolate-clean (no scroll, no third mode).

This path heads to `T1`. The first milestone is a falsification gate that lets `T0` win if it deserves to.

---

## Milestone 0 — THE GATE: does prose need a surface at all?

The whole path rests on one claim: that prose can be a *rendered proposal* rather than an *authored surface*, and that this is not just inviolate-cleaner but **actually good enough to share**. If a model-rendered prose proposal, struck and lightly hand-edited as a normal node body, is unusable as a shareable artifact — then `T0` wins and prose really does need its own surface. Test that first, before building anything toward `T1`.

- **(a) Assumption it validates:** A prose artifact can be *produced by a schema* (`render-prose`: take a marked set / a subtree → emit a paragraph-shaped proposal) and disposed by the existing strike, with no authoring surface and no marker-stripping ritual. I.e. synthesis-as-render beats synthesis-as-typing.
- **(b) Cheapest poke:** Add ONE schema to the `VERBS` array in [src/core/verbs.mjs](file:///Users/god/projects/ai-jank/thought-wright/src/core/verbs.mjs) — `render-prose`, arity `any`, `proven:false`. No front-end. Drive it by curl through the existing `POST /structure` on the base server against a *real* multi-node corpus (reuse the populated stab-A corpus: a seed + forked framings + an adjudication). Compare two artifacts head to head: (1) the prose the `render-prose` schema emits from the resolved subtree, vs (2) prose a human would type in stab-A/B/C's document surface metabolizing the same `[^id]` guideposts. **Judge:** is the rendered version shareable with only light hand-edits to a node body — or does it read as model-slop that genuinely needs a human to author from scratch?
- **(c) Fork points:**
  - `F0.1` *Rendered prose is shareable (light edits)* → `T1` lives. Proceed to M1. **[the bet]**
  - `F0.2` *Rendered prose is structurally fine but tonally flat — needs heavy hand-rewrite* → hybrid: prose is still a proposal, but disposition includes inline edit of the struck node body (which already exists: `POST /nodes/:id/label`). Still no new surface. Proceed to M1 with "edit-the-struck-node" as the writing affordance. **[likely]**
  - `F0.3` *Rendered prose is unusable; real writing demands a sustained authored surface* → `T0` wins, this scout is wrong, hand the frontier to scout A/D's document-surface path and say so. **[the honest exit]**
- **(d) Keep/change/delete:**
  - KEEP: [src/server.mjs](file:///Users/god/projects/ai-jank/thought-wright/src/server.mjs) `POST /structure`, [src/core/corpus.mjs](file:///Users/god/projects/ai-jank/thought-wright/src/core/corpus.mjs) strike/label, the populated stab-A corpus as fixture.
  - CHANGE: add `render-prose` schema to `VERBS` in [src/core/verbs.mjs](file:///Users/god/projects/ai-jank/thought-wright/src/core/verbs.mjs).
  - DELETE: nothing yet. (The stabs' `DOCUMENT`/`WRITE`/`PROSE` machinery is on the chopping block but stays untouched until M1 confirms it's dead.)
- **Inviolate leaned on:** #3 (operation has the shape of the substrate). **Most at risk:** #5 (uncapped ceiling) — if prose is *only* a button-press render, where is the skill gradient in writing? Answer staged in M2; flagged here because it's the strongest `T0` counter-argument.

> Grade of this milestone as a poke: **A**. It is the cheapest possible test (one array entry + curl) of the single load-bearing claim, and it is genuinely falsifiable — `F0.3` kills the whole scout. This is the merge-style "let it fail" gate applied to my own thesis.

---

## Milestone 1 — Synthesis-as-artifact: the resolved region is the deliverable

If prose is a projection, then the *real* artifact is the graph region it projects from: a subtree where the framings have been forked, the conflict adjudicated, the core distilled — a **resolved region**. M1 makes that region a first-class, shareable, addressable thing *without* flattening it to a scroll.

- **(a) Assumption:** A user (and a reader) can consume "the synthesis" as a navigable resolved subtree — crux node + reconciliation node + retained-tension siblings — and that this is *more* useful for thinking-work than the prose paragraph, because it keeps the roads-not-taken on the map (vision: "nothing is argued away").
- **(b) Cheapest poke:** No new code. Take the M0 fixture's resolved subtree and define a **read projection** over the existing `GET /nodes/:id/kids` + `parents` routes: "given a node, walk its resolved region and emit it as an ordered outline." Prove by curl that the region is fully reconstructable from corpus routes that already exist — i.e. the artifact is *already in the graph*, no document entity needed. The "synthesis" is a query, not a file.
- **(c) Fork points:**
  - `F1.1` *Region is cleanly walkable from a single anchor node* → the resolved region gets a stable anchor (the adjudication node); sharing = sharing that node's id. Proceed. **[clean]**
  - `F1.2` *Region spans marks across workspaces (cross-space synthesis), no single anchor* → the anchor is the marked SET, not a node; the artifact is "this selection, resolved." Reuse `.wk/marks.json`. Proceed, anchor = a named saved selection. **[the interesting case — this is where the instrument earns its keep]**
- **(d) Keep/change/delete:**
  - KEEP: all corpus read routes, `marks` routes, the `proposal→strike→committed` lifecycle.
  - CHANGE: nothing in core. Possibly a thin read-only `/region/:id` convenience route on [src/server.mjs](file:///Users/god/projects/ai-jank/thought-wright/src/server.mjs) (composition of existing functions — scaffolding, not shape).
  - **DELETE (the load-bearing deletion):** the `kind:"document"` convention and the `DOCUMENT`/`WRITE`/`PROSE` modes from the stab front-ends ([.ai/proto-stabs/stab-A](file:///Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-A), [stab-B](file:///Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-B), [stab-C](file:///Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-C)) are reclassified as *graveyard*: they re-introduce the linear scroll. The marker-strip ritual (`[^id]` → metabolize → strip-to-zero) is deleted entirely — it was the manual labor the workshop is supposed to *remove* (vision: "you do not garden"). Stripping markers IS gardening.
- **Inviolate leaned on:** #3 again, plus #4 (corpus persists, user owns) — the artifact being a graph region means it's already owned files, no new export format. **Most at risk:** #2 (works in whatever state thought arrives) — does "resolved region" smuggle in a *required structure* before you get an artifact? Mitigation: the region is whatever the user's struck proposals happen to form; no schema is mandated, no tidy-gate. Watch this in the poke.

---

## Milestone 2 — Where the skill lives: prose-render as a composed verb, not a button

This milestone answers the strongest `T0` objection (raised at M0): if prose is just `render-prose`, there's no craft in writing, which kills inviolate #5. The contrarian answer: **the craft was never in the typing. It's in *which region you choose to render and how you've resolved it.*** Two users hand the same `render-prose` the same model; the expert hands it a region they forked three ways, adjudicated, and distilled — the novice hands it a raw pile. Same button, visibly different prose. The gradient is upstream of the render, exactly where the vision puts it ("the expert knows which fork is load-bearing... curates what the model attends to like a photographer choosing what is in frame").

- **(a) Assumption:** Prose quality is dominated by region quality, not authoring effort. The skill ceiling for "writing" in this instrument is the skill ceiling for *synthesis* — they are the same skill, which is the whole point.
- **(b) Cheapest poke:** Run `render-prose` twice on the M0 corpus: once on the raw seed alone, once on the fully-resolved region (forked + adjudicated + distilled). If the resolved-region prose is visibly better *with the same model and the same schema*, the gradient is real and it lives in the graph, not the keyboard. This is the integral-not-median test (inviolate #5) applied to prose.
- **(c) Fork points:**
  - `F2.1` *Region quality dominates → gradient confirmed in the graph* → prose stays a one-verb render; `T1` fully stands. **[the bet]**
  - `F2.2` *Region quality matters but tone/voice/rhythm need a human pass the model can't do* → add a *composition* affordance that is still graph-shaped, NOT a buffer: chain `render-prose → lens(voice) → distill(tighten)` as struck proposals. Writing becomes *operating on a prose node with the same grammar as everything else* — verbs in the graph, no scroll. This is the deepest form of the thesis: even writing is `structure→propose`. **[the rich case, and the most thesis-faithful]**
  - `F2.3` *No graph operation captures the felt act of writing a sentence; humans need to type sustained prose* → partial retreat: a constrained inline edit of a struck prose node (existing `label` route), explicitly NOT a document/mode. The smallest possible concession, still no second surface. **[the fallback]**
- **(d) Keep/change/delete:**
  - KEEP: the whole `structure→propose→strike` spine, the schema library pattern (new capability = new schema, not new code).
  - CHANGE: schema library grows — `render-prose`, and on `F2.2`, voice/tighten as schemas in `VERBS`.
  - DELETE: any lingering temptation to add a "writing mode" — formally retired here.
- **Inviolate leaned on:** #5 (uncapped ceiling) — and this is the milestone where I am *most exposed*. **Most at risk:** #5 itself. If `F2.3` fires, the contrarian thesis is wounded (writing did need a surface, just a small one). I accept that exposure; it's the honest shape of the bet.

---

## The one fork that matters most

**`F0.2` vs `F0.3` at Milestone 0** — *is model-rendered prose shareable, or does real writing demand a human-authored surface?* Everything downstream is a refinement of "prose is a projection"; this fork decides whether that sentence is true at all. If `F0.3`, this entire scout is a category error in the *opposite* direction and the frontier belongs to the document-surface path. If `F0.1`/`F0.2`, the stabs' biggest investment (the DOCUMENT/WRITE/PROSE machinery) is dead code and the instrument gets simpler, not bigger.

## My single riskiest assumption

**That "writing" and "synthesis" are the same skill, and prose is its byproduct — not a distinct craft with its own surface.** The vision says the output should be written prose; I am betting the vision named the *deliverable* and mistook it for the *workplace*. If sustained human sentence-authorship turns out to be irreducible — if there is real, gradable craft in the typing itself that no `structure→propose` chain can hold — then prose genuinely needs a first-class surface, my inviolate-#3 objection is pedantry, and `T0` is the right target after all. M0 is built to expose exactly this, fast and cheap, and to lose gracefully if I'm wrong.

## Keep / change / delete — whole-path summary

    KEEP        structure→propose→strike spine · schema-library-as-product · all corpus + marks routes · proposal=ephemeral lifecycle · base server.mjs substrate
    CHANGE      VERBS in src/core/verbs.mjs gains render-prose (+ voice/tighten on F2.2) · maybe a read-only /region route (scaffolding)
    DELETE      kind:"document" convention · DOCUMENT/WRITE/PROSE modes in all three stabs · the [^id] marker-strip ritual (it IS the gardening the workshop removes) · the premise that prose is an authored surface

> Net effect if the path holds: the instrument gets SMALLER (drops three modes and a marker protocol), the deliverable is unchanged (prose still comes out), and inviolate #3 stops leaking. Surprise to the main loop: the writing-synthesis frontier might be reached by *deleting* the writing surface, not building it.
