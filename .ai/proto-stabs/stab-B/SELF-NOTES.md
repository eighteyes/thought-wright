<!--
  name: SELF-NOTES.md
  description: Stab B ("modal-buffer") builder self-report — thesis recap, per-spine-step status, working/partial/stubbed
               registers, the exact run command, an inviolate-by-inviolate audit, a graveyard audit, and the full keyboard map.
  responsibilities:
    - Tell the truth about what works by keyboard (verified through a real Chrome keyboard walk, not just curl)
    - Mark every front-end invention vs every real-route-backed behavior honestly
    - Be the document a re-running judge reads first
-->

# Stab B — SELF-NOTES (the modal-buffer)

## Thesis recap

Vim's **grammar** (modal; operator + count + motion; operator-pending; marked-set operands; dot-repeat), with
vim's **hjkl layout dropped** — the user is on Colemak. Three modes, deliberately crossed:

- **HUMAN** — hand engine, immediate, no model. Arrows move, digits ace-jump/count, letters verb.
- **AUGMENT** — the model door, entered by `Space`. Output **always** lands on the bench as proposals — never into a document.
- **WRITE** — the document buffer + marker protocol, split into **NORMAL** / **INSERT** submodes (so `] [ > < x` are
  live commands in NORMAL and literal prose in INSERT).

