# User-Monkey Report — STAB B ("modal-buffer")

Cold-user keyboard drive of `stab-B/workshop-B.html` via Playwright (headless Chrome). Server: `PORT=8812`, fresh `mktemp -d` corpus. Driver: `.ai/tmp/mk-driver.mjs`. Real keystrokes only — no internal calls.

## Cold first screen (verbatim)

```
HUMAN
space 1            doc —            1
@
no marks — m to mark · ' to enter strip
BENCH / TREE · 0 LINES · 0 ON BENCH
empty space — press n to note a seed/root
DOCUMENT BUFFER
no active document — press N to mint one, then Enter to write
```

Footer legend (HUMAN mode), verbatim:
```
n note   m mark   p promote   d discard   e edit   i insert→doc   h hoist
N new-doc   z fold   Tab cycle   ' @-strip   u undo
Ctrl-N new-space   Ctrl-1..9 space   Ctrl-B buffers   Space AUGMENT   Enter WRITE
```

AUGMENT palette (after `Space`), verbatim:
```
c cast N   f fork   a adjudicate @   s synthesize @   t distill   l lens   Esc HUMAN
```

WRITE-NORMAL footer (after entering a doc), verbatim:
```
i/a INSERT   ] [ marker motion   x strip ref   Enter peek   >N send to N   >/< indent   . repeat   Esc HUMAN
```

**No `?`/`h` help overlay exists.** `?` is silently unbound; `h` is "hoist". The footer legend IS the entire help surface (it changes per mode). The mode tag (HUMAN/AUGMENT/WRITE) is the only persistent chrome and updates correctly.

## Spine walk (exact key sequences)

| # | Step | Keys | Expected | Happened | Result |
|---|------|------|----------|----------|--------|
| 1 | fresh workspace | (cold open) / `Ctrl-N` | empty bench to start | Cold open = empty bench (pass). `Ctrl-N` → toast "new space 2 — clean slate"; space chip flips. Within-session clean; cross-session space tags leak (see F5). | pass |
| 2 | write a seed note | `n` → type → `Enter` | note lands as a node | NOTE textarea opens with hint "Enter to commit · Shift+Enter newline · Esc cancel"; commits; toast "noted birds-a"; cursor lands on new node | pass |
| 3 | diverge into angles | `Space` `f` (fork) | several sibling angles | `fork…` pending shown immediately; ~15-30s later 3 sibling angles land as proposals under seed; returns to HUMAN; model-predicted `offers:` palette appears (antagonist/temporal/first-principles/steelman) | pass |
| 4 | operate on one angle | `ArrowDown`×n then `Space` `t` (distill) | transform the selected angle | Cursor auto-landed on first angle after fork; ArrowDown moves between angles; distill produced a child proposal; cursor follows it | pass |
| 5 | commit one angle (survive reload) | `p` then page reload | node persists | promote: proposals−1, committed+1, toast "promoted X → committed (persisted)". After `reload()`: counts identical, committed node present. Proposals ALSO persist (written to corpus). | pass |
| 6 | have a document | `N` → title → `Enter` (commit) → `Enter` (WRITE) | a writable doc | `N` opens "NEW DOCUMENT TITLE"; first Enter commits title (still HUMAN, "minted & active"); SECOND Enter enters WRITE-NORMAL. Double-Enter is unsignposted (F2). | pass (rough) |
| 7 | pull a node into the doc | (HUMAN) select node → `i` | reference marker in doc | `i` (HUMAN-mode) inserts `[^id]` chip as new doc line; toast "inserted 1 ref into my-essa"; doc line count +1 | pass |
| 8 | write prose + clean marker | `Enter` (WRITE) `i` (INSERT) type `Esc` `]` `x` | prose written, ref removed | WRITE-INSERT accepts typed prose; `]` jumps to marker chip; `x` strips it; toast "no markers remain — artifact is pure your-prose ✓" | pass |

**All 8 spine steps are completable by keyboard from the app's own affordances.** No blockers.

## Findings

