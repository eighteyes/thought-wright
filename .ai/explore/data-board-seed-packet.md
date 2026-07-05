# /data-board — seed-packet register

> A MAP, not a build order. Catalog of the decision-support documents an LLM makes for a human,
> decomposed into candidate primitives. Per the project's own law (seeds are harvested by
> recurrence + irreducibility, never designed top-down), primitives are marked EARNED (recurred
> across ≥2 real boards) vs SEED-PACKET (asserted by the catalog, awaiting recurrence). Do not
> build the packet primitives top-down — earn them by building the next boards for real needs.

## Thesis

A data-board is a **bidirectional context-engineering surface**. It engineers OUTPUT context
(shapes what the human attends to, replacing console scroll) AND INPUT context (structures what
flows back to the model). "Pretty UI for LLM output" undersells it — the board is the context
channel in both directions. Keyboard-driven, outside the console, human disposes.

## Genre catalog — documents LLMs make to help humans sort options

  family                genre                       the decision it serves
  compare-across        comparison matrix           options × criteria grid
                        weighted scorecard          criteria weights → totals
                        Pareto / tradeoff scatter   dominated vs frontier, 2-axis
  rank / order          ranked list · leaderboard   sorted by score + rationale
                        tier list (S/A/B/C)         bucket into quality bands
                        2×2 priority matrix         impact×effort, Eisenhower
  per-option deep       pros/cons ledger            one option, two-column tradeoff
                        annotated recommendation    the pick + why + what you give up
                        shortlist + deep dives      filtered set, expandable detail
  route / plan          path-board  (BUILT)         N whole sequences side-by-side
                        timeline · roadmap          options ordered over time
                        decision tree               branching questions → leaf
  elicit / interrogate  Q&A batch  (BUILT: board.html)  pull the human's criteria out
                        checklist / criteria gate   must-haves; fail → eliminate
                        budget / allocation         distribute a fixed resource
  risk / consequence    risk register               item × likelihood × impact × mitigation
                        premortem board             failure-modes → mitigations
                        diff / before-after         two states, redlined

## Primitive decomposition — the ~18 genres collapse to a small orthogonal set

  primitive         what varies                                              status
  CHASSIS           serve→block→return (serve.mjs, payload+render-agnostic)  EARNED — recurred across board.html + path-board.html
  ITEM SCHEMA       fields per item: label·body·metrics·consequence·kids     EARNED — both boards
  RETURN CONTRACT   dispositions[] + escalated[] + notes                     EARNED — both boards
  LAYOUT            columns │ table │ list │ tiers │ scatter │ tree │ 2×2     PARTIAL — columns (path) + card-list (Q&A) earned; rest SEED-PACKET
  GESTURE SET       strike │ select │ rank │ bucket │ weight │ annotate │ escalate  PARTIAL — strike/select/annotate/escalate earned; rank/bucket/weight SEED-PACKET
  COORDINATION      cross-pane linkage (see rules below)                     SEED-PACKET — asserted, first instance below

Composition claim: a `/data-board` = pick a LAYOUT + a GESTURE-SET + an ITEM-SCHEMA →
free keyboard board on the CHASSIS, returning via the CONTRACT.

## Basic rules (behaviors — the COORDINATION primitive, seed-packet)

Rules that should hold across boards, named as they're requested:

- **Context-follow / anchor-scroll** *(requested 2026-07-04)* — when the human focuses an item
  (a question, a path, a row), the associated context doc/pane scrolls to the section that item
  refers to. The item carries an `anchor` (already present, currently display-only in Q&A board);
  the rule makes it drive a scroll on the doc pane. Turns `anchor` from a label into a link.
  → first concrete instance of the COORDINATION primitive. Earn it by wiring it once, then see if
    the next board wants it too before generalizing.

(Future rules land here as requested; each is a candidate COORDINATION behavior, packet until it recurs.)

## Earned vs packet — the discipline

EARNED (real seeds, safe to build on): CHASSIS, ITEM SCHEMA, RETURN CONTRACT.
PACKET (asserted, DO NOT design top-down): the full LAYOUT palette, the full GESTURE palette,
COORDINATION. We have N=2 boards. Building the whole primitive framework now = the anti-shape the
project forbids + premature abstraction on N=2. Harvest by building the 3rd/4th board for a real
need and observing what actually recurs.

Tags: [EARNED COMPLEXITY] chassis-as-shared-engine (proven) · [OPINIONATED BET] layout+gesture as
pluggable dimensions · [WATCH POINT] designing the primitive set top-down from this catalog.

## Next boards to build (when a real need arrives — these earn the packet primitives)

- a **table board** (comparison matrix) → would earn the `table` LAYOUT + `weight` GESTURE
- a **tier board** (bucket options) → would earn the `bucket` GESTURE
- wiring **anchor-scroll** into the Q&A board → would earn the COORDINATION primitive

## Provenance

Grew from shape-board (Q&A) + path-board (columns), built 2026-07-04 in thought-wright. See
`.ai/latent/explore/boards-for-explore-latent/PATH.md` for the dogfood run that produced path-board
and the strike-losers polarity. Intent-shape for /data-board: see companion doc (I pass).
