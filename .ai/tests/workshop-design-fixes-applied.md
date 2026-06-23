# Workshop Design Fixes Applied — Consolidated Result

The two deferred design-judgment items from the user-monkey round were resolved and applied, then cold-verified on all three stab apps. **Promote/demote reversibility** (A-F4) was implemented as `A`-only: a demote inverse for `p`, symmetric and guarded. **Space-membership persistence** (B-F4) was reworked across **all three** apps via a hybrid model — membership moved out of `localStorage` and the node `loc`, so it survives across sessions and is no longer a transient-state leak. Stab C also re-applied the arrow-motion / selection-visibility fix that had failed in the prior round. All three: `smokeOk: true`, `spineOk: true`, `usableNow: true`. **No data-loss, no inviolate violations, no crashes** — the only findings are two non-blocking WATCH POINTs on A and one discoverability/timing note on C.

Prior round (mechanical fixes): [user-monkey-fixes-applied.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/tests/user-monkey-fixes-applied.md).

## Per-app — what landed

**Stab A (spatial-canvas)** — 2 items, both done, smoke + spine green.
- **DEMOTE INVERSE (A only)** — promote now has a symmetric inverse. The app-specific demote check passed: symmetry holds, the move is advertised, and it is guarded (blocked where it should be). [landed]
- **HYBRID PERSISTENCE (all 3)** — space-membership moved out of `loc`; the persistence hard test passed (a seed partition survives a fresh session) and back-compat passed (a node lacking a reachable workspace still resolves via its parent edge, no vanish, no crash). [landed]
- Persistence OK: yes. Regressions: 2 WATCH POINTs (below), no inviolate violations.

**Stab B (modal-buffer)** — 1 item, done, smoke + spine green.
- **HYBRID PERSISTENCE** — space-membership moved out of `localStorage`. Persistence hard test passed (discriminating version — non-collapse across a fresh session); back-compat passed (nodes lacking a membership field still resolve). [landed]
- Persistence OK: yes. Regressions: none.

**Stab C (projection-cockpit)** — 2 items, both done, smoke + spine green.
- **ARROW MOTION + SELECTION VISIBILITY (re-applied)** — the fix that FAILED verification last round now passes. Functional arrow motion works and the selected row shows a visible highlight; the app-specific arrows check passed strictly. [landed]
- **HYBRID PERSISTENCE** — space-membership moved out of `localStorage`. Persistence hard test passed (non-collapse across frames); back-compat passed. [landed]
- Persistence OK: yes. Regressions: 1 discoverability note + 1 timing note (below), no inviolate violations.

## Persistence hard-test + back-compat — outcome

All three apps PASS both. The hybrid model holds: a partition/membership set created in one session survives a fresh session (hard test), and pre-existing nodes that lack the new membership field resolve correctly through the parent edge — no node vanishes, nothing crashes (back-compat). This closes B-F4, the deliberately-skipped persistence item, on **all three** apps rather than just B.

## Demote symmetry / guard — outcome (A only)

PASS. The promote/demote inverse on A is symmetric (demote undoes promote), advertised (the move is surfaced to the user), and guarded (blocked where it must not apply). This closes A-F4. Note: demote was scoped to A only — C's one-way commit remains deliberate per inviolate #1, and was not changed.

## Stab C arrows — outcome

PASS (strict). Arrow navigation is functional and the selected row is visibly highlighted. This recovers the one mechanical item that failed verification in the prior round. One residual discoverability gap remains (see below) — motion works, but advertising it cold is weak.

## Failures / regressions

No failures. No inviolate violations. No data loss. No crashes. Three non-blocking findings:

**A — MARKS HIJACK FOCUS + no keyboard clear-all (WATCH POINT, intrinsic).** `adjudicate`/`cast`/`synthesize`/`insertRef` use `ids = marks.size ? [...marks] : [curId()]`, so marks silently override the focused node, and `strike`/`promote` do NOT clear marks. The canonical sequence fork → mark 2 branches → adjudicate → promote result → `I`-insert strands the user at `insertRef`: both fork-marks are still proposals (filtered out), and `I` gives the misleading "insert: focus a committed node (or mark a set)" no-op even though a committed node is focused. Marks persist to `.wk/marks.json` across sessions and there is no advertised keyboard clear-all (only per-node `m` toggle). The spine completes by keyboard only after each mark is manually un-toggled. Real UX trap, not a crash — does not violate an inviolate.

**A — UNSTABLE WORKSPACE ORDERING (WATCH POINT).** Boot/refresh sort workspaces by `created` (date-only, no time) then `id.localeCompare`. Same-day workspaces tie-break alphabetically by id, so a newly-created workspace (e.g. `space-two-...`) can sort before the original `Workspace 1` and become `workspaces[0]` — which is both the fresh-session LANDING space and the `defaultWs()` back-compat target. No node vanishes and nothing crashes (membership resolves via the parent edge, independent of ordering), so no inviolate is violated, but the landing/default space is non-deterministic across same-day workspaces.

**C — Arrow advertisement gated behind `?` HUD (discoverability, non-blocking).** Functional motion + visible highlight both pass strictly, but the only persistent on-screen pointer to arrow navigation is the boot flash ("ready — Tab switches panes · ? for keys"), which auto-clears after ~2600ms. The persistent chrome (top-bar pills, DOC footer "Tab → DOC to write") never mentions arrows or `?`, and the bench pane has no footer. A cold user past the first ~3 seconds has no persistent path to discover arrow navigation.

**C — Marking-after-model-call timing (minor, non-blocking).** In the multi-step spine driver, two `m` presses initially read `marks=0` because the keypresses raced an in-flight model refresh; `distill` silently fell back to single-node selection so the step still passed. On a clean fresh corpus this fully resolved (marks=2, both rows show ◆, adjudicate produced a real proposal). No product bug — a timing sensitivity: marking immediately after a model call lands can miss if state is mid-refresh.

## What remains

- **A — clear marks on commit, or add a keyboard clear-all + sharpen the `I` no-op message.** The marks-hijack WATCH POINT is the realest residual UX trap; it strands the canonical spine until marks are hand-cleared.
- **A — stable workspace ordering.** Tie-break same-day workspaces by a real timestamp (or insertion order) so the landing/default space is deterministic.
- **C — persistent arrow/`?` advertisement.** Surface arrows or the `?` hint in the persistent chrome (top bar or pane footers, including the bench pane) so motion is discoverable past the boot flash.
- **C — guard marking against in-flight model refresh** (or re-apply marks after a refresh settles) to remove the timing sensitivity. Minor.