The bench is a **linear buffer** of ephemeral proposal nodes addressed by relative-number ace-jump. Documents are
**buffers in a buffer-list** (`Ctrl-B`); the document body's text order **IS** the projection path. Marks are a single
visible operand **register** (`@`-strip) in mark-order with space-prefix badges. The marker protocol is keyboard-walked,
not searched: `]`/`[` motion + `x` strip replace vim `/\[^` and `$EDITOR`. Fluency rides composition + ace-jump, not
home-row memory. Bet everything on the small orthogonal composable grammar (inviolate #5).

## How verification was done

The spine was verified two ways. (1) Every backing route exercised via curl (note→proposal→promote→reload, document
create + label round-trip, the `/structure` fork model call). (2) **The page itself driven by REAL keyboard events
through headless Chrome** (`playwright-core` + system Chrome) — the script is `.ai/tmp/stabB-smoke.mjs`. That run pressed
the actual keys for all 8 steps, asserted DOM state after each, captured console errors, then **reloaded the page and
confirmed the promoted node + active document survived**. A second walk (`.ai/tmp/stabB-send.mjs`) verified `>N` send and
`2>` indent by keyboard. The only console error across both walks was a benign `/favicon.ico` 404 (browser auto-request,
unrelated to the app). `bootOk` and the spine statuses below are observed behavior, not read code.

## Per-spine-step status (verified by keyboard walk)

Step   Keys   Status   Backing / proof
1. new workspace (clean slate)   `Ctrl-N`   working   [FRONT-END] active space → lowest unused number; chip flipped to 2 in the walk; no file until note
2. note → seed/root (unmarked)   `n`, type, `Enter`   working   [BACKED] `POST /nodes`; bench gained 1 committed row
3. cast/fork → N ephemeral angles on bench   `Space 2c`   working   [BACKED] `POST /structure`(fork schema) → `POST /proposals` per result; 2 proposals landed
4. ephemeral nodes carry full verb grammar   `m` on a proposal (then `Space a/t/f`)   working   [BACKED] proposals are ordinary `status:proposal` nodes; mark landed it in the `@`-strip
5. promote → committed subnode (persists)   `p`   working   [BACKED] `POST /nodes/:id/promote`; committed rows = 2; **survived reload** (the hard anchor)
6. a document exists   `N`, type, `Enter`   working   [BACKED node persist / FRONT-END `kind:document` convention]; `ml-doc` showed the title
7. insert a node as `[^id]`   `i`   working   [FRONT-END marker / BACKED body persist via `/label`]; 1 ref chip appeared in the doc
8. write: metabolize + strip   `Enter`(WRITE) `]` `i`…`Esc` `]` `x`   working   [FRONT-END marker mechanics / BACKED `/label`]; prose present, ref chips → 0 (zero-marker proof)

All 8: **working by keyboard.**

## Working / partial / stubbed

**Working (verified by keyboard or by exercised route):**
- Modal grammar: HUMAN / AUGMENT / WRITE-NORMAL / WRITE-INSERT switching (`Space` / `Esc` / `Enter` / `i`/`a`).
- Bench as a relative-numbered linear buffer; arrow motion; `<digits>`+verb ace-jump; tree depth render; fold (`z`), `←`/`→` collapse/expand.
- note (`n`), mark (`m`), promote (`p`), discard (`d`), edit (`e`) — all on real routes.
- `@`-strip operand register with space-prefix badges; `'` enters the strip to reorder/unmark.
- AUGMENT verbs landing on the bench as proposals: cast (`<n>c`), fork (`f`), adjudicate (`a`, 2+ marks), synthesize (`s`, cross-space marks), distill (`t`), lens (`l`+letter).
- Result detail pane (sections) + suggest[] HUD after an augment.
- Documents: new (`N`), buffer-line switch (`Ctrl-B` + digit/arrows), active-doc persisted per space to localStorage.
- Marker protocol in WRITE: insert (`i`) writes `[^id]`; `]`/`[` marker motion; `x` strip (with zero-marker completion signal); peek (`Enter`/`Space`); WRITE-INSERT literal prose incl. `] [ > < x`.
- `>N` send (fires on keystroke, flips `[>N]`→`[<N]`) and `>`/`<` indent operators (leading count = levels) — verified by keyboard.
- Workspaces: `Ctrl-1..9` switch, `Ctrl-N` new — client-side space partition in localStorage.
- Undo (`u`) of last note; dot-repeat (`.`) of last augment/shift/send/strip; Tab sibling cycle; hoist (`h`) bounded view with `←`/`Esc` pop.
- Persistence: every node a real `.md` file; promoted node + document survive a full page reload (asserted in the walk).

**Partial:**
- **cast** rides the `fork` schema under the hood (core has no dedicated `cast` verb) and slices to the requested count. It produces N divergent angles correctly, but it is fork's prompt, not a distinct cast prompt — honestly cast-via-fork, not a native cast.
- **synthesize** uses the `adjudicate` schema over cross-space marks (correct cross-space operand handling; the model prompt is adjudicate's, not a distinct synthesize prompt).
- **lens** maps a letter (a/t/e/s/f) to a fixed angle name and runs the generic verb under that name; it does not yet read the model's `suggest[]`/`predict` to offer the *specific* lens dynamically — the angle set is a small fixed menu, not model-predicted per node.
- **undo** covers only the last `note` (re-discards it). Other hand-acts are not on the undo stack.
- **WRITE-INSERT editing** is append/backspace-at-end only — there is no intra-line caret movement (typing always appends to the current line's tail). Adequate for the metabolize loop; not a full text editor.
- **predict (`POST /predict`)** is wired in the API helper but not yet auto-offered on idle into the HUD; `suggest[]` from `/structure` is the live offer surface.

**Stubbed / simulated (named honestly, all [FRONT-END] per SUBSTRATE-API.md "NOT SUPPORTED"):**
- **Workspaces** — no substrate entity. Space membership is a localStorage `id→space` map, **decoupled** from persistence: a committed node with no map entry defaults to the active space, so a promoted node always reappears after reload even in a clean browser. The clean-slate act writes no file.
- **Documents / projection** — a document is a `kind:document` node whose body IS the buffer; projection order is the literal `[^id]` sequence in the body. No first-class document/projection entity exists.
- **The marker protocol** (`[^id]`/`[>N]`/`[<N]`) — purely a front-end writing-surface concern; stored as literal text in the body, round-tripped through `/label`.
- **`[>N]` send target** — flips to a `[<N]` backlink chip in-buffer; it does not yet actually mint a node in the target space (the send is recorded as provenance text, not a cross-space write). The keystroke + flip + undo all work; the cross-space delivery is the stub.
- **hoist** — pure front-end view state (no persistence; none needed).

## Exact run command

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-B
PORT=8789 WK_CORPUS=/Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-B/corpus node server.mjs
```
Then open **http://localhost:8789/** (must be served, not `file://`). Keyboard-only from there.
(The server serves `workshop-B.html` at `GET /`; `node_modules` is symlinked to proto's; model auth is local, no API key.)

## Inviolate-by-inviolate self-audit

1. **Machine offers; human disposes.** HONORED. Every model output is a `status:proposal` node on the bench (via `POST /proposals`). Nothing commits through inaction — the only path to committed is the explicit `p` (promote / `strike`). AUGMENT is a deliberately crossed mode (`Space`); no default move fires on idle; no auto-apply, no timeout. `predict` is offer-only and is not even auto-fired yet.
2. **No tidy-gate.** HONORED. You start by `n` (note) into an empty space — no schema, template, or tagging required before any transform. cast/fork/distill run on a raw note immediately.
3. **The operation lives in the graph.** HONORED. Verbs act on bench/buffer nodes in place; results land as nodes on the bench. There is no chat sidebar, no scrollback, no paste-box. The result-detail pane is a transient read-only peek of the proposal that already exists as a node, not a chat log.
4. **Corpus persists outside the session.** HONORED. Every node is a real `.md` file via the corpus routes; promoted node + document **verified to survive a full page reload** in the keyboard walk. No in-memory-only state holds thought — localStorage holds only the front-end-invented partition (space/active-doc), and it is decoupled so it can never hide a persisted node.
5. **Skill ceiling uncapped.** HONORED. The interface is a small orthogonal composable grammar (operator + count + motion + marked-set + dot-repeat) — a novice uses single verbs, an expert composes `3c`, `2>`, `@`-set adjudicate, ace-jump, `.`-repeat. No single think-for-me button; the HUD is a fading offer surface, not a load-bearing menu. The same model produces visibly different reasoning depending on how the operator composes marks and verbs.

**Anti-shapes:** no command palette is load-bearing (the HUD is a fading hint strip; all action is keys). No chat box. `predict` never acts. No fake merge — adjudicate/synthesize name the crux and reconcile (the core's adjudicate prompt explicitly refuses concatenation), landing as a proposal you must promote. No mouse path is load-bearing (the entire walk ran on key events; no hover/drag/onclick is required). No tidy-gate. No prediction sliding into action.

## Graveyard self-audit (re-introduced NONE of the 4 rejected shapes)

- **Everything-is-a-fractal** — NOT reintroduced. Structure is not self-similar: there are three distinct KINDS (workspace / node / document) as landmarks, but one uniform ACTION grammar. The bench is a flat buffer, not infinitely-nested containers.
- **Node-as-workspace** — NOT reintroduced. `hoist` (`h`) is a bounded VIEW op within a subtree (`←`/`Esc` pops out); it never mints a workspace. A new workspace is the distinct `Ctrl-N` act on a clean slate.
- **Detached document** — NOT reintroduced. A document is a `kind:document` node living in a space (a big note attached to the workspace); it is not a free-floating surface. Its refs project across nodes via `[^id]`.
- **AI-fills-the-flesh** — NOT reintroduced (this is the load-bearing one). Model output NEVER writes into the document buffer. cast/fork/adjudicate/synthesize/distill/lens all land on the **bench** as proposals; the only path into a document is two deliberate hand-acts — `p` (promote) then `i` (insert as a `[^id]` guidepost) — and the human metabolizes + strips the marker so the finished artifact contains zero markers and zero AI words. Verified: after strip, ref chips → 0, the prose is the human's.

## Full keyboard map

**Mode switching:**
- `Space` — HUMAN → AUGMENT (next letter is a model verb)
- `Esc` — any → HUMAN; cancels operator-pending; in WRITE-INSERT → WRITE-NORMAL; in WRITE-NORMAL → HUMAN
- `Enter` (on a document, in HUMAN) — → WRITE-NORMAL
- `Esc` (in WRITE) — saves + leaves to HUMAN

**HUMAN (hand engine):**
- `↑`/`↓` — move cursor item-to-item · `←`/`→` — collapse/expand subtree (`←` at hoist-root pops hoist)
- `<digits>` then a verb — ace-jump: address the item N rows away, then run the verb
- `n` note · `m` mark · `'` enter @-strip (reorder/unmark) · `p` promote · `d` discard · `e` edit
- `h` hoist · `i` insert (project cursor/@ node into active doc as `[^id]`) · `N` new document
- `Ctrl-B` buffer-line (switch active doc) · `Ctrl-1..9` switch space · `Ctrl-N` new space
- `u` undo last note · `.` dot-repeat last operator · `Tab` cycle siblings · `z` fold/expand

**AUGMENT (model door; output lands on the bench):**
- `<count>c` cast N angles · `<count>f` fork · `a` adjudicate @-set (2+) · `s` synthesize @ across spaces
- `t` distill · `l` then letter (a/t/e/s/f) lens · `.` re-run last verb · `Esc` → HUMAN

**WRITE-NORMAL (command keys live, no literal text):**
- `i`/`a` → WRITE-INSERT · `↑`/`↓` move line · `]`/`[` next/prev marker motion
- `x` strip the `[^id]` guidepost at cursor · `Enter`/`Space` peek the referenced node (`Esc` closes)
- `>` then trailing digit N — send line to space N (`[>N]`→`[<N]`, fires on keystroke)
- `<count>>` / `<count><` — indent line deeper/shallower (leading count = levels) · `.` dot-repeat · `Esc` → HUMAN

**WRITE-INSERT (every keystroke literal, including `] [ > < x`):**
- any character — literal prose · `Enter` — new line (same indent) · `Backspace` — delete · `Esc` → WRITE-NORMAL
