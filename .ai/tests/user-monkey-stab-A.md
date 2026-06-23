# User-Monkey Gap Report — STAB A ("spatial-canvas")

Cold user, no source/design knowledge. Drove the real keyboard input path through headless Chrome (Playwright) against a fresh cold corpus on an isolated server (PORT=8811). Keys were discovered only from the app's own on-screen hints; source was read only AFTER driving, to map surprises to file:line.

App: `/Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-A/workshop-A.html` + `server.mjs`

---

## Cold first screen (verbatim)

Three column headers across the top, an empty canvas, a mode chip, and a one-line footer:

```
▌TREE — COMMITTED GRAPH        ▌BENCH — EPHEMERAL PROPOSALS        DOCUMENT — ON-PLANE COLUMN▐
[HUMAN] [TREE]   ws 1/1 Workspace 1 · @0 marked
Space augment · w write · a note · i edit · m mark · p promote · o hoist · D doc · I insert · Ctrl+n ws
```

The footer is the ENTIRE affordance map. There is no help overlay. `?` and `h` do nothing (silent no-ops — both fall through to `else return`, html:1006). After crossing into AUGMENT (Space) the footer changes to:

```
AUGMENT · palette · Esc cancels
1 premortem · 2 steelman · 3 drill-down · 4 distill · 5 decompose · 6 meta4
1-9 suggest · f fork · c cast · j adjudicate · s synthesize · Esc
```

---

## Spine walk (exact key sequences)

```
Step  Goal                         Keys                                  Result
1     fresh workspace              (default ws 1/1 — present cold)        PASS (Ctrl+n makes a 2nd, see F1)
2     write a thought (seed)       a → type text → Enter                  PASS  "noted → <slug>"
3     diverge into angles          Space → f                             PASS  3 FORK proposals on BENCH (~16s model call)
4     operate on one angle         ArrowRight (select) → Space → 2        PASS  steelman → DETAIL proposal w/ 4 facets
5     commit one angle (survive)   p  → [reload page]                     PASS  "promoted → committed subnode (persisted)"; node present in TREE after reload
6     have a document              D → type title → Enter                 PASS  "document minted → <slug>"; DOC card in DOCUMENT column
7     pull a node as a reference   (focus committed node) → I             PASS  "inserted 1 [^id] guidepost"; ▸chip appears in doc
8     write prose + clean marker   w → type prose;  (caret onto chip) S    PROSE PASS; cleanup CONFUSING (see F2 — labeled `S` types first, needs caret-on-chip)
```

Every spine step is completable by keyboard. No BLOCKERs. The roughness is concentrated in modal-prompt feedback and stale PROSE-mode labels.

---

## Findings

### F1 — modal text-prompts (`Ctrl+n`/`D`/`a`) keep capturing keys, and the footer keeps showing command hints, so fast/serial typing diverts into the wrong field — ROUGH (feedback)
- Repro: from cold, press `Ctrl+n`, then immediately type a thought and Enter. Expected: a new clean workspace, then my thought becomes a seed. Actual: `Ctrl+n` opened the "new workspace name (clean slate):" prompt; my entire typed thought (incl. the leading `a`) became the WORKSPACE TITLE — reload showed `ws 1/2 aShould we migrate t`. The seed was never created. Same trap with `D` ("new document title:") swallowing a following `I`.
- IMPORTANT CORRECTION (verified by screenshot `mk-A-s1-newws.png`): the prompt is NOT subtle — it is a large, cyan-bordered modal box just above the footer with a visible labeled input ("new workspace name (clean slate):"). A human looking at the screen sees it clearly. The defect is narrower: the prompt overlay sits directly above the still-active command FOOTER (the footer does not dim or change to "typing into field…"), so a user who continues issuing commands without re-reading the screen diverts keys into the field. Mixed-signal feedback, not an invisible prompt.
- Contract: feedback. The input correctly captures Enter/Escape and is focused (guard at html:942; handlers html:927-929). The prompt label IS rendered (`openPrompt` sets `promptQ.textContent` + class `on`, html:925).
- file:line: `workshop-A.html:925-926` (openPrompt/closePrompt), `:896` (newWorkspace prompt), `:577` (newDoc prompt), `:133` (`#prompt` overlay markup), `:419-422` (footer text not updated while a prompt is open).

### F2 — In PROSE, the footer-labeled `S strip` types a literal "S" unless the caret is sitting ON the chip; and the labeled jump key `n` is dead (real jump is `Tab`) — ROUGH
- Repro (cold): enter a doc, `w` to enter PROSE, press `S` (footer says "S strip"). Expected: the reference marker chip is removed. Actual: `S` is typed as the literal letter "S" into the prose. `n` (footer "n jump") also types "n". Pressing them repeatedly accretes "SnSnS…".
- Root cause: in PROSE "every printable key must TYPE" (html:956-957, :966). Strip fires ONLY when the caret is already parked ON a chip (`onChip`, html:955,963). The footer (html:422) and the entry flash (html:795) were NOT updated for this redesign — they still say "n/N jump chip" and "n jump · S strip" with no mention that the caret must be on the chip. The `n` key was replaced by `Tab` (html:961, "replaces vim n/N") but `Tab` is advertised nowhere on screen.
- DISCOVERABILITY (verified cold, NOT via source — `mk-A-arrow2.mjs`): a cold user's natural recovery WORKS. After `S` typed a literal, pressing `ArrowLeft` to move the caret left twice lands it on the chip, and `S` then strips it: status "stripped — ◆ section clear (marker-free)", chip gone. So step-8 cleanup is reachable from on-screen affordances alone (arrow-keys for caret + the real "S strip" label) — it is NOT undiscoverable, hence ROUGH not BLOCKER. The friction: the labeled key fails on first press with zero hint that the caret must be on the chip, and the `Tab` accelerator is undocumented.
- file:line: `workshop-A.html:422` (stale footer template — `n/N`, no "caret on chip"), `:795` (stale entry flash), `:961` (Tab is the real jump, unadvertised), `:963` (S strips only `onChip`), `:959-960` (ArrowLeft/Right move the caret — the working recovery), `:843` (stripChip).

