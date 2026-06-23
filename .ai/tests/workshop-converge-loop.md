<!--
  workshop-converge-loop.md
  Consolidated converge-loop (clear → add×2 → mark → merge) state across the three stab web apps.
  Responsibilities: record per-app loop verdict, the clear-advertise fix, the changes made, and residuals.
-->

# Workshop Converge Loop — Hardening Result

Date: 2026-06-08

The converge loop is: **clear marks → add two distinct thoughts → mark both → merge (real adjudication) → repeat with no contamination**. It was hardened and cold-verified by headless-Chrome keyboard drives on all three stab web apps. The single gap going in was that the human-invoked clear-all of the mark set was either missing (A, B) or unadvertised (C); that is now closed in all three.

Stabs:
- A — [stab-A/workshop-A.html](file:///Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-A/workshop-A.html) (spatial-canvas)
- B — [stab-B/workshop-B.html](file:///Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-B/workshop-B.html) (modal-buffer)
- C — [stab-C/workshop-C.html](file:///Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-C/workshop-C.html) (projection-cockpit)

## Headline

All three: **loop flows end-to-end by keyboard, clear is now advertised, add/mark/merge are clean, and the loop repeats with zero cross-run contamination.** Merge is REAL adjudication (a model-reconciled crux+resolution body), never concatenation. The inviolate that matters here held in every stab: **merge does NOT auto-clear marks — the human's clear at the top of each run is the only reset.** Machine never acts through inaction.

## Per-app state

Stab	Clear key	Clear advertised?	add / mark / merge clean?	Repeatable, no contamination?	Merge real?
A (spatial-canvas)	`M` (Shift+M), both modes	yes — footer (HUMAN + AUGMENT) AND help overlay (dedicated "Converge loop" line)	yes	yes	yes (1254–1335 char crux body; run-2 names its own pair)
B (modal-buffer)	`C` (capital C), HUMAN	yes — persistent footer (#hud) AND `?` overlay, both from VERB_HUD source	yes	yes	yes (1236 chars both runs, distinct per topic)
C (projection-cockpit)	`M`, BENCH focus	yes — now on the HUD BENCH line (was the lone gap: key worked but was unadvertised)	yes	yes	yes (run-1 1235 chars, fresh loop 1182 chars "Who owns the graph")

**Clear is human-invoked only in all three** — verified absent from the promote and augment-fire paths (inviolate #1 intact). DELETE /marks → `C.clearMarks()` is wired server-side in every stab (A server.mjs:171, B:171, C:163).

## Mechanics per app

- **A** — clear `M` (mirrored HUMAN/AUGMENT, code-identical). Add: `A` seeds a distinct sibling ROOT (help-overlay only); note that the footer's `a` makes the second note a CHILD of the focus, but children and siblings are both markable/mergeable so the loop completes either way. Mark `m` toggles, `@N` indicator is the contamination probe. Merge: `Space` then `j` (adjudicate, n-ary, marks-based). Two seeded roots stack vertically; ArrowUp/Down navigate.
- **B** — clear `C` (no collision: AUGMENT keys are lowercase). Add `n` mints a root seed, `Enter` commits. Mark `m` toggles cursor node into the @-set. Merge: `Space` then `a` (adjudicate, guarded "needs 2+ marks") → one `kind:'merge' schema:'adjudicate'` proposal whose parents are the exact marked pair.
- **C** — clear `M` (DELETE /marks, /marks=[] after every run). Add `n` notes a seed/root. Mark `m` via POST /marks/:id. Merge: `Space` then `a` = adjudicate over the marked set; HUD now reads `a adj(marks)` so the mark→merge link is legible.

## What changed

**A** (most work — clear-all did not exist before):
- Added `api.marksClear()` (DELETE /marks) + server route + `C.clearMarks()`.
- Added `clearMarks()` handler — HUMAN-invoked clear-all (the loop's reset step); flash "marks cleared — N un-marked (@0) · operand set reset".
- Bound `M` in both the HUMAN and AUGMENT keydown branches (reset reachable from either mode).
- Advertised "M clear marks" in both footers (HUMAN + AUGMENT) and added "M clear all marks" plus a dedicated "Converge loop" line to the help overlay.
- Sharpened two misleading no-ops (insertRef and adjudicate) to point at the new clear key when marks shadow the focus.

**B** (clear was missing, rest already worked):
- Added a generic DELETE helper alongside getJSON/post.
- Added `doClearMarks()` — human-invoked clear-all; empty→"no marks to clear", with marks→"cleared N marks".
- Bound capital `C` in the HUMAN key switch.
- Advertised the clear in `VERB_HUD.HUMAN` as `["C","clear @"]` — drives both the footer and the `?` overlay from one source.

**C** (key existed and worked; only the advertisement was missing):
- Added `M clear-marks` to the HUD BENCH-line keymap — brings the existing human-invoked clear to parity with every other bench key. No code path changed.

## Residual / caveats

- **A, B — none.** Loop is clean both ways, repeated twice with no contamination, no regressions.
- **C — one observational caveat, not a product defect:** in the second run the merged body TEXT was *inferred* rather than directly read, due to a created-sort tiebreak in the observation query (two same-second proposals). Realness was directly verified on run-1 and on a fresh verify loop; run-2's distinct second proposal was confirmed via "proposals on bench: 2" and marks-at-fire = exactly 2. This is a test-harness observation limitation, not a loop bug.
- **Out of scope for this loop (tracked elsewhere):** C still carries three pane/focus residuals from the earlier user-monkey pass — Esc does not exit WRITE, typed doc text lacks an auto-newline, and the cold-landing hint points at `D` instead of `\`. None touch the converge loop. See [user-monkey-stabs-summary.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/tests/user-monkey-stabs-summary.md).

## Scope note

This is a three-way bake-off, not a down-select — all three stabs stay runnable. The clear-loop hardening is the same recipe applied to three diverged HTMLs (clear-all + advertise + keep it human-invoked), plus the shared DELETE /marks route already present in every server.mjs.
