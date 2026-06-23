<!--
name: RESOLUTION.md
description: Design resolution for Stab C of The Workshop — the "projection-cockpit" interpretation. Concrete, committed decisions the builder implements.
responsibilities:
  - Fix the thesis (two-pane projection-first cockpit) and the structural defenses against the anti-shapes
  - Resolve all 5 open questions in the projection-cockpit voice, diverging hard
  - Specify the web-native marker protocol ([^id] / [>N] / [<N]) with NO vim shell-out
  - Give the full keyboard map (every gesture -> key, no mouse) and the persistence conventions over the flat corpus
  - Walk the 8-step must-run spine as concrete keyboard sequences (the acceptance test)
  - Name the divergence bets — what projection-first FORCES that a spatial-canvas front-end would not
-->

# Stab C — Design Resolution: the Projection-Cockpit

> Status: resolution (decisions, not build). The builder implements exactly this.
> Substrate: flat proposal-graph in `core/corpus.mjs` over the shared `server.mjs`. Workspaces, documents, projection, and the marker protocol have **no substrate backing** — they are this stab's convention over `kind` / `schema` / `parents` metadata (see SUBSTRATE-API.md "NOT SUPPORTED"). The single thing that would break the contract is inventing backing logic inside the shared substrate; this stab does not.

---

## 1. The thesis, committed

**Two panes from the very first frame: DOC (left) · BENCH (right).** Not a canvas with a document hidden behind a keystroke — the document is the primary surface the moment a workspace opens. The spatial graph is **demoted to a secondary bench** on the right: a flat, addressable list of nodes (committed subnodes + the ephemeral queue interleaved), not a 2D canvas. The left pane is the linear path you are building toward the deliverable; the right pane is the material you are disposing of into it.

The load-bearing loop, optimized above all else:

```
explore (cast/fork on a seed) -> model OFFERS material on the BENCH (ephemeral)
   -> you DISPOSE: insert what earns a place (-> [^id] guidepost in DOC) | discard the rest (evaporates)
   -> the DOCUMENT thickens with guideposts
   -> you WRITE prose against each guidepost, then STRIP its marker
   -> zero markers left = the piece is done (free completion signal)
```

The **disposition record** (what you inserted vs. discarded, against which node-shape) and the **projection layer** ([^id] refs in document order) are the heart of this interpretation. Everything else serves the cockpit.

### Structural defense against the anti-shapes (a reviewer aims here first)

