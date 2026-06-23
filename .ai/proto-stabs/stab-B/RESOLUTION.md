<!--
name: RESOLUTION.md
description: Stab B ("modal-buffer") design resolution for The Workshop — concrete, fully-committed decisions a builder implements. Vim-native modal operator grammar reconciled to a Colemak/arrow user; the bench is a linear buffer; documents are switchable buffers; the marker protocol lives browser-native with no $EDITOR shell-out.
responsibilities:
  - Resolve all 5 open questions in the modal-buffer voice, diverging hard from a spatial/canvas reading
  - Specify the web-native marker protocol ([^id] / [>N] / [<N]) with keyboard-only edit mechanics and a strip keystroke
  - Give the full keyboard map (every gesture -> key, no mouse, no hjkl) and the Colemak/arrows reconciliation
  - Pin exactly how each of the 8 spine steps is reachable by keyboard, labelling each as backed-by-a-real-route vs front-end-invention
  - Name the bets this stab makes that the spatial and prose-first interpretations will not
-->

# Stab B — Design Resolution: the modal-buffer

> *Thesis: modal-buffer (vim-native). The web render of the deferred north-star TUI. A modal operator grammar — HUMAN / AUGMENT / WRITE, switched deliberately. The bench is a **linear buffer** of ephemeral nodes you operate on with **operator + count + motion**. Marks (@) build operand sets. The document is a **buffer** you write in with the marker protocol inline. Minimal chrome, maximal keyboard expressiveness, relative-number ace-jump addressing plus stable ids.*

This is a decisions document, not code. Each decision is labelled:

- **[BACKED]** — rides a real route in SUBSTRATE-API.md. Buildable today, persists.
- **[FRONT-END]** — front-end invention layered on real routes (workspaces, documents, the marker protocol, hoist all have NO substrate backing per SUBSTRATE-API.md "NOT SUPPORTED"). Simulated with node metadata convention; named honestly.

---

## 0. The one reconciliation that shapes everything: Colemak + arrows, not hjkl

Project CLAUDE.md is explicit: **the user is on Colemak; motion is arrow keys; verbs are mnemonic letters.** A naive "vim-native" stab reaches for `hjkl` and dies on contact with that constraint. So this stab keeps **vim's *grammar*** (modal, composable `operator + count + motion`, operator-pending, marked-set operands, dot-repeat) and **drops vim's *home-row layout***.

