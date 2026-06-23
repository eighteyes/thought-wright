# User-Monkey Report — STAB C ("projection-cockpit")

Cold drive of `workshop-C.html` via Playwright + headless Chrome. Fresh cold corpus
(`WK_CORPUS=$(mktemp -d)`), isolated server on PORT 8813. Driver pushed only KEYS; no
internal functions or API routes called to "simulate" a user. Keys discovered from the
app's own on-screen hints (HUD via `?`). Source read only AFTER driving, to map surprises.

Date: 2026-06-07 · Server: `.ai/proto-stabs/stab-C/server.mjs` · App: `workshop-C.html`

---

## Cold first screen (verbatim)

Two panes — DOC (left) and BENCH (right) — with a top status bar and a footer HUD.

```
mode  HUMAN
focus BENCH
doc   OUTLINE
ws    — (g w to create)
no workspace yet — press g then w to create a clean slate

DOC
(NO DOCUMENT — D TO CREATE)
OUTLINE
empty document — Tab to BENCH, select a node, press i to project it here as a [^id] guidepost.
✓ no guideposts — metabolized
\\ toggle write/outline · Tab → bench

BENCH
WORKSPACE
no workspace — press g then w to create a clean slate.
```

Footer HUD (revealed by `?`, verbatim):

```
OFFERS (PRESS TO INVOKE — NEVER FIRES ON ITS OWN)
no offers yet — run a transform or select material
BENCH: n note  m mark  p promote  x discard  i/I insert  h hoist
     · Space then f fork  a adj  d distill  c cast  y synth
Tab pane  g then w new-ws / 1-9 switch-ws · ? hud
```

`?` toggles the HUD (symmetric open/close — verified). There is no separate `h`/`help`
overlay; `h` on the bench is "hoist". Motion keys are NOT listed anywhere in the HUD.

---

## Spine walk (exact key sequences)

```
Step                              Keys                              Result
1 fresh workspace                 g w → type name → Enter           PASS  workspace created; doc auto-created
2 seed note                       n → type thought → Enter          PASS  "noted"; ● committed node on bench
3 diverge (fork)                  ArrowDown(select) Space f          PASS  3 ◦ proposal framings (~24s model call)
4 operate on an angle (distill)   ArrowDown(select fork) Space d     PASS  new ◦ distill proposal (~18s)
5 commit so it survives reload    select ◦ → p → reload → g 1        PASS  ◦→● ; survives full page reload
6 have a document                 (auto from step 1)  /  Tab D ...   PASS  doc auto-exists; D adds more
7 pull node into doc              Tab→BENCH select node → i          PASS  "[^id] as sibling"; guideposts: 1
8 write prose + clean up marker   Tab(DOC) \\ (WRITE) type / Bksp    PASS  Backspace over [^id] strips token
```

All 8 steps are completable by keyboard from the app's own affordances. No BLOCKERS.

Selection: **only ArrowUp/ArrowDown move selection** — `j`/`k` do nothing (verified).
The user is on Colemak, so vim-letter motion is correctly absent, but no motion key is
hinted anywhere; selection is discovered only by trying arrows. Selected row = class
`bench-row ... sel`; `●` = committed, `◦` = proposal (uncommitted).

---

## Findings (classified)

### ROUGH-1 — Typing prose on the wrong pane silently detonates bench verbs
- Tried: from BENCH focus, pressed `\\` then typed "Caching trades freshness for speed."
- Expected: enter the document and type prose (the footer under the doc pane literally
  reads `\\ toggle write/outline`).
- Happened: `\\` did nothing (it only toggles WRITE when `focus===DOC`). The typed prose
  was eaten as bench keystrokes — `i` fired "insert [^id]", `h` fired HOIST ("HOISTED ▸
  ESC POPS"), `a/c/d` armed nothing but consumed keys. Document was never written; bench
  state was mangled.
- Contract broken: labeling + scope. The `\\ toggle write/outline` hint renders in the
  DOC pane footer even while focus is BENCH, but `\\` is a no-op there. A user who reads
  the on-screen hint and starts typing destroys their bench instead of writing prose.
- Repro: from BENCH focus press `\\`, then type any sentence containing i/h/a/d.
- file:line: `workshop-C.html:818` (`\\` only handled in `if (S.focus==="DOC")`),
  `workshop-C.html:138` (static `doc-hint` shows `\\ toggle write/outline` regardless of
  focus), `workshop-C.html:801-815` (BENCH handler swallows letter keys with no guard).
- Severity: ROUGH (recoverable once you learn Tab-then-`\\`, but the label actively
  misleads and the failure is destructive + silent).

### ROUGH-2 — Bench transform verbs are silent no-ops without `Space` (no "arm first" hint)
- Tried: on the bench, pressed `f`, `a`, `d`, `y`, `c` directly (without Space).
- Expected: either run the transform, or a hint like "press Space first to enter AUGMENT".
- Happened: nothing. No flash, no mode change, no feedback at all.
- Contract broken: feedback. The HUD writes "Space then f fork …" but a user who presses
  `f` expecting fork gets pure silence — no nudge toward the Space gesture.
- Repro: fresh bench, select a node, press `f`.
- file:line: `workshop-C.html:801-815` — BENCH HUMAN handler has no case for f/a/d/c/y, so
  they fall through to a bare `return` with no `flash()`. (They ARE handled after `Space`
  arms AUGMENT mode.)
- Severity: ROUGH.

### ROUGH-3 — New-document (`D`) is invisible/dead from BENCH focus
- Tried: pressed `D` while focus was BENCH (the cold screen says "(NO DOCUMENT — D TO
  CREATE)").
- Expected: a new-document prompt.
- Happened: silent no-op from BENCH. `D` is only handled in DOC·OUTLINE focus
  (`workshop-C.html:828`), where it correctly opens the name prompt and creates the doc
  (verified: "document 'second memo' created & active"). The cold hint doesn't say you
  must first `Tab` into the DOC pane.
- Contract broken: labeling + discoverability. The only place the "(NO DOCUMENT — D TO
  CREATE)" text appears is the DOC pane, but the key only works once focus is moved INTO
  that pane, which the hint doesn't state.
