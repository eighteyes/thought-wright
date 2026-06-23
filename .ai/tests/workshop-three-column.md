<!--
  workshop-three-column.md — consolidated result of rebuilding all three stab web apps onto the
  DOCUMENT | WORKBENCH | QUEUE three-column model and cold-verifying the chain.
  Responsibilities:
    - Per-app: how each idiom expresses the shared three-column shell (from the rebuilt HTMLs)
    - Per-app: new-flow + preserve-list pass/fail, with honest scope on what was actually verified here
    - Surface the one open regression (C cross-workspace mark contamination) needing another pass
    - Carry the remaining-work list (A/B full-chain cold-verify, C re-verify after fix)
-->

# Workshop Three-Column Rebuild — Consolidated Result

Date: 2026-06-08

The three stab web apps were rebuilt onto the user-decided three-column shell —
**DOCUMENT (left) | WORKBENCH (middle) | QUEUE (right)** — with right→left flow
(LLM output → QUEUE → accept → WORKBENCH → insert → DOCUMENT → write+strip), each in its
own idiom. Spec: [three-column-model.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/input/three-column-model.md).

Stabs:
- A — [stab-A/workshop-A.html](file:///Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-A/workshop-A.html) (spatial-canvas)
- B — [stab-B/workshop-B.html](file:///Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-B/workshop-B.html) (modal-buffer)
- C — [stab-C/workshop-C.html](file:///Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-C/workshop-C.html) (projection-cockpit)

## Verification scope (read this first)

All three rebuilt HTMLs carry the three columns (DOCUMENT|WORKBENCH|QUEUE confirmed in source).
The full cold-drive of the whole chain (new flow + every preserve-list item) was **provided to this
step for STAB C only** — A and B were rebuilt in parallel but their structured three-column
cold-verify blocks were not handed to this consolidation. So:

- **C** — full data: rebuild smoke + 8-item preserve self-check + the new-flow check matrix.
- **A, B** — idiom described from the **rebuilt** HTML. The **converge-loop** preserve item was
  verified-clean by a headless-Chrome drive, but that drive
  ([workshop-converge-loop.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/tests/workshop-converge-loop.md),
  mtime 20:47) **predates the final rebuilt HTMLs** (A 21:47, B 21:44, C 21:52) — it ran on a
  pre-final state, NOT the HTML reported here. It was also **single-workspace only** (clear→add2→
  merge→repeat), so it is the same drive that pronounced C "clean" yet MISSED C's cross-workspace
  regression. Treat "converge clean" as: not evidence the rebuilt A/B converge loop holds in the
  multi-workspace case. The **rest of the three-column chain is unverified at this step.** Not
  asserted green — see Remaining.

The cross-workspace-mark regression class that C just failed (below) is **unaudited on A and B**.
A is the most exposed of the three: its spatial idiom makes cross-workspace marks load-bearing
(edge-satellite `[<N]` provenance, Q2 in its RESOLUTION) — the exact failure class.

## Per-app rebuild — how each idiom expresses the shell

**A — spatial-canvas.** The columns are now fixed in the viewport (no longer a free 2D plane), but
A's spatial flavor lives WITHIN each column: depth=y / sibling-fan micro-layout, plus an animated
landing when a card arrives in the QUEUE (verb output) or the WORKBENCH (accept). Three
deliberately-crossed modes kept: HUMAN (hand) · AUGMENT (model) · PROSE (write surface, verb keys
and model calls INERT). Origin split: `a` note → WORKBENCH directly; fork/cast/adjudicate/distill →
QUEUE. Flow: ENTER accepts the focused queue item → WORKBENCH (promote) → `I` inserts a `[^ref]` →
DOCUMENT → write+strip. A is the only stab with the **demote** inverse (`POST /nodes/:id/demote`,
symmetric with accept/promote).

**B — modal-buffer.** Vim's GRAMMAR (modal, operator+count+motion, marked-set operands, dot-repeat)
DROPPED of vim's hjkl LAYOUT for a Colemak/arrows user — the modal grammar DRIVES the three columns:
`←/→` move column focus, `↑/↓` move within the focused column, letters verb on the focused item.
QUEUE = ephemeral proposals (◦, status:proposal) where every model output lands; WORKBENCH =
committed (●); DOCUMENT projects workbench nodes via `[^id]` + prose. WRITE buffer has NORMAL/INSERT
submodes, marker chips, `]`/`[` motion, `x` strip, `>`/`<` send/indent. Origin split: HUMAN note →
WORKBENCH; model verbs → QUEUE. Space MEMBERSHIP is an owned corpus field (`node.space`, written
server-side, survives a fresh session); only VIEW pointers held in localStorage.

**C — projection-cockpit.** DOCUMENT is the linear deliverable; WORKBENCH the kept supply; QUEUE the
accept-gate for machine offers. `Tab` cycles DOCUMENT → WORKBENCH → QUEUE. Marker protocol
(`[^id]` guidepost / `[>N]` send / `[<N]` backlink) is web-native (textarea WRITE state + parsed
OUTLINE state, no vim). `insert` = a `[^id]` REFERENCE only, never AI content; guideposts counter →
the structural completion signal. Accept is HUMAN-invoked (ENTER on the focused queue item).

## New flow + preserve-list — pass/fail

**C (full data — allGreen=false, 1 regression).** Rebuild smoke: smokeOk=true, columns=true,
flowWired=true. New-flow matrix all pass: layout three columns render; verb output lands in QUEUE;
ENTER accepts the focused queue item → WORKBENCH; insert projects a workbench node into DOCUMENT;
write prose + strip `[^ref]`; discard evaporates a queue item. Origin split passes (human add/note →
WORKBENCH; model → QUEUE). Preserve self-check 8/8 reported ok: 8-step spine, converge loop,
persistence (accept/promote survives reload), demote inverse (marked N/A for C), favicon.ico route,
`?` help HUD, advertised arrow motion + visible selection, press-Space-first nudge.

**One regression on C — CROSS-WORKSPACE MARK CONTAMINATION (needs another pass).** `S.marks` is a
GLOBAL server-side set (`GET /marks`), never workspace-scoped, and `g w` (new workspace) does not
clear it. `Space a` fires adjudicate over the ENTIRE global mark set and parents the resulting
proposal on `sourceIds[0] = S.marks[0]` (workshop-C.html:729,881). When `marks[0]` is a node from a
DIFFERENT workspace, the proposal's `membershipOf()` resolves to that other workspace, so the offer
lands in the OTHER workspace's QUEUE and is INVISIBLE in the active one (refresh filter
workshop-C.html:308,321). The model still runs and the success path executes — the flash falsely
reports `adjudicate → 1 in QUEUE — Enter accepts` while the active QUEUE stays empty.
Repro on a fresh server: `ws 'one'` mark2+merge populates queue (works); then `g w` `ws 'two'`, mark
2 fresh nodes, `Space a` → QUEUE stays empty (proposal misrouted to ws 'one'). Workaround proving the
root cause: pressing `M` (clear-marks, which clears the global set) before each merge makes the
converge loop pass twice cleanly. Net: the converge loop is correct WITHIN one workspace, but a cold
user who marks in one workspace then switches to another and merges without clearing gets silent
model-output loss plus a misleading success message — violates "no leftover-mark contamination" in
the multi-workspace case and the spirit of inviolate #1 (output must be visible to dispose of).

**A (idiom + converge-loop verified on a PRE-rebuild drive; full three-column chain not verified at
this step).** Converge loop verified clean by a drive that predates the final rebuilt HTML and is
single-workspace only (so not evidence the rebuilt multi-workspace loop holds). New flow + the
remaining preserve items
(8-step spine on the new column layout, accept/promote persistence, demote inverse, mechanical fixes)
are NOT asserted green here — no three-column cold-verify block was provided. The cross-workspace
mark-contamination class (the regression C failed) is UNAUDITED on A, and A is the most exposed stab
to it (cross-workspace edge-satellite marks are load-bearing in its design). Needs a pass.

**B (idiom + converge-loop verified on a PRE-rebuild drive; full three-column chain not verified at
this step).** Converge loop verified clean by a drive that predates the final rebuilt HTML and is
single-workspace only (so not evidence the rebuilt multi-workspace loop holds). New flow + remaining
preserve items not asserted
green here — no three-column cold-verify block was provided. B carries `node.space` as an owned
server-side membership field, so its cross-workspace exposure differs from C/A, but it is still
UNAUDITED here. Needs a pass.

## Remaining (needs another pass)

1. **Fix C cross-workspace mark contamination, then re-verify.** Scope `S.marks` per workspace, OR
   clear marks on `g w` / workspace switch, OR refuse `Space a` when the mark set spans workspaces.
   Re-run the multi-workspace converge repro after the fix.
2. **Cold-verify A's full three-column chain** — priority on cross-workspace mark routing (A is the
   most exposed: edge-satellite `[<N]` marks are load-bearing). Also the new-flow matrix, persistence
   across reload, and the demote inverse on the new column layout.
3. **Cold-verify B's full three-column chain** — new-flow matrix, persistence (including the
   `node.space` membership field surviving a fresh session), and cross-workspace mark behavior.

## Scope note

Three-way bake-off, not a down-select — all three stabs stay runnable. The rebuild applied one shell
(three columns + right→left flow + origin split) to three diverged HTMLs in their own idiom.
