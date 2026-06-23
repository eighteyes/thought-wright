<!--
name: path.md
description: Scout path A (RISK-FIRST / uncertainty axis) — here→target route for the Workshop's writing-and-synthesis frontier.
responsibilities:
  - Front-load the scariest unproven assumption and isolate the load-bearing primitive before any shell work
  - Give per-milestone: assumption, cheapest poke, fork points, keep/change/delete against existing src
  - Name the inviolate leaned on and the one most at risk per milestone
-->

# Path A — RISK-FIRST: prove the prose seam pays, before building anything around it

> Scout archetype: RISK-FIRST · axis: uncertainty
> Frontier: *Is the Workshop actually useful for real writing/synthesis — does it yield shareable written prose, not just better thinking?*
> Survey done: vision.md, intent-shape, seeds, proto-stabs (A/B/C + base), src/ (corpus.mjs, verbs.mjs, wk.mjs, web client). All read; keep/change/delete is against the **promoted `src/` tree**, not the stabs.

## What already exists (the standing ground)

The prose seam is **already half-built and the inviolates already hold there**:

- `corpus.mjs` has `kind:"document"`, `newDocument`, `get/setActiveDoc`, and `insertRef(doc, node)` — which drops a `[^id]` **guidepost** (a reference, never the node's content) into the doc body.
- `wk.mjs` has `doc new|ls|<id>`, `insert`, `write` (shell to `$EDITOR`), with marker re-parse on save.
- The web client has a real CodeMirror DOC pane and `harvestChunk` (Cmd+Enter) — prose → committed bench node, copy-not-move, leaves a `[^shorthand]` marker. That is the **document→bench** direction, working.
- Stab-C/A converged on the *finishing protocol*: the artifact is done when **zero `[^...]` markers remain** — the human metabolizes each guidepost into their own words and strips it. "No AI words survived" is structurally provable on disk.

So the substrate, the document-as-node, and a finish signal already exist. **The frontier is not "build a prose feature." It is: does this loop actually carry a practitioner from a messy multi-session corpus to a piece they'd ship — and is the one missing model verb (draft-from-structure) addable without crossing inviolate #1?**

The riskiest thing is NOT code. It is whether the **guidepost→metabolize→strip** ritual is a real writing workflow or a demo. Prove that with the cheapest possible artifact before building the model verb that would make it fast.

---

## Milestone 0 — Dogfood the EXISTING seam on a real piece. Build nothing.

**(a) Assumption it validates** — the load-bearing one, front-loaded: *A practitioner can already take a real multi-session corpus and, using only today's `insert`/`harvest`/`write`/strip loop, produce a shareable piece they could not easily have written from a blank page.* If this is false, no new verb saves it — the seam itself is wrong.

**(b) Cheapest poke** — no code. Take one genuinely messy corpus (e.g. these very `.ai/` docs, or a real tangle from `~/brain`), load it as nodes, run a few `adjudicate`/`distill` over marked sets, `insert` the survivors as guideposts into a `doc`, `wk write` the prose by hand against them, strip markers to zero. **Measure three things:** (1) did a shareable artifact come out, (2) where did the loop hurt (count the friction points — that's the spec for M1), (3) did "strip to zero" feel like *finishing* or like *busywork*.

**(c) Fork points:**
- `F0.1` — **Seam is good, just slow.** → M1 (add the draft verb to remove the blank-page tax). ● most likely.
- `F0.2` — **Guidepost-by-reference is wrong; people want the node's CONTENT in the doc, not a pointer.** → re-route: the doc verb becomes "weave content," and the strip-ritual is replaced by an edit-in-place ritual. Expensive-to-reverse, so this fork must be settled at M0, not later. ◐
- `F0.3` — **The corpus never gets rich enough to be worth writing from** (the synthesis half, not the prose half, is the bottleneck). → the frontier was misdiagnosed; kick back to explore-latent's synthesis branch. ○

**(d) Keep/change/delete:** KEEP everything. DELETE nothing. This milestone exists to earn the right to touch code.

**Leans on:** #4 (corpus/doc persist as owned files — the whole dogfood runs on disk). **Most at risk:** #5 (skill ceiling) — if the loop only works because *I* (the scout's operator) already think well, that's not evidence the *tool* carries it; control for that by having the artifact judged blind against a same-corpus chat-box draft.

---

## Milestone 1 — The one missing model verb: `draft` (structure → prose proposal)

**(a) Assumption** — *A model can weave a marked set of struck nodes into a coherent prose draft that is genuinely better than concatenation, AND it can do so as an OFFER the human disposes of — not an auto-applied rewrite.* This is the prose-side twin of the merge experiment: merge proves structure beats conversation for *thinking*; `draft` proves it for *writing*. If `draft` only yields slop the human discards, the prose-output thesis deserves its doubt (mirror of the fake-merge anti-shape — let it be allowed to fail).

**(b) Cheapest poke** — `draft` is **one more schema on the existing `structure(verb, inputs)` door** in `verbs.mjs`. No new architecture. Add a `draft` entry to `VERBS` (arity `nary`, sonnet tier — it's multi-step), a `structPrompt` branch that takes a selection of nodes and returns prose (in `sections` or a new `prose` field), and route its output through `writeProposal` (NOT `insertRef`) so it lands as `status:"proposal"` — a draft node the human strikes, edits, or discards. Test it head-to-head against M0's hand-written piece on the same corpus.

**(c) Fork points:**
- `F1.1` — **Where does the draft land?** (THE fork that matters most — see below.) Into the **bench as a proposal node** the human pulls prose from, vs. **straight into the active document** as draft text the human edits down. The first keeps #1 airtight (nothing enters the deliverable without a strike); the second is faster but risks the doc filling with un-metabolized AI prose. ◐
- `F1.2` — **Output grain:** whole-piece draft vs. paragraph-at-a-time (`draft` over one guidepost's neighborhood). Paragraph-grain keeps the human in the loop per-beat (higher skill ceiling, #5); whole-piece is a bigger offer (lower ceiling, faster). Reversible — ship paragraph-grain, add whole-piece later.
- `F1.3` — **Does `draft` reuse `cast`?** `cast` already does N→N divergent paragraph candidates ("predict N divergent paragraph candidates… each lands a proposal you strike"). `draft` may be `cast` with N=1 + a coherence constraint. If so, don't mint a new verb — extend `cast`. Settle by building both prompts and diffing output.

**(d) Keep/change/delete:**
- KEEP `structure`/`structureStream`, the one-door model, `writeProposal`, `strike`, the proposal lifecycle — `draft` rides all of it unchanged.
- CHANGE `verbs.mjs`: add the `draft` schema + prompt branch; possibly add a top-level `prose` field to `parseStructure` (sections are labeled chunks; prose wants flowing text).
- CHANGE `wk.mjs`: a `draft` subcommand over `marks()` that lands a proposal.
- DELETE nothing.

**Leans on:** #1 (machine offers, human disposes) — `draft` MUST land as a proposal, never auto-write the doc. **Most at risk:** #1, directly. `draft` is the single most seductive place to cross augmentation→automation ("it wrote my essay, just accept it"). The whole milestone is a tightrope over inviolate #1; the test is not "is the prose good" but "does nothing reach the deliverable without an affirmative strike."

---

## Milestone 2 — Close the loop in the graph: draft → strike → strip, all keyboard, no scroll

**(a) Assumption** — *The full cycle (corpus → marked set → `draft` proposal → strike chosen pieces into the doc → metabolize-and-strip guideposts → zero-marker finish) lives entirely in the graph/document surface with no drop to a linear chat scroll, and is fully keyboard-reachable.* This is where inviolate #3 (operation has the substrate's shape) and the no-mouse anti-shape get stress-tested by the prose half specifically.

**(b) Cheapest poke** — wire `draft` into the web client's existing AUGMENT path (it already routes `structure` results to the bench as proposals and has `insertRef`/harvest/strip). Drive the whole loop end-to-end on the keyboard in the existing two-pane (BENCH/DOC) client. Use the stabs' verified key-router pattern (stab-C's single `onKey()` with PROSE as a third mode where verbs cannot fire — already designed, not yet in `src/`).

**(c) Fork points:**
- `F2.1` — **PROSE as a third mode.** Stab-A/C both concluded prose typing must be its own mode where AUGMENT keys are inert (so a mistyped char can't fire a verb in the deliverable). `src/`'s web client guards this via "bail if in CodeMirror." Confirm that guard is sufficient or promote the explicit third-mode design. Cheap to verify, expensive to get wrong (#1 violation in the doc).
- `F2.2` — **Is the zero-marker finish the right done-signal, or theater?** M0 already pressure-tests this. If stripping feels like busywork, replace "strip to zero" with a per-guidepost `metabolized` flag and a completion count — same proof, less friction.

**(d) Keep/change/delete:**
- KEEP the web client's keydown router, the BENCH/DOC pane split, CodeMirror DOC pane, `harvestChunk`, `insertRef` rendering, the proposal/strike UI.
- CHANGE: add a `draft` offer to the AUGMENT HUD over a marked set; ensure its proposal lands on the bench (F1.1 default), with `insert` pulling chosen prose into the doc.
- CHANGE `insertRef` semantics IF F0.2 fired (content vs. reference) — otherwise keep as-is.
- DELETE nothing.

**Leans on:** #3 (verb lives in the graph) + #5 (keyboard-reachable, fluency-graded). **Most at risk:** #3 — the temptation is to let `draft` open a chat-like "write with me" panel. That is exactly the stapled-chat-box anti-shape wearing a prose costume. The draft must be a proposal node in the same corpus, disposed of with the same strike, or it is Obsidian-AI.

---

## Milestone 3 — Synthesis-at-scale: draft from across sessions/spaces, and prove it carries the integral

**(a) Assumption** — *The prose loop holds when the corpus is genuinely multi-session and cross-space (not a toy), and an expert produces visibly better shareable prose than a novice with the same corpus + model* — the #5 gradient, now measured on the *output artifact*, not just the thinking.

**(b) Cheapest poke** — run M0's dogfood again, but on a real multi-week `~/brain` tangle spanning ≥2 spaces (cross-space marks already work via `resolveAny`). Have one novice-style pass (accept first drafts, mark loosely) and one expert pass (curate marks, re-`draft` with steer, metabolize hard) produce two pieces from the same corpus. Judge blind. If the gradient shows in the *prose*, the profession-creating claim survives into the writing half.

**(c) Fork points:**
- `F3.1` — **Steer-the-draft** (Tab-to-steer already exists for verbs) becomes the expert's main lever (voice, audience, length). If steer is where mastery lives, that's the fluency surface to deepen. ●
- `F3.2` — **Sleep-sweep feeds drafting:** precompute candidate drafts/guidepost-orderings as *metadata* offers (never committed). Only enter here if the sweep is already built; otherwise document as a future, don't build (the cathedral trap).

**(d) Keep/change/delete:** KEEP cross-space `resolveAny`, global `marks()`, steer. CHANGE only prompt-level steer affordances for `draft`. DELETE nothing.

**Leans on:** #5 (lifetime integral, expert/novice gradient) + #4 (cross-session corpus). **Most at risk:** #5 — if expert and novice prose come out the same, the "thinking-well as a craft" claim doesn't reach the deliverable, and the prose-output target is real but *uncapped-skill* is not — a finding worth surfacing, not hiding.

---

## Risk-order summary (validate the core before the shell)

1. **M0** proves the *seam* pays (cheapest, no code, kills the project early if it must die).
2. **M1** proves the *load-bearing primitive* — `draft` as offer-not-act — the prose twin of merge.
3. **M2** proves it *lives in the graph* (shape + keyboard), reusing the standing client.
4. **M3** proves it *scales and grades* (the integral).

Each milestone's poke is the cheapest artifact that can falsify its assumption. Nothing is built until M0 earns it.

## The single riskiest assumption (front-loaded, M1)

**`draft` can weave a marked set into prose that beats concatenation AND survives as a pure offer the human disposes of.** It is the exact spot where the prose-output ambition collides with inviolate #1: the more useful `draft` is, the more it begs to auto-fill the deliverable, and the instant it does, the Workshop has written an agent's essay and lost the plot. This is `merge`'s falsifiable bet, re-run on the writing side — and like merge, it must be *allowed to fail*.

## The one fork that matters most (F1.1)

**Where the `draft` output lands: bench-as-proposal vs. straight-into-document.**
This single choice decides whether the prose half honors or quietly guts inviolate #1. Bench-as-proposal keeps "machine offers, human disposes" airtight — every word in the deliverable arrived by an affirmative strike. Straight-into-document is faster and demos better and is the precise slope to auto-drafting. It is also expensive to reverse (it shapes the doc data model and the whole finishing ritual), so it must be settled at M1, not discovered at M2. **Recommendation: bench-as-proposal**, with `insert` pulling chosen prose across — slower, but it is the only side of the fork the inviolates permit.

---

## Plan grade: B+

Strengths: front-loads the real risk (the seam, then the offer/act line on `draft`); reuses the standing one-door + proposal architecture with near-zero new structure (`draft` is a schema, per the seeds doc's own thesis); every milestone has a falsifying poke; M0 can kill the project for the price of an afternoon. Watch points: F0.2 (reference-vs-content) is expensive-to-reverse and only lightly de-risked here; the expert/novice blind judging in M0/M3 is methodologically soft and could flatter the tool. Not A: the synthesis-vs-prose diagnosis of the frontier (F0.3) is asserted, not proven — M0 must confirm the bottleneck is prose, not corpus-richness, or the whole route is aimed slightly off.