- Mitigant: step 6 of the spine is satisfied for free — `g w` (createWorkspace) auto-
  creates a document (`workshop-C.html:446`), so a doc always exists after step 1. `D` is
  only for *additional* docs. So this never blocks the spine.
- file:line: `workshop-C.html:828` (D only in DOC·OUTLINE), `workshop-C.html:446` (doc
  auto-created with workspace), cold-screen text in DOC pane (`workshop-C.html` render).
- Severity: ROUGH (misleading label; functionally non-blocking).

### COSMETIC-1 — Workspace-name prompt swallows the next intended key
- Tried (first attempt): `g w` then immediately `n` to add a note.
- Happened: `g w` opens a "NEW WORKSPACE — name your clean slate" text input. The `n` was
  typed as the first character of the workspace name, and subsequent typing appended,
  creating a workspace literally named "nShould we cache the model responses?".
- Contract broken: mode feedback. The naming modal is easy to miss in the status soup; a
  user who treats `g w` as fire-and-forget pollutes the workspace name. (Recovered by
  naming the workspace then Enter, then `n`.)
- file:line: `workshop-C.html:441` (`createWorkspace` → `ask(...)` modal). The leftover
  mis-named workspace persisted in the corpus across the session ("2:nShould we ca…").
- Severity: COSMETIC (user error, but the modal could be more prominent).

### COSMETIC-2 — `GET /favicon.ico` → 404 on every load
- Console error on every page: `Failed to load resource: 404 (Not Found)`.
- Cause: no favicon; server catch-all returns 404 (`server.mjs:163`). Confirmed via
  `curl /favicon.ico → 404`. Harmless.
- Severity: COSMETIC.

---

## Toggle / symmetry tests

```
Test                                          Result
Space (arm AUGMENT) → Esc (cancel)            PASS  returns to HUMAN, model never fires
\\ WRITE → \\ OUTLINE                          PASS  symmetric
? HUD on → ? HUD off                           PASS  symmetric
Tab BENCH → Tab DOC                            PASS  focus toggles
p on a committed node                          GOOD FEEDBACK  "only proposals promote (already committed)"
promote (p)                                    ONE-WAY  no un-promote/demote (by design: commit is deliberate)
discard (x) → Esc                              IRREVERSIBLE  "discarded — evaporated"; Esc does not undo
Backspace over [^id] token                     PASS  strips whole token; "marker stripped — your words now carry it"
```

Promote and discard are intentionally one-way (matches "machine offers, human disposes";
discard = trash). Worth a user's awareness but not a contract violation.

**Discard scope (verified in isolation):** `x` removes EXACTLY the selected node — not
more. An earlier ambiguous count drop (6→4 in a corpus polluted by the ROUGH-1 fumble)
was an artifact of an active hoist + an accidental insert, not discard deleting two nodes.
Re-ran on a fresh corpus with 3 plain notes: select middle, `x` → 3→2, alpha+gamma kept.
`discardSel` discards a single id (`workshop-C.html:496`).

**Persistence model (grounds step 5's PASS):** persistence is universal, not caused by
promote — every node is corpus-backed (inviolate #4), so after reload BOTH the committed
node AND the un-promoted `◦` proposals survive identically. Promote only flips *status*
(`◦`→`●`, `workshop-C.html:489`); proposals stay until an explicit `x`. So "commit so it
survives reload" really means "promote marks it kept" — survival itself is free.

---

## Console errors

- `Failed to load resource: the server responded with a status of 404 (Not Found)` —
  favicon only (COSMETIC-2). No page errors, no request failures on the real flows.

---

## Overall usability verdict: USABLE

A determined cold user can complete the entire 8-step spine using only the app's own
on-screen hints — no step is a BLOCKER. The model verbs (fork/distill) work and return
real framings; promote genuinely survives a page reload (the load-bearing assertion);
the project→write→metabolize loop (`i` → `\\` → Backspace-strip) is well-built and gives
excellent inline feedback ("marker stripped — your words now carry it").

The cost is three ROUGH edges around the **pane/focus boundary**: the write affordance
(`\\`) and the doc verbs (`D`) advertise themselves in the DOC pane footer but only work
once focus is moved INTO that pane, and from BENCH the same keys silently fail — worst of
all, typing prose on the bench detonates verbs (ROUGH-1) instead of giving any error.
Bench transforms also fail silently without the `Space` arm (ROUGH-2). All three are
labeling/feedback problems, not capability gaps: add focus-aware hints and a "press Space
/ Tab to DOC first" nudge and the experience goes from "usable once you learn the focus
model" to "obvious cold."