The fluency gradient — the thing a practitioner gets visibly better at over a lifetime (inviolate #5) — comes from **composition and ace-jump addressing**, NOT from `hjkl` muscle memory. Concretely:

- **Motion** = arrow keys (line-to-line, item-to-item) + **relative-number ace-jump** (every visible buffer line carries a relative number; `c3↑` = cast on the item 3 above; the number IS the motion).
- **Verbs** = mnemonic letters (`c`ast, `f`ork, `a`djudicate, `m`ark, `p`romote, `d`iscard, `n`ote, `i`nsert, `w`rite).
- **Count** = a leading digit string, exactly like vim (`3c` = cast producing 3 angles).
- **Operand** = the cursor item by default; the **marked set `@`** when marks exist (operating on `@` is a held mode you toggle, see §Keyboard map).

> This is decision #1 and it is load-bearing: every keybinding below obeys "arrows move, letters verb, digits count, ace-jump addresses." No binding requires `hjkl`, no binding requires a chord that fights Colemak's letter positions for the *motion* role.

---

## 1. The substrate the buffer sits on (what is real)

Real and used as-is: **nodes, proposals, `strike`(promote), `discard`, `marks`** — and `POST /structure` / `POST /predict` as the model door. **[BACKED]**

Simulated by metadata convention (no route exists) **[FRONT-END]**:

- **workspace** → a `space` field written into node frontmatter (`kind`/`schema` are already free-form per the terminology map, so a `space:` key is a legal convention). A workspace "exists" when ≥1 node carries its `space`. `Ctrl-1..9` filters `GET /nodes` client-side by `space`. The clean-slate act mints no file — it sets the *active space number* in front-end state; the first `note` in it writes the first node carrying that `space`.
- **document** → a single node with `kind:document`, whose **body IS the buffer text** (prose + inline markers). It persists through the ordinary node routes (`POST /nodes` to create, `POST /nodes/:id/label` to save its evolving text). Projection order lives *in the body* as the literal sequence of `[^id]` tokens — no separate ordered-list structure needed, because **the document buffer's text order IS the projection path.** This is the cleanest possible document model and it falls straight out of "the document is a buffer."
- **bench** → `GET /inbox` (all `status:proposal`) filtered to the active `space`, rendered as a **linear, relative-numbered buffer**. A per-node queue = the bench filtered to `parent == focused node`.
- **hoist** → pure front-end view state (set a `hoistRoot`; the buffer shows only that subtree). No persistence, none needed.

---

## 2. The five open questions — resolved in the modal-buffer voice

### Q1 — `synthesize`/`cast` output: bench, or straight into a document?

**Resolution: ALWAYS lands on the bench as ephemeral proposal nodes. Never straight into a document. No exception.** **[BACKED]** (`POST /proposals`).

The bet: in a modal editor you never let a verb write into the buffer you are *authoring* — that is the editor equivalent of a macro silently editing your manuscript. The document is a buffer the human writes; a model verb dropping text into it is exactly **AI-fills-the-flesh** (graveyard) and violates inviolate #1 (commit-through-inaction). So `cast`/`synthesize`/`adjudicate`/`fork` outputs are proposals on the bench, full stop. The path into a document is always the two deliberate hand-acts: **promote** (proposal → committed node) then **insert** (project that node as a `[^id]` guidepost). Two gestures, two affirmations, zero auto-flow.

Cross-space synthesize is the same shape: `mark` across spaces 1+2, `s`ynthesize → the result lands on the bench **of the active space at synthesize-time** (the space your cursor is in), carrying `parents:[both source ids]`. You then promote+insert what earns a place. The highest-ceiling move (#5) still costs exactly two dispositions — no shortcut, because the shortcut is the anti-shape.

### Q2 — cross-space marks: how shown on a bench they did not originate in?

**Resolution: the mark set `@` is a single global ordered buffer, rendered in its own one-line strip above the bench. Each marked item shows a `space-prefix` badge: `@1·ab2` `@2·cd4`.** **[BACKED]** (`GET /marks` is already global/cross-space.)

The bet: marks are not decorations scattered on items in place (a spatial stab would highlight the node where it sits). In a modal-buffer they are an **operand register** — like vim's yank register made visible. So they live in **one line you can read at a glance**, in mark-order (the order you marked them, which is the order they feed the verb's `inputs[]`). The space-prefix (`1·`, `2·`) tells you provenance without leaving the active space, and a foreign-space mark renders **dimmed** in the body bench if it happens to be visible, but its authoritative home is the `@`-strip. Press `'` (apostrophe, the vim mark sigil) to jump the cursor into the `@`-strip and reorder/unmark; arrows reorder, `m` toggles off. The strip survives a `Ctrl-N` space switch — staying visible across the switch is the whole point of cross-space synthesis.

### Q3 — insert / heading granularity: a number is a flattened slot — how is "child vs sibling" expressed at the insert point?

**Resolution: insert lands the `[^id]` at the cursor with the depth of the *line above it*, then you express child-vs-sibling with the indent operators `>` and `<` — relative shift, never a depth-picker.** **[FRONT-END]** (depth is a marker-line attribute the front-end parses; the substrate stores raw body text).

The bet: this is the most vim-native answer available and it is the one a spatial stab cannot give. There is **no "pick a parent" modal, no tree-picker, no slot menu.** When you `insert`, the guidepost line inherits the depth of the preceding line (the obvious default — siblings of what you just placed). Then:

- `>` shifts the current marker line one level **deeper** (makes it a child of the line above).
- `<` shifts it one level **shallower** (makes it a sibling of the line above's parent).
- A **count composes**: `2>` shifts two levels. Operating on the `@`-set or a count of lines shifts a run together (`3>` on three selected lines).
- `.` (dot) repeats the last shift — you reshape an outline at speed.

Depth renders as literal leading indentation in the document buffer; the parser reads indentation back into the projected node's depth (the design's "an inserted slot carries its depth"). Child-vs-sibling is therefore a **continuous, repeatable operator**, not a one-shot decision baked at insert — you place fast and reshape fast. That IS the fluency gradient for outlining.

### Q4 — `[>N]` granularity: send the marked line, or the block to the next blank line?

**Resolution: `[>N]` is an operator that takes a text-object. Default is **linewise** (the current line). A **count or a paragraph object extends it**: `>2` on a line sends that line to space 2; `>2` with the cursor on a paragraph after pressing the paragraph-object key sends the block to the next blank line; `3>2` sends three lines.** **[FRONT-END]** (marker semantics are a front-end writing-surface concern per SUBSTRATE-API.md).

The bet: vim's defining move is **operator + text-object**, so `[>N]` is not "always line" or "always block" — it is an operator whose *extent* you compose, exactly like `dd` vs `dap`. Default linewise (the common case: shunt one thought to another space). The paragraph text-object (`ap`-equivalent, bound to a single motion key here) extends to the next blank line for the block case. The send **fires on the keystroke** (there is no save-to-shell in the browser — see §3), then the line/block flips its token from `[>2]` to `[<2]` in place: the send happened, and what remains is the provenance backlink. One keystroke, immediate, reversible by undo.

**The disambiguating rule for `>` (it carries two jobs in WRITE-NORMAL — send, and indent §Q3):** *a digit **before** `>` is a count of lines/levels; a digit **after** `>` is the target space.* So `>2` = send the current line to space 2; `3>2` = send three lines to space 2; `2>` (no trailing digit) = indent two levels (§Q3); bare `>` = indent one level. The trailing digit is what flips the operator from indent to send. `<` is indent-only (shallower), no send sense.

### Q5 — multiple documents per workspace: how do you switch the active document?

**Resolution: documents are **buffers in a buffer-list**. `Ctrl-B` opens the buffer-line (a single relative-numbered strip of the space's documents); a digit or ace-jump number switches; the active document fills the WRITE buffer. New document = `:` is not used — it's a hand verb, `N` (capital, "new doc") from the bench.** **[FRONT-END]** (documents are `kind:document` nodes; "active" is front-end state).

The bet: vim users switch *buffers*, they do not click tabs. So documents are the buffer-list and switching is `Ctrl-B` + number — the same ace-jump grammar as everything else, no new concept. There is no tab bar (a tab bar is a mouse affordance and a chrome cost). The buffer-line is a fading HUD that appears on `Ctrl-B` and vanishes on selection. Each document is a `kind:document` node in the active space; `GET /nodes?space=…` filtered to `kind:document` populates the list. The active document id is front-end state, persisted to the `.wk/` sidecar convention so it survives reload (machine-only metadata — legal write target).

---

## 3. The web-native marker protocol (NO $EDITOR shell-out)

The old design assumed `$EDITOR` + `/\[^` vim-search. **Both are gone.** The browser IS the writing surface. The WRITE buffer is a `contenteditable`-free, keyboard-driven text region the front-end fully controls (so every keystroke is interceptable and no native browser editing affordance leaks in). Markers are first-class tokens the buffer renders as inline chips, but they are stored as plain text in the document node's body — round-trips through `POST /nodes/:id/label` losslessly.

**WRITE has two submodes — NORMAL and INSERT — exactly like vim, and this is load-bearing.** Prose contains the characters `]`, `[`, `>`, `<`, `x`. If those were live command keys *while typing prose*, you could never type them into the artifact. So:

- **WRITE-NORMAL** (the mode WRITE opens into): chips are atoms; command keys are live — `]`/`[` walk markers, `x` strips a guidepost, `>`/`<` send-or-indent (rule below), `Enter`/`Space` peek. **No literal text is entered here.**
- **WRITE-INSERT** (entered by `i` or `a`, left by `Esc`): **every keystroke is literal prose, including `]` `[` `>` `<` `x`.** This is where you author. The command vocabulary is dormant.

That submode split is what "vim-native modal grammar" actually implies, and it is the only way the marker keys and prose characters coexist.

**The three tokens, browser-native:**

Token   Direction   Stored as   Rendered as   Lives / dies by
`[^abc]`   node → buffer (guidepost)   literal `[^abc]` in body   an inline chip showing the node's short label, dimmed   appears on `insert`; **metabolize** then **strip** (`x` on the chip deletes the token, leaving your prose); section done when none remain
`[>2]`   buffer → space 2 (send)   literal `[>2]`   inline chip, arrow-out glyph   typed via the `>` operator (§Q4); **fires on the keystroke**, then flips to `[<2]`
`[<2]`   provenance (backlink)   literal `[<2]`   inline chip, arrow-in glyph, persistent   stays as a link; `Enter` on it jumps to space 2

**Keyboard mechanics that replace the lost vim affordances:**

- **No `/\[^` search.** Replaced by a **next-marker / prev-marker motion**: `]` jumps the cursor to the next marker token in the buffer, `[` to the previous. This is the marker-aware motion that makes "metabolize them all" a tight loop — `]` `]` `]` walks every guidepost in order.
- **The strip keystroke.** With the cursor on (or just after) a `[^id]` chip, `x` **strips** the marker — deletes the token, leaves the surrounding prose untouched. This is the metabolize gesture: you rewrite the idea in your own words, then `x` to remove the scaffold. (Mnemonic: `x` = excise, vim-native delete-char energy, repurposed to delete-marker.)
- **The peek.** `Enter` (or `Space`) on a `[^id]` chip opens a transient peek pane showing the referenced node's full body — read the material, close with `Esc`, write your prose, `x` to strip. No mouse hover (anti-shape).
- **The send.** `>` + space-number fires `[>N]` immediately (§Q4) — there is no "save" event to hang it on, so it fires on the operator keystroke. Undo (`u`) reverts the send.
- **The free completion signal.** When `]` finds no next marker, the buffer flashes a status-line "no guideposts remain" — **zero markers = the section is metabolized.** The finished artifact contains zero `[^]`, zero `[>]`, zero `[<]` — pure your-prose. This is the inviolate that AI words never survive: the markers are scaffold, and a marker-free buffer is the proof.

> One sentence on the contract: the front-end re-parses the buffer **syntactically** on every save (it reads `[^id]`/`[>N]`/`[<N]` tokens and leading indentation), and **never comprehends your sentences** — two-way for structure + markers, one-way for prose. The document node body is the single source of truth.

---

## 4. The full keyboard map (every gesture → key; no mouse, no hjkl)

Three modes. The mode line is the only persistent chrome. Crossing into AUGMENT and WRITE is a deliberate switch (inviolate #1 — the augmentation line as a gesture).

**Mode switching (the augmentation line):**

Key   From → To   Meaning
`Space`   HUMAN → AUGMENT   cross the augmentation line; the next letter is a model verb
`Esc`   any → HUMAN   return to hand-engine; cancels operator-pending
`Enter` on a document   HUMAN → WRITE   open the active document buffer to write prose
`Esc` in WRITE   WRITE → HUMAN   leave the writing surface

**HUMAN mode — hand-engine, immediate, no model (the structuring grammar):**

Key   Gesture   Engine / route
`↑` `↓`   move cursor item-to-item in the bench/tree buffer   front-end
`←` `→`   move across depth / collapse-expand a subtree   front-end
`<digits>` then a verb   ace-jump: address the item N relative lines away   front-end
`n`   **note** — author a node; in a workspace = seed/root, on a node = subnode; lands unmarked   `POST /nodes` **[BACKED]**
`m`   **mark** — toggle cursor item into `@` (or ace-jumped item)   `POST /marks/:id` **[BACKED]**
`'` (apostrophe)   jump into the `@`-strip to reorder/unmark   `GET/POST /marks` **[BACKED]**
`p`   **promote** — ephemeral proposal → committed subnode   `POST /nodes/:id/promote` **[BACKED]**
`d`   **discard** — proposal evaporates / committed → trash   `POST /nodes/:id/discard` **[BACKED]**
`e`   **edit** — edit a node's body inline (browser text region, not $EDITOR)   `POST /nodes/:id/label` **[BACKED]**
`h`   **hoist** — focus into the cursor node's subtree (view op); `Esc`/`←` at root pops out   front-end **[FRONT-END]**
`i`   **insert** — project cursor/`@` node into the active document as `[^id]` at the doc cursor   write token into doc body via `POST /nodes/:id/label` **[FRONT-END proj / BACKED persist]**
`N`   **new document** — mint a `kind:document` node in the active space; it becomes active   `POST /nodes` **[BACKED node / FRONT-END doc-ness]**
`Ctrl-B`   buffer-line — switch active document (digit/ace-jump)   front-end **[FRONT-END]**
`Ctrl-1`..`Ctrl-9`   switch workspace (clean-slate is just an unused number)   front-end filter **[FRONT-END]**
`Ctrl-N`   new workspace — set active space to the lowest unused number (clean slate)   front-end **[FRONT-END]**
`u`   undo last hand-act   front-end
`.`   dot-repeat last operator (shift, send, etc.)   front-end
`Tab`   cycle sibling groups (fork-framing sets) at the cursor depth   front-end
`z`   fold / expand the cursor subtree   front-end

**AUGMENT mode — model-engine, entered by `Space` first (the model offers; lands on the bench):**

Key (after `Space`)   Verb   Arity / route
`<count>c`   **cast** — N divergent angles to think against (N→N)   `POST /structure {verb:"cast"}` → land each result via `POST /proposals` **[BACKED]**
`<count>f`   **fork** — branch into 2-3 framings   `POST /structure {verb:"fork"}` → `results[]` land as N proposals **[BACKED]**
`a`   **adjudicate** — name the crux of the `@`-set (2+), reconcile (N→1)   `POST /structure {verb:"adjudicate", inputs:@}` → `POST /proposals` **[BACKED]**
`s`   **synthesize** — cross-space adjudicate over `@` (spanning spaces)   `POST /structure` over cross-space `@` → proposal on active bench **[BACKED]**
`t`   **distill** — compress the cursor/`@` to its load-bearing core   `POST /structure {verb:"distill"}` **[BACKED]**
`l` then a letter   **lens** — model predicts the *specific* lens; never generic `lens`   from `suggest[]` / `predict` **[BACKED]**
`.` (in AUGMENT)   re-run last verb on the new cursor item   front-end + route

After any AUGMENT result lands, the model's `suggest[]` becomes a **fading HUD** of fitting next-moves, each addressable by its mnemonic key — a heads-up display, never the load-bearing interface (anti-shape: no command palette). `predict` offers on idle into the same HUD but **never fires** (inviolate #1).

**WRITE mode — prose-engine, the document buffer with the marker protocol (§3). Two submodes:**

*WRITE-NORMAL (opens here; command keys live, no literal text):*

Key   Gesture
`i` / `a`   enter WRITE-INSERT (insert-before / append) — start authoring prose
`]` `[`   next-marker / prev-marker motion
`x`   strip the guidepost at the cursor (`[^id]` → gone, prose stays)
`Enter`/`Space` on a chip   peek the referenced node (`Esc` closes)
`>` + trailing digit   send line/block to that space (`[>N]`, fires immediately, flips to `[<N]`)
`>` `<` (with leading count)   shift insert depth deeper/shallower (count = levels; §Q3, §Q4 rule)
`.`   dot-repeat last shift/send/strip
`Esc`   leave WRITE → HUMAN

*WRITE-INSERT (entered by `i`/`a`; every keystroke literal, including `] [ > < x`):*

Key   Gesture
any character   literal prose into the buffer
`Esc`   return to WRITE-NORMAL

---

## 5. The must-run spine — exactly how each step is keyboard-reachable

Each step names the keys and the backing.

Step   Keys   Backing
**1. new workspace (clean slate)**   `Ctrl-N` (active space → lowest unused number; no file written until you note)   **[FRONT-END]** front-end space state
**2. note → seed/root (lands unmarked)**   `n`, type the thought, `Enter` — in an empty space this child is a root   **[BACKED]** `POST /nodes` (committed, unmarked)
**3. cast OR fork → N ephemeral angles on the bench**   `Space` `3c` (cast 3 on cursor) — or `Space` `f` (fork) — results land as proposals on the bench buffer   **[BACKED]** `POST /structure` then `POST /proposals` per result
**4. ephemeral nodes have the full verb grammar**   cursor any bench item: `m` mark it, `Space a` adjudicate the marked set, `t` distill, `f` fork — all operate on proposals exactly as on committed nodes   **[BACKED]** proposals are ordinary nodes (`status:proposal`); every route accepts them
**5. promote → committed subnode (persists; survives reload)**   cursor a bench proposal, `p`   **[BACKED]** `POST /nodes/:id/promote` (`strike`) — the one hard persistence anchor; reload re-reads the file
**6. a document exists in the workspace**   `N` mints a `kind:document` node in the active space   **[BACKED]** node persists / **[FRONT-END]** doc-ness is the `kind` convention
**7. insert a node into the document as `[^id]`**   open doc (`Ctrl-B` select, `Enter` to WRITE), position cursor, back to HUMAN cursor on the node, `i` — writes `[^id]` into the doc body at the doc cursor; `>`/`<` set its depth   **[FRONT-END]** projection token in body / **[BACKED]** body persists via `POST /nodes/:id/label`
**8. write: metabolize a guidepost, strip the marker**   in WRITE: `]` jump to the `[^id]`, `Enter` peek the node, write the idea in your own words, `x` strip the token; when `]` finds none → section done   **[FRONT-END]** marker mechanics / **[BACKED]** every save persists the body

Every step is reachable with arrows + letters + digits. No step needs a mouse, a hover, a drag, or an `hjkl`. The single persistence-critical step (5) rides the only real promote route.

---

## 6. What this stab bets — and what the other two will not do

- **The bench is a LINEAR BUFFER, not a 2D canvas.** Ephemeral nodes are lines you address by relative number and operate on with operator+count+motion. The spatial stab spreads them on a plane; this one stacks them in a buffer you edit like text. This is the cleanest divergence and the source of all the fluency.
- **Child-vs-sibling is the indent OPERATOR (`>` `<` + count + dot-repeat), not a slot/tree picker.** A spatial stab points at a parent; a prose-first stab nests by headings. This stab reshapes depth with a repeatable operator at speed (§Q3).
- **`[>N]` is operator + text-object** (linewise default, paragraph/count extends), fired on a keystroke — not a button, not a save-hook (§Q4). Vim's defining move, ported to the marker protocol.
- **Documents are BUFFERS in a buffer-list** (`Ctrl-B` + ace-jump), not tabs, not a sidebar tree (§Q5). The document's body text order IS the projection path — no separate ordered structure.
- **Marks are a single visible operand register (`@`-strip), in mark-order, with space-prefix badges** — not in-place highlights scattered across items (§Q2). The set reads at a glance and feeds `inputs[]` in order.
- **The marker protocol is keyboard-walked, not searched:** `]`/`[` marker motion + `x` strip replace `/\[^` and `$EDITOR`. The browser is the surface; nothing shells out.
- **No `hjkl`.** The bet most stabs miss: keep vim's *grammar*, drop vim's *layout*, because the user is on Colemak. Fluency rides composition + ace-jump, not home-row memory.

What this stab deliberately does NOT chase: a spatial 2D layout, a tab bar, a command palette as primary surface, any auto-flow from model output into the document, any `hjkl` binding. Each of those is either an anti-shape or a different stab's bet.

---

## 7. Honest stub register (what a builder will mark as not-fully-backed)

- workspaces, documents, hoist, the marker protocol, and `[>N]` semantics are **[FRONT-END]** inventions over real node/proposal/promote/discard/marks routes — they persist as ordinary nodes with `space`/`kind:document` metadata conventions, but the substrate has no first-class entity for them. This is the documented gap, owned here.
- `note:true` short-output on `/structure` is dropped by core — request it for forward-compat, expect a full paragraph.
- cross-space `@` is global already (real); the space-prefix badge is front-end rendering of the node's `space` field.