- **"You stapled a chat box to the graph" (anti-shape #2/#3).** A prose editor on the left LOOKS like the forbidden paste-into-a-box. It is not, *structurally*: the **document is a NODE** (`kind:"document"`), a first-class citizen of the same graph, persisted as one `<id>.md` file like every other node. Its body is an ordered run of `[^id]` references (nodes projected in) + your prose. The operation lives in the graph because the document *is in* the graph. The model never writes into the document — only the human's keystrokes and `insert` (which writes a *reference*, never content) touch it.
- **"AI fills the flesh" / "AI words survive the artifact" (graveyard + core principle — a KILL condition).** `insert` lands a `[^id]` **reference**, never the model's prose. The guidepost is a pointer the human metabolizes and then *strips*. The finished file contains zero `[^...]` tokens — a structural guarantee that no AI sentence survived. **Rule, inviolable in this stab: `insert` = ref, never paste. The document body never receives node content by any path.**
- **"Nothing commits through inaction" (inviolate #1).** A guidepost arriving in the document is itself **ephemeral-in-place** (rendered as a pending ref) until an affirmative keep. Discard evaporates it — it never hits the document file on disk. No timeout, no default, no "unless you object." The model's `suggest[]` and `predict()` moves are OFFERS rendered as a fading HUD strip; they never fire.

---

## 2. The five open questions — resolved, diverged

### Q1 — `synthesize` / `cast` output: bench, or straight to document?

**Decision: it lands on the BENCH as ephemeral material — AND the document is itself a live disposition surface, so you can fire `cast`/`synthesize` *from a guidepost already in the document* and its angles land as a pending sub-queue attached to that guidepost, disposed in place.**

The obvious answer is "always to the bench, then insert." The projection-cockpit diverges: **the document is not a write-only destination — it is a second bench.** A `[^id]` guidepost sitting in the document still carries the full verb grammar (inviolate-aligned: an inserted ref points at a real node; running a verb on it runs on that node). So:

- `cast`/`fork`/`synthesize` invoked **on the bench** → N ephemeral angles land in the bench queue (the base case).
- `cast`/`synthesize` invoked **on a guidepost in the document** (cursor on a `[^id]` line) → N ephemeral angles land as a **pending sub-queue inlined under that guidepost** — disposed right there (keep one into the path below, discard the rest), without a context-switch to the right pane.

What never happens: the model's prose is never written into the document body. `synthesize` of marks-across-spaces produces a **new ephemeral node** (via `POST /proposals`); the document only ever gains a `[^id]` *reference* to it, after an affirmative `insert`. So the answer to "bench or straight to document" is: **straight into the document is permitted, but only ever as a reference, never as content, and never without a keep** — projection-first without violating #1 or the no-AI-prose line.

> Bet: stabs that keep the canvas primary will resolve this as "bench only, then insert" because their document is a secondary view. The cockpit makes the document a *first-class disposition surface* — that is the divergence.

### Q2 — cross-space marks: shown on a bench they did not originate in

**Decision: reuse the `[<N]` backlink marker as the provenance badge. A marked node from space N, surfaced on space M's bench, renders with a leading `[<N]` chip.**

Marks are already a flat **global** set in `.wk/marks.json` (one set, no per-workspace scoping). Cross-space marking is therefore **free** — no scoping to overcome. The only real work is *provenance display*. The cockpit reuses its own marker vocabulary instead of inventing a new affordance: a marked node whose home workspace ≠ the current workspace shows a `[<N]` badge (its origin space number) at the head of its bench row. The badge is computed from the node's `parents[]` chain (the workspace-root it descends from); it is display-only, not stored on the foreign node.

When you `synthesize` across the global mark set, the resulting ephemeral node records its source spaces in `schema` (e.g. `schema:"synthesize<1,2"`) so the badge survives. When that synth node is inserted into a document, its guidepost carries the `[<1,2]` provenance inline — and the finished-artifact strip removes it like any other marker.

> Bet: the badge is not a colored dot or a hover tooltip (anti-shape: mouse-only). It is a keyboard-visible token from the same protocol the writer already reads. One vocabulary, not two.

### Q3 — `insert` / heading granularity: child vs. sibling at a flattened slot

**Decision: `insert` defaults to SIBLING at the current document depth. A depth modifier on the insert key sets child; a post-insert re-indent pair (`<` / `>`) adjusts any guidepost's depth in place. Depth is a per-ref integer carried in the document body, rendered as indentation.**

A document position is a flattened slot, but each `[^id]` ref carries a **depth integer** (the projected node's structural depth, adjustable). Concretely in the body: `[^abc]` at column 0 is depth 0; `  [^def]` (two-space indent) is depth 1 — a child of the nearest shallower ref above it. So child-vs-sibling is **expressed as indentation in the file**, fully keyboard-set:

- `i` (insert) → ref lands at the **same depth as the line above** (sibling). The common case is one key.
- `I` (Shift-i, insert-as-child) → ref lands at **depth+1** relative to the line above (child).
- After insert, with the cursor on any guidepost line: `>` indents (depth+1, becomes child), `<` outdents (depth-1, becomes sibling/promotes). Pure keyboard, adjustable forever.

Headings fall out of depth: a depth-0 ref with prose under it reads as a section; deeper refs are its supporting points. No separate heading mechanism — depth *is* the outline. This keeps the projection a true *path through the spatial nodes* (the node's own depth is the default; you override at the slot).

> Bet: no "where does this go?" modal, no drag-to-indent. Depth is a typed integer you bump with `<`/`>` — the structured-thinking decision (where it goes) stays a deliberate hand act; the mechanics are instant.

### Q4 — `[>N]` granularity: line or block?

**Decision: BLOCK — the paragraph from the cursor to the next blank line. This falls out of the writing-surface model (Q-surface below), it is not chosen independently.**

The writing surface **soft-wraps** (a `<textarea>`-class editor, see §3). With soft-wrap, a visual "line" is meaningless — it is an artifact of pane width. The only coherent unit of thought is the **paragraph: cursor position to the next blank line** (or buffer end). So `[>N]` sends the **enclosing paragraph block** to workspace N. The send fires on an explicit action key (never on idle — inviolate #1), lands as a new ephemeral node on space N's bench (`POST /proposals` with `parents:[workspace-N-root]`), and the originating block's `[>N]` token flips to `[<N]` (now a backlink to where it was sent). The token-flip is the visible provenance trail.

> Bet: forced by the surface, not free-chosen. A stab that builds a hard-wrapped line buffer could pick "line"; the cockpit's soft-wrap surface makes "block" the only answer. Deciding the surface first *forces* Q4 — that is the discipline.

### Q5 — multiple documents per workspace: switching the active document

**Decision: documents are `kind:"document"` nodes; switching the active document reuses the existing addressing scheme (ace-jump numbers + short ids) via a doc-switcher, bound to `d` in DOC-OUTLINE state. No new mechanism.**

A workspace may hold several `kind:"document"` nodes (children of the workspace root). In DOC-OUTLINE state, `d` opens a transient **doc-switcher** in the left pane: each document gets an ace-jump number (regenerated each open) and shows its short id + first heading. Type the number (or the 3-char id) → that document becomes active in the left pane. `D` creates a new document (`POST /nodes {kind:"document", parent:workspaceRoot}`) and makes it active. The switcher is the *same* addressing the bench and the `[^id]`/`insert` flow already use — numbers for "the one I can see," ids for "the one I know by name." No bespoke tab bar, no mouse, no second addressing model.

> Bet: documents are nodes, so they are addressable, markable, and insertable like anything else — you could even project one document's guidepost into another (a document referencing a sibling document's path). The cockpit treats the deliverable as first-class graph material, not a special chrome element.

---

## 3. The web-native marker protocol (NO vim shell-out)

The design's marker protocol assumes `$EDITOR`/vim. **In the browser there is no shell-out.** This stab gives the protocol a fully web-native life. The decision: **the document body is plain markdown text in a soft-wrapping editor; markers are live, syntactically-parsed tokens rendered as inline chips, edited by keystroke.**

### The surface

A single focusable editing region for the active document (a `contenteditable`-free, `<textarea>`-backed model to keep it keyboard-pure and avoid mouse-cursor placement as the only caret control). Two render states, toggled by `\` (backslash — never needed mid-prose) when DOC has focus. **The two states are the command boundary** — this is the load-bearing decision for the keymap (see §4):

- **WRITE state (default):** raw text is editable; **every printable key types prose**. Markers show as **inline chips** (`[^abc]` renders as a pill showing the referenced node's `short`/label, with the raw token preserved in the buffer). Caret moves by arrows; chips are atomic (arrow skips over a chip as one unit; Backspace on a chip deletes the whole token). The **only** non-typing keys here are arrows (caret), `Backspace` (strip a chip / delete prose), and `\` (toggle to OUTLINE). No verb fires in WRITE — you cannot AUGMENT while typing. This is where you metabolize guideposts into prose and strip them.
- **OUTLINE state (command state):** the same buffer rendered as the projection tree — depth-indented `[^id]` refs with their node previews, prose collapsed to one line per paragraph. This is the "what's my path" view **and the command surface**: all DOC verbs (`insert`, `send`, indent, doc-switch, in-document `cast`/`fork`/`synthesize`) issue **only here**, as bare mnemonic keys — there is no prose entry to collide with. `Enter` on a ref jumps the caret to it and drops to WRITE state.

**Why the split (inviolate #1, structural):** the augmentation line is a *state boundary*, not just a `Space` press. You cannot accidentally invoke a model verb while writing — you must deliberately leave the prose context (`\` → OUTLINE) to AUGMENT. The machine cannot act through a mistyped key in your prose. No vim, no modal text-editing inside the surface; the Workshop *verbs* live in OUTLINE state, the *typing* lives in WRITE state, and the two never share a keystroke.

### The three markers, web-native

| Marker | Direction | How it lives in the browser | How it is created / edited |
|---|---|---|---|
| `[^id]` | node → document | Inline chip showing the node's label/`short`; the raw `[^id]` is the source of truth in the buffer. Caret treats it atomically. | Created by `insert` (caret position in DOC, target node from bench/id). **Stripped** by deleting the chip (Backspace over it) once its content is metabolized into your prose. The act of stripping is the keep-the-thinking-not-the-words gesture. |
| `[>N]` | document block → space N | Typed inline literally by the writer in WRITE state (`[>2]`), OR placed over a paragraph by `s` in OUTLINE state. Renders as an arrow chip. | Created by `s` (send, OUTLINE state) over the selected paragraph, or typed literally. **Fires** on `s` / explicit action — never on idle. On fire, flips to `[<N]`. |
| `[<N]` | provenance backlink | Renders as a backlink chip (origin space number). Stays in the buffer as a link; survives reload (it's in the node body). | Created automatically when a `[>N]` fires, or as the cross-space provenance badge (Q2). Removed by the finished-artifact strip pass like any marker. |

### Parsing & round-trip

The buffer is the single source of truth (matches the design's "one file, never copied, never drifts" rule). On every save (debounced, and on `promote`/blur), the front-end **syntactically re-parses** the body: extract `[^id]` refs (in order, with indentation → depth), `[>N]` pending sends, `[<N]` backlinks. It **never comprehends the prose** — only the bracketed tokens. The parsed projection (ordered ref list + depths) is what the OUTLINE state and the disposition record read from. The document persists as the node's body via `POST /nodes/:id/label` (the in-place edit route) — the body literally contains the markers + prose. **Reload re-parses the same file → identical state.** (Persistence honored: inviolate #4.)

### The completion signal

A fixed status line under the DOC pane shows `guideposts: N` — a live count of `[^...]` tokens remaining. When it hits `0` with prose present, the line reads **`✓ no guideposts — metabolized`**. That zero-state is the free, structural completion signal: the artifact provably contains no AI words because it provably contains no markers.

---

## 4. The full keyboard map (every gesture → key, no mouse)

> Colemak user. **Motion = arrow keys** (never hjkl). Verbs = mnemonic letters. `Space` crosses into AUGMENT; `Esc` returns to HUMAN. Base bindings `a`/`d`/`f` (adjudicate/distill/fork) preserved. Numbers (ace-jump, regenerated per sidebar) and 3-char ids both address, both keyboard.

### Global / panes

| Key | Action |
|---|---|
| `Tab` | toggle FOCUS between DOC (left) and BENCH (right) panes (the ONLY thing Tab does) |
| `Space` | cross into AUGMENT mode (model verbs armed) — **BENCH pane only**; status line shows AUGMENT |
| `Esc` | return to HUMAN mode (immediate, no-model verbs); also cancels any pending chord |
| `Ctrl-1`..`Ctrl-9` | switch workspace 1..9 (global mark set stays visible across the switch) |
| `Ctrl-0` then id/`g w` | new workspace (clean slate) — see spine step 1 |
| `?` | toggle the fading HUD: shows the contextual `suggest[]` / `predict` offers + active mnemonics |

### BENCH pane (right) — material & disposition

| Key | Action | Engine |
|---|---|---|
| ↑ / ↓ | move selection through bench rows (committed + ephemeral interleaved) | hand |
| `n` | **note**: author a new node. On the workspace root → a seed/root; on a selected node → a subnode. Opens an inline one-line input; `Enter` commits via `POST /nodes`. | hand |
| `m` | **mark** the selected node (toggle; `POST /marks/:id`) — joins the global set | hand |
| `M` | clear all marks (`DELETE /marks`) | hand |
| `p` | **promote** selected ephemeral node → committed subnode (`POST /nodes/:id/promote`) | hand |
| `x` | **discard** selected node (`POST /nodes/:id/discard`; ephemeral → evaporate) | hand |
| `i` | **insert** selected bench node into DOC at the document caret, as `[^id]` sibling (see Q3) | hand |
| `I` | insert as **child** (depth+1) | hand |
| `h` | **hoist** into the selected node's subtree (bench shows its children; `Esc`/UP pops out) | hand (view) |
| `Space` then `a` | **adjudicate** the marked set (`@`) → ephemeral proposal on bench | model |
| `Space` then `d` | **distill** selection/marked set → ephemeral | model |
| `Space` then `f` | **fork** selection → N framings, land as N ephemeral siblings | model |
| `Space` then `c` | **cast**: N divergent angles (N→N) from selection → N ephemeral | model |
| `Space` then `y` | **synthesize** the global mark set (across spaces) → ephemeral, `schema` records source spaces (Q2) | model |
| `Space` then `<verb-mnemonic>` | any other library verb by mnemonic (`pre`, `steel`, `dec`, `m4`, `drill`, or a model-suggested named lens) | model |

### DOC pane (left) — projection & writing

The DOC pane has two states (§3) and the command boundary runs between them. **WRITE state = pure prose** (printable keys type). **OUTLINE state = commands** (bare mnemonics, no prose entry to collide with). `\` toggles between them.

**WRITE state — only these non-typing keys (everything else types prose):**

| Key | Action |
|---|---|
| arrows | move caret (chips are atomic — caret skips a chip as one unit) |
| any printable key | native text entry (write your prose) |
| `Backspace` over a chip | **strip** that marker (the metabolize-then-strip gesture) |
| `Backspace` (in prose) | delete prose normally |
| `\` | toggle to OUTLINE (command) state |

**OUTLINE state — bare-mnemonic commands (no prose entry here):**

| Key | Action |
|---|---|
| ↑ / ↓ | move the active ref selection through the projection tree |
| `\` | toggle back to WRITE state |
| `Enter` on a ref | jump caret to that ref and drop to WRITE state |
| `s` | **send** the selected paragraph block to a workspace: prompts `>N`, writes `[>N]`, fires → flips to `[<N]` (Q4) |
| `<` / `>` | outdent / indent the selected guidepost (Q3 depth adjust) |
| `d` | open the **doc-switcher** (ace-jump numbers + ids over `kind:document` nodes); type number/id → activate (Q5) |
| `D` | **new document** in this workspace (`POST /nodes {kind:document}`), make active (spine step 6) |
| `j` | insert **by id** (type a 3-char id / slug, projects that node here) — cross-workspace projection (the by-id twin of bench `i`) |
| `Space` then `c` / `f` / `y` | run cast/fork/synthesize **on the selected guidepost** → angles land as a pending sub-queue inlined below it (Q1) |

> A bench-side `insert` (`i` / `I`) writes a `[^id]` at the document's last caret position regardless of which DOC state is showing — the caret persists across the pane switch (spine step 7). `Space` (AUGMENT) is only ever live on the BENCH or in DOC-OUTLINE — never in DOC-WRITE, so it can never fire mid-prose (inviolate #1, structural).
>
> The HUD (`?`) is a **fading heads-up display**, never load-bearing (anti-shape: command palette). It shows the model's contextual `suggest[]` after a transform and `predict()` offers — letters you *may* press; it never fires a move and disappears on the next keystroke.

---

## 5. The 8-step must-run spine — reachable by keyboard (the acceptance test)

Each step is a concrete key sequence using only keys listed in §4. "Persists" = survives a reload via a real `corpus.mjs` route.

| # | Step | Keyboard sequence | What persists |
|---|---|---|---|
| 1 | **new workspace** (clean slate) | `Ctrl-0` (or `g w`) → type a name → `Enter` | a `kind:"workspace"` root node via `POST /nodes`. Bench empty, an empty default document already open in DOC. |
| 2 | **note → seed/root** (your own thought, unmarked) | focus BENCH (`Tab` if needed) → `n` → type the thought → `Enter` | committed node `POST /nodes {label, parent:workspaceRoot}`; lands unmarked (it is yours). |
| 3 | **cast OR fork on a node → N ephemeral angles** | select the seed (↑/↓) → `Space` → `c` (cast) or `f` (fork) | N proposal nodes via the model door + `POST /proposals`, parented to the seed; appear in the bench queue (pulsing pending while the model runs — user navigates freely, never locked). |
| 4 | **ephemeral nodes carry the full verb grammar** | with an ephemeral angle selected → `m` (mark it), or `Space`+`a` to adjudicate two marked ephemerals, or `Space`+`d` to distill | proves ephemerals are full nodes: any verb (`mark`/`adjudicate`/`fork`/`distill`) applies before disposition. New results land as further ephemerals. |
| 5 | **promote an ephemeral → committed subnode** | select the ephemeral → `p` | `POST /nodes/:id/promote` (strike) → `status:committed`. **Survives reload** (the corpus file flips proposal→committed). |
| 6 | **a document exists in the workspace** | `Tab` to DOC → `\` to OUTLINE state → `D` → type name → `Enter` (or use the default doc auto-created in step 1) | `kind:"document"` node via `POST /nodes {parent:workspaceRoot}`. Persisted; appears in the `d` doc-switcher. |
| 7 | **insert a node into the document as `[^id]`** | `Tab` to DOC, place caret → `Tab` to BENCH, select the node → `i` (sibling) or `I` (child) | the document node's body gains a `[^id]` ref at the caret (indentation = depth) via `POST /nodes/:id/label`. The projection (ordered refs) re-parses on save; survives reload. **A reference, never the node's content — the kill-condition guard.** |
| 8 | **write: metabolize a guidepost into prose, strip the marker** | DOC focused, WRITE state → caret to the `[^id]` chip → read the referenced node's material → type your own sentence(s) → `Backspace` over the chip to strip it | the body now holds your prose where the marker was; saved via `POST /nodes/:id/label`. The `guideposts: N` counter decrements; at `0` the `✓ metabolized` completion signal shows. The finished file contains zero markers and zero AI prose. |

Every step is keyboard-only, every persisting step uses a real substrate route, and step 7 structurally enforces "insert = ref, never paste."

---

## 6. Persistence conventions (over the flat corpus — inviolate #4)

No workspace/document/projection routes exist; this stab persists all of it as ordinary nodes with metadata conventions. The substrate stays untouched.

| Concept | Convention over `corpus.mjs` |
|---|---|
| **workspace** | a node with `kind:"workspace"`, no parent (a top-level root). `Ctrl-1..9` map to the first N workspace nodes (creation order). |
| **node membership in a workspace** | every node's `parents[]` chain roots at exactly one `kind:"workspace"` node (the seed's parent is the workspace root; subnodes inherit). The workspace a node "belongs to" = the workspace at the root of its parent chain. Cross-space refs are allowed (a `[^id]` may point at a node rooted in another workspace). |
| **document** | a node with `kind:"document"`, `parent:workspaceRoot`. Its **body** is the marker-bearing prose. The ordered `[^id]` ref list and per-ref depth live **in the body text** (indentation), re-parsed on read — there is no separate ref-array field, by design (one file, no drift). |
| **active document** | front-end state (which `kind:document` node fills the DOC pane); not persisted on the server — re-derived as "most recently edited document in this workspace" on reload, switchable via `g d`. |
| **ephemeral angle / guidepost target** | a `status:"proposal"` node (`POST /proposals`), parented to its source. `schema` records the producing verb (and source spaces for `synthesize`). Discard = `POST /nodes/:id/discard` (evaporate, never on disk in the document). |
| **mark provenance (Q2)** | computed at render time from the node's parent-chain root (which workspace) — display-only `[<N]` badge, not stored. |

The disposition record (insert vs. discard, per node-shape) is logged to the `.wk/` sidecar as machine-only metadata (the design's "bootstrap fuel" / Engelbart C-loop) — never to the corpus body, honoring the sleep-sweep rule (metadata may illuminate, never grow).

---

## 7. Divergence bets — what projection-first FORCES

Named against the base's spatial-canvas front-end (`workshop-00.html`, a 2D canvas where the document is, at most, a secondary view). These are consequences the cockpit *forces* that a canvas-primary interpretation would not reach:

1. **The spatial graph is demoted to a flat, secondary bench from frame one.** No 2D canvas, no x/y derivation/abstraction axes. The bench is a linear addressable list; navigation is ↑/↓, not 2D motion. A canvas-primary stab keeps the graph as the star; the cockpit makes the *document* the star and the graph the supply depot. **Bet: the canvas's spatial reasoning is worth less than the linear path's momentum for work that is upstream of *writing*.**

2. **The document is a live disposition surface, not a write-only sink (Q1).** Verbs (`cast`/`synthesize`) fire from a guidepost *inside* the document, landing a pending sub-queue in place. A canvas-primary stab disposes only on the canvas/bench and treats the document as the export target. **Bet: disposition belongs where the path is, so you never leave the deliverable to think.**

3. **Insert is structurally `[^id]`-ref-only — the no-AI-prose line is enforced by the file format, not by discipline.** The completion signal (zero `[^...]` tokens) is a *provable* property of the artifact. A stab that lets nodes render their content inline in the document (even "for reference") softens this guard. **Bet: making "no AI words survive" a parseable invariant — not a guideline — is the strongest possible reading of the core principle.**

4. **The marker protocol is the centerpiece, given a full web-native life (chips, atomic caret, WRITE/OUTLINE toggle, live guidepost counter) — no vim, no `$EDITOR`.** A canvas-primary stab can treat markers as a thin export detail. The cockpit makes `[^id]`/`[>N]`/`[<N]` the primary interaction vocabulary the writer lives in. **Bet: the marker protocol is not plumbing between the graph and a document — it IS the instrument's writing surface, and earning fluency in it is the uncapped-ceiling skill (#5).**

---

## 8. Honest stubs (what is spec'd but not fully built — flagged per task allowance)

- **The chip-rendering editor** (atomic-caret over a `<textarea>` model, WRITE/OUTLINE toggle) is the largest build. Buildable floor: a plain `<textarea>` showing raw `[^id]` tokens with a live regex-parsed projection panel and a guidepost counter. The atomic-chip caret behavior is the polish layer — **stub to raw-token rendering if time-bound**; the spine (steps 7–8) works on raw tokens.
- **`hoist`** (`h`) is a pure view op with no corpus support; if time-bound, ship the bench as a flat list and defer hoist (the spine does not require it).
- **Cross-space `[^id]` projection** (a document referencing a node rooted in another workspace) is spec'd; the minimum demo uses single-workspace refs. The `parents`-chain machinery already supports the cross-space case at the data layer.
- **`predict()` HUD** is an offer-only fade strip; if time-bound, ship the static `suggest[]` from the last transform and defer the live `/predict` call (it changes nothing about the inviolates).

> Understanding: projection-first means the document leads and the graph supplies. Strategy: make the document a first-class graph NODE so the prose surface is not a stapled-on chat box, and make insert a reference-only operation so no AI prose can survive — the two structural moves that let the cockpit honor #1 and the core principle while still being projection-first. Result: all 5 open questions resolved in-voice, a full keyboard map, a web-native marker protocol with no vim, and all 8 spine steps reachable by key. Uncertainties: the chip-editor caret model is the real build risk (stub path given); whether the demoted-canvas bet pays off is the falsifiable wager this stab makes. Assumptions: documents-as-nodes and refs-in-body-text are acceptable conventions over the flat corpus (SUBSTRATE-API.md explicitly permits stab-invented metadata conventions). Next: builder implements §4 keymap + §5 spine against the live substrate.