### F1 — Undo of a discard fails with a 500 server error (ROUGH)
- Keys: `n` "disposable" `Enter` → `d` → `u`
- Expected: `u` restores the just-discarded node (symmetry: discard ↔ undo).
- Happened: toast "undo failed: no node: disposable-thought-izn2"; **console 500 (Internal Server Error)**.
- Contract broken: symmetry + feedback. `recordUndo` is called ONLY by `doNote` (workshop-B.html:510) and records `{type:"discard", id}` meaning "undo the note by discarding it". `doUndo` (workshop-B.html:798-801) handles `type:"discard"` by POSTing `/nodes/{id}/discard` — so when you manually `d` a node then `u`, undo re-discards an already-trashed node → server 500. There is no un-discard/restore path at all; the undo stack only ever reverses the most recent NOTE.
- Severity: rough (data is genuinely gone, error is ugly, but discard itself works and the user wasn't blocked from the spine).

### F2 — Doc creation requires a double-Enter the footer doesn't signal (ROUGH)
- Keys: `N` → (title) `Enter` → `Enter`
- Expected: footer says "Enter WRITE"; cold user presses Enter once and expects to be writing.
- Happened: first `Enter` commits the title dialog (mints doc, stays in HUMAN, toast "minted & active"). A SECOND `Enter` is needed to enter WRITE. Nothing labels the intervening title-commit step.
- Contract broken: labeling. The "Enter WRITE" legend conflates "commit title" and "enter write mode". codeRef: newDoc/openInput at workshop-B.html:571-578 (title dialog) then HUMAN `Enter` → enterWrite at workshop-B.html:880.

### F3 — Bench navigation (arrows) is undiscoverable from the footer; selection cue is near-invisible (ROUGH, partly rescued)
- Keys: `ArrowUp/Down` (move cursor), `ArrowLeft` (collapse/pop-hoist), `ArrowRight` (unfold)
- Expected: some on-screen hint for how to move between bench nodes.
- Happened: the HUMAN footer lists letters + Ctrl-combos but **never mentions arrow keys** at all (handlers at workshop-B.html:873-878). The selected row's only visual cue is background `#1a2030` (`.row.cur`, workshop-B.html:67) which is nearly identical to the base `#0e1014` — my own DOM probe failed to detect it. The clearest "which node is selected" signal is the relative line number `0`.
- Rescue: number-key ace-jump IS discoverable and functional — the bench shows relative numbers (0 = cursor, N = distance), pressing a digit shows "count N" in the modeline (a pending indicator), and `<digit><verb>` targets that row (e.g. `2` then `m` marked the node 2 rows away). So a user who reads the relative numbers can navigate/target without ever discovering arrows. codeRef: aceTarget at workshop-B.html:486-491, digit guard at :866-870.
- Severity: rough, not blocker — after fork the cursor auto-lands on the first angle (workshop-B.html:644), so step 4 is reachable even by a user who never finds arrows. The weak selection-highlight contrast compounds it.

### F4 — `Ctrl-N` "clean slate" is misleading: spaces don't isolate the persisted bench across sessions (ROUGH)
- Keys: `Ctrl-N` (new space 2), seed nodes, `Ctrl-1`/`Ctrl-2` to switch.
- Expected: each space is an isolated workspace ("clean slate" per the toast).
- Happened: in a fresh browser session, ALL nodes appear in BOTH space 1 and space 2 — switching shows the same 10-line bench. Root cause: space tags live only in localStorage (`tagSpace` → `S.spaceMap`, workshop-B.html:255), and `spaceOf` defaults untagged nodes to the active space (workshop-B.html:250-253). A new browser context has an empty `spaceMap`, so every persisted node collapses into whatever space is active. Within one continuous session it isolates correctly; across sessions the isolation evaporates.
- Contract broken: persistence (the corpus persists nodes but not their space membership). Same class as the active-doc pointer being localStorage-only (`LS.set("activeDoc")`, workshop-B.html:576).
- Severity: rough — doesn't block the spine (cold-open fresh corpus = genuinely empty), but the "clean slate" promise is false after any reload-in-new-context.

### F5 — Silent failure on unbound keys in HUMAN mode (COSMETIC)
- Keys: `q` (or any unbound key)
- Expected: at minimum a no-op; ideally a hint.
- Happened: nothing — no toast, no change (the default case at workshop-B.html:894 returns without feedback). `?` (the conventional help key) is among these silent no-ops. Most users won't notice, but pressing `?` expecting help and getting nothing is a small cold-user stumble.
- Severity: cosmetic.

### Positive: feedback contracts that work well
- AUGMENT prerequisites are guarded with clear toasts: `a` (adjudicate) with no marks → "adjudicate needs 2+ marks (m to mark)".
- `p` on an already-committed node → "already committed — only proposals promote" (warn).
- Note undo works: `n` then `u` → "undid note (discarded …)".
- Mark is a clean toggle (mark ↔ unmark, workshop-B.html:516).
- Edit (`e`) opens textarea pre-filled with the label; `Esc` → "cancelled".
- Marker strip end-state toast "no markers remain — artifact is pure your-prose ✓" is delightful and confirms the doc is clean.

## Console errors
- `Failed to load resource: 404 (Not Found)` — on every load. Source: browser auto-requests `/favicon.ico`; server has no favicon route (catch-all 404 at server.mjs:163). Confirmed `curl /favicon.ico` → 404. COSMETIC.
- `Failed to load resource: 500 (Internal Server Error)` — only when undoing a discard (F1). The server-side `/nodes/{id}/discard` errors on an already-gone node. ROUGH (tied to F1).

## Overall usability verdict

**USABLE WITH ROUGH EDGES.** A determined cold user can complete all 8 spine steps using only the app's own on-screen affordances — the per-mode footer legends are accurate for the keys they list, the mode tag always reflects state, and the model verbs (fork/distill) work with good pending feedback and never lock the user. The discriminator that keeps navigation from being a blocker: after fork the cursor auto-lands on the first angle, and ace-jump via the visible relative line-numbers gives a discoverable targeting path even though arrow keys are never advertised. The roughness is concentrated in: (F1) a broken+500-erroring undo-after-discard with no restore path, (F2) the unsignposted double-Enter to start writing, (F3) arrow nav being unadvertised with a near-invisible selection highlight, and (F4) the false "clean slate" promise of new-space because space membership is localStorage-only. None block the spine; all four would frustrate a real user on second contact.
