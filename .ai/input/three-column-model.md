<!--
  three-column-model.md — the user-decided convergence spec for the Workshop interface (2026-06-08)
  One line: document | workbench | queue three-column shell with right→left flow (LLM→queue→accept→workbench→insert→document), applied to all three stabs in their own idiom.
  Responsibilities:
    - Fix the layout, the glyph/status mapping, and the right→left flow as the invariant all three stabs implement
    - Pin the origin split (human-add→workbench, LLM-output→queue) and the human-invoked accept (inviolate #1)
    - Reconcile terminology (old "bench"=ephemeral vs new "workbench"=committed)
    - Carry the PRESERVE-LIST so the rebuild does not regress earned work
-->

# The Three-Column Model — Workshop interface convergence spec

Status: input spec (user-decided 2026-06-08). Applies to ALL THREE stabs.

## Layout (top-order, three columns)

DOCUMENT (left) | WORKBENCH (middle) | QUEUE (right)

- QUEUE (right): every model/LLM output lands here as an ephemeral proposal (glyph ◦, `status:proposal`). The accept-gate for machine offers.
- WORKBENCH (middle): the committed/kept working set (glyph ●, `status:committed`). Your material lives here.
- DOCUMENT (left): the deliverable you write; projects from the workbench via `[^ref]` markers + your prose.

## Flow (right → left)

LLM output → QUEUE → [accept] → WORKBENCH → [insert] → DOCUMENT → [write prose, strip markers]

- accept = ENTER — one keypress, the default/highlighted action on the focused queue item. Promotes the proposal to the workbench (ephemeral → committed, persisted). HUMAN-invoked; nothing auto-commits (inviolate #1).
- discard = the other disposition on a queue item (evaporate, no file).
- insert = project a workbench node into the active document as a `[^ref]` (existing gesture).

## Where things originate

- HUMAN authoring (add / note) → a node in the WORKBENCH directly. Your own thought is not a machine offer you "accept" — it is yours, so it lands committed in the workbench.
- MODEL verbs (fork / cast / adjudicate / distill / merge / lens …) → output(s) land in the QUEUE. Run a verb on a workbench node (or a document selection); the result is an offer in the queue you then accept or discard.

## Terminology reconciliation (CRITICAL)

The OLD design used "bench" to mean the EPHEMERAL layer. The NEW model inverts this: WORKBENCH = COMMITTED (middle). Purge inherited "bench = ephemeral" wording. Right column = QUEUE = ephemeral proposals; middle column = WORKBENCH = committed.

## Per-stab idiom (NOT three identical apps)

"All three" = a shared 3-column SHELL each stab expresses in its OWN idiom:
- A (spatial-canvas): keep its spatial character + motion WITHIN the columns — no longer a free 2D plane, but the columns carry its spatial flavor.
- B (modal-buffer): its modal operator grammar (verb + motion + count) DRIVES the three columns.
- C (projection-cockpit): its projection/marker emphasis — already strong on document+insert; add the middle workbench between queue and document.

## PRESERVE-LIST (must NOT regress — this rebuild sits on three sessions of earned work)

- The 8-step spine (workspace → seed note → fork/cast → operate → promote-survives-reload → document → insert `[^ref]` → write+strip).
- The clear → add2 → merge converge loop: discoverable keyboard clear-all for marks (advertised), real n-ary adjudication, repeatable with no leftover-mark contamination, human-invoked clear (no auto-clear).
- Persistence: promote/accept survives a full reload; space-membership in the corpus (hybrid persistence), back-compat for nodes lacking a membership field.
- Demote inverse on A only (symmetric with promote/accept, guarded against orphaning a `[^ref]`).
- Mechanical fixes: `/favicon.ico` route, `?` help HUD, advertised arrow motion + visible selection, "press Space first" nudge.
- Inviolates / anti-shapes / graveyard: machine offers / human disposes (queue→accept IS this); keyboard-only; persistence real; no chat box; no fake merge; no load-bearing command-palette; no mouse-only.

## Acceptance (verify cold-drives the WHOLE chain, not just the new flow)

1. NEW FLOW: run a verb → output appears in the QUEUE (right) → ENTER accepts the focused item → it moves to the WORKBENCH (middle, committed, survives reload) → insert projects it into the DOCUMENT (left) → write prose + strip the marker. discard evaporates a queue item.
2. ORIGIN SPLIT: human add → workbench; LLM output → queue.
3. SPINE: all 8 steps still complete by keyboard.
4. CONVERGE LOOP: clear → add2 → merge, repeatable, no contamination, clear advertised.
5. PERSISTENCE: promote/accept survives reload; membership survives a cleared-localStorage fresh session.
6. DEMOTE (A only): still symmetric + guarded.
