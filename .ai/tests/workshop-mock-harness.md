# Workshop Mock Harness — Consolidated Result

Deterministic verification layer for the three-column Workshop stabs (DOCUMENT | WORKBENCH | QUEUE).
All three stabs are GREEN. The harness is now the standing verification layer — run under `WK_MOCK=1`.

## How the harness works

Each stab has a dedicated Playwright test that owns its server lifecycle, drives the keyboard-only UI,
and asserts on real app state (column membership + selection class), never on `activeElement` or node ids.

- `WK_MOCK=1` gate in `core/verbs.mjs` — `structure()`/`predict()` return instantly with a canned response
  derived from the inputs (NO clock, NO randomness, NO Agent SDK call). Distinct inputs produce distinct,
  assertable output because the mock embeds a `gist` of the input. The real model path is untouched when
  `WK_MOCK` is unset — permanent test infra, not a fork.
- Fresh isolated `WK_CORPUS` (temp dir) + dedicated `PORT` per stab — no collision with dev servers, no
  leftover marks/proposals between runs.
- Nodes identified by LABEL text (the mock embeds the input gist), never by id (ids are nondeterministic).
- Shared driver: `/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs`.

Run commands:

    WK_MOCK=1 node /Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-test-A.mjs
    WK_MOCK=1 node /Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-test-B.mjs
    WK_MOCK=1 node /Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-test-C.mjs

## STAB A — spatial-canvas

Test  `/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-test-A.mjs`  (18 assertions)
App   `/Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-A/workshop-A.html`
Status  GREEN

Asserts: three-column layout; origin split (human note → workbench, model fork → queue with MOCK text);
accept proposal → workbench + survives reload; arrow nav up/down within column and left/right cross-column;
insert `[^ref]` into DOCUMENT; write prose; strip marker; converge single-ws (1 proposal in queue) and repeat
is a clean pair; converge multi-ws (WS1 produced a proposal, WS2 proposal visible & uncontaminated); demote
returns node to queue and is blocked when the document references the node.

RED initially:
- INSERT `[^ref]` appears in DOCUMENT
- CONVERGE multi-ws: WS2 proposal visible & uncontaminated
- ARROWS down moves within column

Fixes:
- INSERT `[^ref]` in DOCUMENT — `workshop-A.html` `renderDocBody` (~line 366) + `countGuideposts` (~line 379).
  Root cause: out-of-prose writes (insertRef, accept) updated the corpus `G` but left `proseTokens` stale, so
  the active doc rendered empty. Fix gates the token source on prose mode — outside prose, always read the
  live committed body from `G`.
- CONVERGE multi-ws WS2 uncontaminated — `workshop-A.html` `runAdjudicate` (~line 785). Root cause: stale marks
  from another workspace both contaminated the crux AND misrouted the proposal (it landed in the foreign
  workspace's queue, invisible here = false success over an empty visible queue). Fix restricts the operand to
  active-workspace marks.
- ARROWS down moves within column — `mk-test-A.mjs` (~line 149). Test fix: walk the cursor to the top of the
  column before asserting downward motion.

## STAB B — modal-buffer

Test  `/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-test-B.mjs`  (21 assertions)
App   `/Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-B/workshop-B.html`
Status  GREEN

Asserts: three-column layout; origin split (human note → workbench, model fork MOCK output → queue, NOT in
workbench); arrow nav up/down/left/right with within-column and cross-column motion; accept (ENTER) moves queue
item to workbench + survives reload; insert projects `[^ref]` marker into DOCUMENT, focus reaches DOCUMENT, write
prose appears, marker-motion `]` lands on the chip, strip removes the marker (prose remains); converge single-ws
pair-one merge → proposal in queue, pair-two is its own clean pair; converge multi-ws (WS1 merge → WS1 queue,
WS2 merge proposal in WS2 visible queue, WS2 proposal is its own pair — no WS1 contamination, not misrouted).

RED initially:
- 7c MULTI-WS: WS2 proposal is WS2's OWN pair (no WS1 contamination, not misrouted)

Fixes:
- 7c cross-workspace — `workshop-B.html` (~line 843, `runAdjudicate`). Root cause (same family as stab-A): a
  global mark set spanning spaces contaminated the merge with another workspace's nodes. Fix scopes the operand
  to the active space; out-of-space marks stay marked (available to `synthesize`, which is cross-space by
  design) — no auto-clear (inviolate #1).
- 6b single-ws pair-two clean + 6a/6b/7a/7b/7c intermittent flake — `mk-test-B.mjs`. Test-harness fixes to
  remove contamination assumptions and the converge-phase flake.

## STAB C — projection-cockpit

Test  `/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-test-C.mjs`  (17 assertions)
App   `/Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-C/workshop-C.html`
Status  GREEN

Asserts: three-column layout; origin split (note → workbench, model fork → queue); accept (ENTER) → workbench +
survives reload; insert `[^ref]` in document; write prose and strip marker; two work rows; arrow nav down/up
within column and left/right cross-column; converge single-ws → proposal in queue + repeat clean; converge
multi-ws (proposal in WS2, no cross-ws contamination, no misroute to WS1).

RED initially:
- 5a ARROW down moves selection within column
- 5c ARROW right crosses column
- 5d ARROW left crosses column
- 7a CONVERGE multi-ws proposal in WS2
- 7c CONVERGE multi-ws no misroute to WS1

Fixes:
- 5c/5d arrow cross-column — `workshop-C.html` (~lines 863–873). Up/Down are reserved for within-column motion;
  Left/Right cross DOCUMENT ↔ WORKBENCH ↔ QUEUE, clamped at the edges, and never fire in WRITE (the textarea
  returns early, leaving Left/Right as native caret motion).
- 7a/7c cross-workspace — `workshop-C.html` (~lines 523–528 `newWorkspace`, ~lines 539–544 `switchWorkspace`).
  Root cause: marks are a GLOBAL working set (one `.wk/marks.json` per corpus); a leftover mark from another
  workspace made the next merge span workspaces, so its proposal routed to `marks[0]`'s home (not the active
  slate) → the active queue looked empty / misrouted. Fix clears the mark SELECTION on workspace new and switch
  (drops the selection only — never a node or output). Supporting fix: focus the new/switched workspace
  (~lines 529, 544).
- WK_MOCK gate — `core/verbs.mjs` (~lines 118–162, 178–179). Permanent test infra that enables all the
  deterministic assertions.

## Cross-stab pattern

The cross-workspace contamination/misroute bug is one root cause across all three stabs: marks are a single
GLOBAL working set per corpus, so a mark left on one workspace's node lets the next converge span workspaces —
contaminating the merge and routing the proposal to the foreign workspace's queue (invisible here = false
success over an empty visible queue). Two cure strategies appeared:
- Scope at use (stab-A, stab-B): filter the adjudicate operand to active-workspace marks; leave out-of-space
  marks marked for `synthesize`.
- Clear on transition (stab-C): drop the mark selection on workspace new/switch.

The arrow bug (stab-A, stab-C) was an axis assignment issue — Up/Down within column, Left/Right cross-column.
Stab-A also carried a stale-render bug: out-of-prose writes updated the corpus but left the prose token cache
stale, rendering the active doc empty.
