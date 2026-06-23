# User-Monkey Fixes Applied — Consolidated Result

Mechanical usability fixes were applied to all three stab apps (spatial-canvas, modal-buffer, projection-cockpit) and cold re-verified on isolated servers and fresh corpora. All three: `smokeOk: true`, `spineOk: true`, `usableNow: true`, **zero regressions**. Source reports: [user-monkey-stab-A.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/tests/user-monkey-stab-A.md), [-B.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/tests/user-monkey-stab-B.md), [-C.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/tests/user-monkey-stab-C.md). Prior cross-app analysis: [user-monkey-stabs-summary.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/tests/user-monkey-stabs-summary.md).

One fix-check failed verification (Stab C arrow motion); two items were deliberately deferred to design-judgment and are being handled separately.

## Per-app — what landed

**Stab A (spatial-canvas)** — 6 items, all green, no regressions.
- Added `GET /favicon.ico` → 204 (favicon request no longer 404s). [landed]
- `?` opens a help HUD listing keys (newly ported from C). [landed]
- Arrow-key motion advertised in footer/HUD + selection contrast raised. [landed]
- Footer dims/replaces command hints while a modal title/name prompt is open (A-F1 — stops a serial typist diverting the seed into the title field). [already-done — confirmed]
- "press Space first" hint flashes on a dead/un-armed labeled AUGMENT-verb press (A-F5). [already-done — confirmed]
- PROSE footer label points at the real marker-cleanup path (A-F2). [already-done — confirmed]

**Stab B (modal-buffer)** — 6 of 7 actioned (one intentionally skipped), all green, no regressions.
- Added `GET /favicon.ico` → 204. [landed]
- `?` opens a help HUD (ported from C's question-mark HUD). [landed]
- "press Space first" hint flashes on a dead/unbound labeled-verb press (B-F5). [landed]
- Undo-after-discard no longer 500s — the only data-loss item across all three is closed (B headline). [already-done — confirmed]
- Double-Enter-to-start-writing is signposted (B-F2). [already-done — confirmed]
- Arrow-key motion advertised in footer + selection contrast raised. [already-done — confirmed]
- **Skipped (by instruction):** did NOT touch space-membership / `localStorage` persistence (B-F4) — that is a design-judgment item, see below.

**Stab C (projection-cockpit)** — 6 items, 5 green, **1 failed verification**, no regressions.
- Added `GET /favicon.ico` → 204. [landed]
- Esc exits WRITE mode back to outline/doc so verb keys act again (closes the C residual where the textarea trapped focus). [landed]
- Typed doc text auto-newlines so a new paragraph no longer jams onto preceding content. [landed]
- Cold-landing DOC hint now points at the `\` write path instead of the dead-end `D` switcher. [landed]
- BENCH headline: typing prose no longer silently detonates bench verbs. [landed]
- "press Space first" hint flashes when a bench transform is pressed un-armed. [already-done — confirmed]

## Fix that failed verification

**Stab C — "arrow motion advertised + selection visible": FAIL.** This was a green pass in A and B but did not verify in C on the cold re-run. C's other checks (favicon, `?` HUD, Esc-exits-WRITE, auto-newline, DOC hint, bench-prose, press-Space nudge) all passed; the spine still completes and the app is `usableNow: true`, so this is residual friction at the motion/selection layer, not a blocker. **Remains open — needs a re-fix on C: advertise arrow keys and raise the selection-row contrast (the same recipe that passed in A and B).**

## What remains

- **Stab C arrow-motion / selection-visibility fix** — failed verification, must be re-applied to C (see above). The only open mechanical item.
- **Two design-judgment items — handled separately, noted here only:**
  - Promote/discard reversibility (A-F4 wants a demote inverse for `p`; C calls one-way commit deliberate per inviolate #1). Touches inviolate #1.
  - Space-membership / active-doc persistence (B-F4 — space tags + active-doc pointer live only in `localStorage`). Deliberately skipped in the B fix pass. Touches inviolate #4.
