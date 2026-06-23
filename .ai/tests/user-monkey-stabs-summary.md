# User-Monkey Stabs — Consolidated Summary

Three stab web apps (spatial-canvas, modal-buffer, projection-cockpit) were each cold-user-monkeyed via headless-Chrome keyboard drives on isolated servers and fresh corpora, then fix-passed and re-verified. Source: [user-monkey-stab-A.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/tests/user-monkey-stab-A.md), [-B.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/tests/user-monkey-stab-B.md), [-C.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/tests/user-monkey-stab-C.md).

All three were **already USABLE before the fix pass** — every reported finding was ROUGH or COSMETIC, **zero hard blockers in any app**. The before→after story is "usable-but-rough → usable-and-less-rough," not "broken → fixed." Each completed all 8 spine steps (seed → fork into angles → operate → promote-survives-reload → mint doc → insert reference chip → write prose → strip the marker) by keyboard using only the app's own on-screen hints.

## Per-app before → after

Stab   Before verdict   Findings fixed   Usable now   Headline issue
A (spatial-canvas)   USABLE (with rough edges)   5   yes   Footer keeps showing command hints while a modal prompt captures keys, so a serial typist diverts the seed into the title field (F1).
B (modal-buffer)   USABLE WITH ROUGH EDGES   4   yes   Undo-after-discard throws a 500 with no restore path — the only data-loss item across all three (F1).
C (projection-cockpit)   USABLE   3   yes   Typing prose on the BENCH pane silently detonates bench verbs instead of writing — the verdict's "worst of all" (ROUGH-1).

**`Findings fixed` counts the items in each report's blockers-fixed array** — these were rough/cosmetic findings, not hard blockers (no app had one). All three remain `usableNow: true`.

**Asymmetry worth naming:** A and B both report `still broken: []`. **C reports three residuals** that survived its fix pass (all friction, not blockers, spine still completes):
- Esc does NOT exit WRITE — the textarea traps focus and subsequent verb keys (Space/d/p) get typed as text. Only `\` exits, unsignposted.
- Typed document text jams onto preceding content with no auto-newline (`# ideashello doc`).
- Cold-landing hint reads "(NO DOCUMENT — D TO CREATE)" but D opens a document-switcher dead-end; the real write path is `\`. Hint should say "`\` to write."

So post-fix, A and B are clean; C still carries a small backlog at the pane/focus boundary.

## Cross-cutting issues (shared substrate or shared-pattern defects)

These recur across apps and are worth fixing on a shared recipe. **Precision on "fix once":** only `server.mjs` (favicon) and `core/` are literally shared code now — one edit there hits all three. The three HTMLs have diverged (59k / 54k / 46k), so UI-pattern fixes are the **same recipe applied 3×**, not a single edit.

- **Favicon 404 catch-all — ALL 3 — true shared-code defect.** Verified identical: every `server.mjs` lacks a `/favicon.ico` route, so the browser's auto-request hits the catch-all `json(res, 404, …)` at `server.mjs:163`. One route added to each `server.mjs` (or the shared scaffold) silences it everywhere.
- **Silent failure on wrong-mode / un-armed verb press, no "press Space first" nudge — A (F5), C (ROUGH-2), + B's unbound-key silence (F5).** Pressing an AUGMENT verb in HUMAN mode (or a bench transform without the Space arm) does nothing — no flash, no hint. Same recipe: emit a "press Space first" flash on a dead labeled-verb keypress.
- **Motion keys advertised nowhere + near-invisible selection highlight — ALL 3.** No footer/HUD mentions arrow keys; selection is discovered only by trying arrows. B quantifies the contrast problem: selected row `#1a2030` vs base `#0e1014` is nearly invisible. Recipe: advertise arrows and raise the selection-row contrast.
- **Naming/title prompt does not capture focus → next keystroke poured into the field — A (F1), C (COSMETIC-1).** `Ctrl+n`/`D`/`g w` open a labeled modal, but the footer keeps showing command hints, so a fast/serial typist diverts a seed (or the next intended key) into the title field. Recipe: dim/replace the footer while a prompt is open.
- **`?` help is dead — A (F6), B (F5); C HAS A WORKING HUD.** `?` is a silent no-op in A and B (the natural first cold-user move). **C's `?`-toggled HUD is the reference implementation — port it to A and B.**

**Candidate cross-cut, NOT confirmed all-three:** B's localStorage-only space-membership leak (F4) — space tags and the active-doc pointer live only in `localStorage`, so a fresh browser context collapses all persisted nodes into the active space ("clean slate" is false across sessions). Confirmed in B only; A and C also have workspaces but their reports don't say whether they share it. Worth checking in A/C before treating as shared. This touches inviolate #4 (corpus persists outside the session) — see design-judgment bucket.

## Recommendation — keep all three runnable; harden the shared substrate

This is a three-way bake-off, not a down-select. **Do not pick a winner.** All three stay `usableNow: true`; the cross-cutting fixes harden the shared substrate regardless of which direction eventually wins. Two buckets:

**Drive yourself (clean mechanical work, no design call needed):**
1. Add a `/favicon.ico` route to the shared server scaffold (the one literal fix-once).
2. Emit a "press Space first" flash on dead/wrong-mode labeled-verb keypresses (A, C; recipe also fits B).
3. Advertise arrow-key motion in the footer/HUD and raise selection-row contrast (all 3).
4. Dim/replace the footer while a modal prompt is open (A, C).
5. Port C's working `?` HUD to A and B.
6. Close C's three residuals: make Esc exit WRITE, auto-newline typed doc text, and fix the cold-landing hint to point at `\` instead of D.

**Needs design judgment (do NOT implement unilaterally — these touch the inviolates):**
- **Promote/discard reversibility.** A (F4) wants a demote inverse for `p`; C explicitly calls one-way commit "by design" per inviolate #1 (*machine offers, human disposes — commit is deliberate*). Adding a demote would contradict that inviolate. Surface as a question: is an un-commit path wanted, or is one-way deliberate?
- **Space membership / active-doc persistence (B-F4).** Moving space tags from `localStorage` into the corpus would make "clean slate" honest across sessions, but it changes what the corpus owns — inviolate #4 territory. Decide what belongs in the persisted corpus vs. the browser before fixing.