### F3 — Guidepost badge counter is stale after strip — COSMETIC
- Repro: strip the only chip (`Tab` then `S`) → flash says "◆ section clear (marker-free)", but the doc badge still reads "◇ 1 GUIDEPOST".
- Contract: feedback/consistency. The badge counts inserted refs (html:386) and isn't decremented when a chip is stripped from prose tokens.
- file:line: `workshop-A.html:386` (badge from `gp` guidepost count) vs `:843` stripChip (mutates proseTokens only).

### F4 — `p promote` has no symmetric inverse; only `x discard` (trash), which is asymmetric — ROUGH
- Repro: promote a bench proposal (`p`) → it becomes a committed TREE node. There is no key to demote/un-commit it back to the bench. The only removal is `x` → "discarded → trash (recoverable)", which deletes rather than reverses.
- Contract: symmetry. The task's toggle baseline expects do-X to have an undo. Promote's "undo" is destruction, not reversal. (Mark IS properly symmetric — see below.)
- file:line: `workshop-A.html:999` (`p`→promote), `:1000` (`x`→discard); no demote handler exists. Server has `/promote` (strike) but no inverse route (`server.mjs:127`).

### F5 — Verb keys are silent no-ops in the wrong mode (no "press Space first" hint) — ROUGH
- Repro: in HUMAN mode press `f`, `c`, `j`, `s` (the AUGMENT verbs). Expected: either run, or a hint. Actual: nothing — status line unchanged, no feedback. They only work after `Space` (AUGMENT). Same for AUGMENT-mode `a`/`p`/`D` etc.
- Contract: feedback. A determined user can find the right mode, but silent failure on a labeled-looking action is a discoverability tax.
- file:line: `workshop-A.html:1007-1013` (AUGMENT branch) / `:994-1006` (HUMAN branch) — both end in `else return` with no flash.

### F6 — No on-screen selection cursor in DOM text; selection IS visible as a border highlight (screenshot-only) — COSMETIC / not a real defect
- The focused node is rendered with a brighter cyan border (visible in screenshots, e.g. `mk-A-step4-nav-bench.png`, `mk-A-s5-reload.png`). It is invisible to `innerText`/`activeElement` (focus lives in app state, not a DOM input — `activeElement` stays BODY). A human sees it fine; this was a harness artifact, not a user-facing gap. Logged only to record it was checked.

### Positive contracts verified
- Mark toggle is symmetric: `m` → "marked @ (1)", `m` again → "unmarked (0)". (html:998 toggleMark)
- Promote persistence is REAL: after `p` then a full `page.reload()`, the committed node is still in TREE (verified, not just status text). (html:999 → server `/promote` strike, `server.mjs:127`)
- Fork produces exactly 3 distinct framings per `f` (earlier "6" was test-pollution from re-running scripts against one persistent server-side corpus, not an app bug).
- `a` note prompt and `g` go-to prompt are clearly labeled in the overlay; the modal input correctly captures Enter/Escape (html:927-929).

---

## Console errors

```
Failed to load resource: the server responded with a status of 404 (Not Found)
```
- One 404 on load. Source: the server has no `/favicon.ico` route, so the browser's automatic favicon request hits the catch-all 404 (`server.mjs:163`). Harmless. COSMETIC.
- No other console errors, no pageerrors, no failed app requests across the entire walk.

---

## Usability verdict: USABLE (with rough edges)

A determined cold user CAN complete all 8 spine steps by keyboard using only the app's own hints — the footer is a genuine, accurate affordance map for the HUMAN and AUGMENT surfaces, and the core thesis path (seed → fork into angles → operate → commit-that-survives-reload → doc → insert-ref → prose) all works end to end. Nothing is a blocker.

What drags it from "good" to "usable-with-friction":
1. The **modal prompts** (F1) keep capturing keys while the footer keeps showing command hints, so serial/fast typing diverts a seed into the wrong field. The prompt itself is a prominent modal (not invisible) — the issue is the un-dimmed footer giving a conflicting "keep typing commands" signal.
2. **PROSE marker cleanup is mislabeled** (F2): the footer says press `S` to strip, but `S` types a literal "S" until the caret is on the chip — with no hint that's required, and the labeled jump key `n` is dead (`Tab` is the real one, advertised nowhere). It is still RECOVERABLE cold (arrow the caret onto the chip, then `S` strips), so not a blocker, but the last spine step fails on first attempt.
3. **Silent no-ops** for wrong-mode verbs (F5) and the **missing promote inverse** (F4) violate the feedback/symmetry baselines the task probes for.

Fixing F1 (dim/replace the footer while a prompt is open) and F2 (update the PROSE footer to "arrow onto a chip, then S strips · Tab jumps") would move this to comfortably usable.
