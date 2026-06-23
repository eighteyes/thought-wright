<!--
name: RESOLUTION.md
description: Design resolution for STAB A — the "spatial-canvas" interpretation of The Workshop. Concrete, fully-committed decisions the builder implements.
responsibilities:
  - Fix the thesis (one plane; three kinds as distinct spatial regions; document as an on-plane column beside its sources)
  - Resolve the 5 open questions in the spatial-canvas voice, diverging hard from the obvious
  - Specify the web-native marker protocol (no vim shell-out) and the third mode (PROSE)
  - Give the full keyboard map (every gesture → key, no mouse) extending the base handler without clashes
  - Map all 8 must-run spine steps to concrete keystrokes
-->

# STAB A — Design Resolution · "Spatial-Canvas"

> Thesis: **One plane. Three regions. Position is meaning, and the document is *on the plane*, not in a pane.**
> The bench, the committed tree, and the document are three DISTINCT spatial regions of a single 2D canvas. Fork-framings fan out as sibling clusters. Hoist zooms the viewport into a subtree (bounded). The document is a projected vertical column you can see *beside* its source nodes — you write in it without leaving the plane. Everything else is downstream of pushing that one bet as far as it goes.

This resolution is fully committed. The builder implements these decisions as written. Where a decision is a bet against the other two interpretations, it is marked **[BET]**.

---

## 0. The plane (the frame everything below sits in)

The viewport is one continuous 2D plane with a fixed left-to-right region order. You are always *somewhere on the plane*; switching regions is **canvas motion**, not a mode or a pane swap.

    region          x-band (left→right)    holds                              axis meaning inside it
    TREE            left band              committed nodes (the persisted graph) up/down = depth/abstraction · left/right = time/derivation
    BENCH           middle band, docked    ephemeral nodes (proposals) docked   clustered by the source node they were cast from; cross-space arrivals edge-dock
                    to the node they hang from
    DOCUMENT        right band             the active document column           top→bottom = reading order · indent = projected depth

- **Axes carry meaning everywhere** (inviolate of this thesis): left/right = time/derivation, up/down = depth/abstraction. A fork's framings appear as a *horizontal fan of siblings* under the source (later derivations to the right). A subnode appears *below and indented* (deeper). This is the existing base layout (`depth`,`time` on every node) pushed to load-bearing.
- **The three kinds stay distinct landmarks.** A workspace is the whole plane (clean slate). A node lives in TREE or BENCH. A document is the DOCUMENT column. The *visual/navigational unification* (all on one plane, reached by the same motion keys) is the bet; the *kind-distinction* is inviolate — a document column is rendered, addressed, and disposed differently from a node, and you can never `note` your way from a node into a document or vice-versa. **[BET]** The other interpretations will reach the document through a separate pane/buffer or a mode; we reach it by *moving right on the plane*.
- **Hoist** is a bounded viewport zoom into a node's subtree: that node's children fill TREE, the rest recedes. `UP`/`Esc` pops out. It never mints a workspace, never nests infinitely — it is a camera move, recorded as a view-state stack, not a structural change.

---

## 1. RESOLVED OPEN QUESTIONS

### Q1 — synthesize output: bench, or straight into the document?

**Resolved: lands on the BENCH. Never projects straight into a document. [inviolate-gated, not a free bet]**

`insert` is the human's disposition act — the affirmative "this earns a place." Auto-projecting synthesize output into the deliverable would perform that disposition *through inaction* and would land model words in the artifact with no per-output human choice — a direct violation of inviolate #1 and of "AI informs; the human writes." So bench-first is **forced**, not chosen.

The divergence is *spatial*, not procedural: **[BET]** synthesize output lands in a **dedicated bench cluster docked immediately adjacent to the DOCUMENT column** (a "staging gutter" between BENCH and DOCUMENT), pre-positioned at the insert point the cursor is near, so promotion-then-insert is a single rightward motion + one keystroke. The output is *visibly one motion from the page* but still requires the human's strike. Cross-space provenance rides along as an edge-tag (see Q2). We make the offer spatially proximate to the deliverable without ever crossing the line into the deliverable.

### Q2 — cross-space marks: how shown on a bench they didn't originate in?

**Resolved: edge-docked satellites, tagged `[<N]`. [BET]**

When you `mark` a node in workspace 2 and then switch to workspace 1, the foreign mark renders as an **edge-satellite**: a compact node-glyph pinned to the left edge of workspace 1's plane (off the native TREE), carrying a `[<2]` provenance tag and the node's short label. It is a real operand — it sits in the global mark set (which the substrate already keeps in `.wk/marks.json`, session-global, space-agnostic). When you then `synthesize`/`adjudicate` across the local marks + the edge-satellites, the resulting bench cluster visibly converges foreign inputs onto *this* plane: the satellites animate inward toward the new ephemeral node, making cross-space synthesis a thing you *see happen* on the canvas. The `[<N]` tag persists on any node born from a cross-space op, recording provenance.

This is the spatial-canvas answer: cross-space marks are not a list in a sidebar — they are **bodies that have travelled onto your plane and dock at its edge** until you converge them.

### Q3 — insert / heading granularity: how is "child vs sibling" expressed at a flattened slot?

**Resolved: kill the flat-number framing. An insert position is 2D — row × depth — set by the same motion keys you use everywhere. [BET — the question only spatial-canvas answers this way]**

When you `insert` a node into the document, you are dropping a `[^id]` reference at a **(row, depth)** position:
- **row** = where in the reading order (which is just vertical position in the DOCUMENT column — `↑`/`↓` move the insert caret between existing entries).
- **depth** = the heading level / indent (which is just horizontal position — `←`/`→` shifts the caret's indent by one level, exactly the depth motion used on the canvas).

"Child vs sibling" is therefore **not a separate decision** — it *is* the depth column the `[^id]` lands in. A reference at the same indent as the line above is a sibling; one indent deeper (`→` once) is a child. **Default:** the inserted `[^id]` inherits its source node's tree-depth relative to the previously-inserted reference, so the document's structure mirrors the graph's structure unless you override it with `←`/`→` before committing the insert. The granularity question dissolves because depth is a spatial axis we already navigate, not a number we type.

### Q4 — `[>N]` granularity: send the marked line, or the block to the next blank line?

**Resolved: send the BLOCK to the next blank line. Line-only is the count-prefixed exception. [BET]**

The Workshop's unit is the **thought-block** = a node. A line is rarely a complete thought; a block (contiguous prose up to the next blank line) is the natural node-sized chunk. So `[>N]` on a block sends *the whole block* to workspace N, where it lands as a fresh seed/root node on that plane's TREE (provenance `[<currentSpace]`). The marker then flips to `[<N]` in place (backlink), so the document keeps the thread.

The count-prefixed form sends finer: `1` then the send-key sends only the current line; `3` then the send-key sends three lines. (Counts already ride the grammar.) Block is the no-count default because the block is the node-grain.

### Q5 — multiple documents per workspace: how to switch the active document?

**Resolved: documents are columns in the DOCUMENT region; you NAVIGATE between them with canvas motion. No picker. [BET]**

A workspace may hold several documents. They live as **stacked columns in the DOCUMENT region** — the active one is centered and full-width; the others are collapsed to thin spines on the far right edge (title + entry-count only). To switch the active document you **move right past the active column** (`→` at the right edge of the active document) to bring the next spine forward, or `←` back. This is pure canvas motion — the same key that changes depth on the tree changes *which document is live* when the caret is at the document region's edge.

A picker/command-palette list of documents is the anti-shape (command-palette as load-bearing interface). Switching documents must be **moving on the plane**, consistent with everything else. New documents are minted (see spine step 6) and appear as a new spine to the right of the current set.

---

## 2. THE WEB-NATIVE MARKER PROTOCOL (no vim, no shell-out)

The interface-design doc leans entirely on `$EDITOR`/vim for prose. The web has no shell-out. **This stab replaces the whole prose seam with an in-canvas writing surface** — the DOCUMENT column *is* the editable surface; you write in it on the plane.

### The surface
The active document column renders as a single contenteditable-style text region with structure. Two layers coexist in one buffer:
- **your prose** — plain text you type, freely.
- **markers** — Workshop tokens, rendered as inline **chips** (a styled, atomic, non-editable span) over a plain-text underlay. The underlying storage is always plain markdown text (`[^abc]`, `[>2]`, `[<2]`) — the chip is a *rendering* of that text, so the file on disk is plain and round-trips. A chip is selected/deleted as one unit (you cannot land the caret inside `[^abc]`); deleting it removes the whole token.

### The three markers, web-native

    marker     rendered as                 born from / lifecycle                                   strip gesture
    [^abc]     inline chip "▸abc · <label>"  born by `insert` (projection). Guidepost: thinking      `S` (strip) on the chip
               (the AI→buffer guidepost)     material. You metabolize it into your own words,        deletes the marker,
                                             then strip it. Section done when none remain.           keeps your prose.
    [>2]       inline chip ">2" on a block   born by `send` (the [>N] gesture). Fires on action       auto-flips to [<2]
               or line (the buffer→space)    (not on idle), ships the block to space 2 as a seed,     on fire; or `S` cancels
                                             then flips in place to [<2].                             before fire.
    [<2]       inline chip "<2" (backlink)    provenance: this block came from / was sent to space 2.  stays (it's a link);
               (the provenance)               Activating it (`Enter` on the chip) jumps the plane      `S` removes it if you
                                              to space 2.                                              want it gone.

### Guidepost navigation (replacing vim's `/\[^`)
- **`n` / `N`** — jump the caret to the next / previous unstripped `[^id]` chip in the active document. This is the web-native "marker-to-marker" motion. (In the write surface only; on the canvas `N` is unused by the base, so no clash — see keymap.)
- **`Enter` on a `[^id]` chip** — opens a peek: the referenced node's full body shows in a transient overlay docked beside the chip (read-only), so you can metabolize without leaving the document. `Esc` closes the peek. The source node is *also* visibly present in TREE to the left — the spatial payoff: guidepost and its source are co-visible.

### The completion signal
The document is "done writing" for a section when **no `[^id]` chips remain** in it — a free, mechanical completion signal rendered as a small badge on the document spine (`◇ 3 guideposts left` → `◆ clear`). The finished artifact contains **zero markers** — strip them all and the badge clears. This is the no-`[^]`-left state the design names, made visible.

### The critical guardrail — PROSE is a THIRD mode
Writing prose is a third mode beside HUMAN and AUGMENT: **PROSE**. While in PROSE:
- **Verb keys and model calls DO NOT fire.** A keystroke in the write surface types a character — it never triggers `augment`, `fork`, `cast`, or any model path. This protects inviolate #1: the machine cannot act because a letter happened to fire while you were writing.
- Only the marker gestures (`n`/`N` jump, `S` strip, `Enter` peek/jump, the send-key) and `Esc` are special; everything else is text entry.
- **`Esc` pops PROSE → HUMAN.** You re-enter PROSE by moving the caret into the DOCUMENT column and pressing `w` (write). Crossing into PROSE is as deliberate as crossing into AUGMENT.

This makes three deliberately-crossed modes: HUMAN (hand), AUGMENT (model), PROSE (write). The augmentation line and the prose line are both gestures, never ambient.

---

## 3. FULL KEYBOARD MAP (no mouse — every gesture has a key)

Extends the base `workshop-00.html` handler. Base bindings kept: arrows/`hjkl`=motion, `Tab`=cycle siblings, `Space`=toggle AUGMENT, `Esc`=HUMAN/cancel, `z`=fold group, `i`=edit, `a`=add, `m`=mark, `x`=discard, `Enter`=open sections. New/changed bindings below do not clash with those.

User is on **Colemak** → motion stays on **arrow keys**; verbs are **mnemonic letters** (letters are chosen by mnemonic, not QWERTY home-row position).

### Modes
    key        from mode    does
    Space      HUMAN        cross into AUGMENT (deliberate). Space again / Esc → HUMAN.
    Esc        any          drop to HUMAN; cancel pending; close peek/sidebar; pop PROSE.
    w          HUMAN        cross into PROSE — enter the active document write surface (caret in DOCUMENT column).

### Motion (works in HUMAN & AUGMENT; retargets the operand) — region-aware
    key            does
    ← ↑ → ↓        move on the plane. Within a region: left/right = time/derivation, up/down = depth/abstraction.
                   AT a region's edge, → / ← crosses into the next region (TREE → BENCH → DOCUMENT and back).
    Tab            cycle siblings in a fork-cluster (base).
    Shift+Tab      cycle siblings backward.
    g              go-to: jump the plane to a node by stable 3-char id (g, then type id, Enter). Cross-workspace.

### HUMAN engine (hand — immediate, no model)
    key        does
    a          note — author a child at focus. On a workspace (empty plane / root focus): a SEED/root node.
               On a node: a subnode (below + indented). Lands unmarked (it's yours). [base `a`, extended to seed-in-workspace]
    i          edit the focused node's body inline (base).
    m          mark / unmark the focused node → the global set (the @ operand; spans workspaces). [base]
    p          promote — the focused ephemeral (bench) node → committed subnode (persists; the only proposal→committed path).
    x          discard — ephemeral evaporates (no file); committed → trash to .wk/trash. [base `x`]
    z          fold / expand the focused fork-cluster (base).
    o          hoist — zoom the viewport into the focused node's subtree (bounded view op).
    UP/Esc     pop hoist out one level.
    Enter      open the focused node's sections sidebar (ace-jump numbers for sub-parts). [base]

### AUGMENT engine (model — every output is a proposal on the bench)
    key        does
    1..9       run the Nth verb in the model-predicted palette for THIS node (the suggest[] offers). [base]
    f          fork — diverge the focused node into N framings; they fan out as a horizontal sibling cluster on the bench. [base]
    c          cast — N→N divergent angles from the marked set; each lands as an ephemeral node in the source's bench cluster.
    j          adjudicate — over the marked set (@, 2+): name the crux, reconcile → one ephemeral node. (mnemonic: adJudicate; `a` is taken by note)
    s          synthesize — over the marked set (incl. cross-space edge-satellites) → ephemeral node in the staging gutter beside the document.
    (Specific lenses — antagonist, temporal, economic… — are never generic palette entries; they arrive as numbered suggest[] offers 1..9.)

### Documents & projection
    key        from           does
    D          HUMAN          new document — mint a document in this workspace; appears as a new spine in the DOCUMENT region, becomes active.
    →  / ←     at DOC edge    switch active document (bring next/prev spine forward). Pure canvas motion (Q5).
    I          HUMAN, focus    insert — project the focused committed node into the active document as a [^id] reference, at the caret's
               on a node       (row, depth) position. ←/→ before confirming sets child-vs-sibling depth (Q3). Enter confirms.
    @ + I      HUMAN           insert the whole marked set as a run of [^id] references (each carrying its source depth).

### PROSE engine (write surface — verb keys & model calls are INERT here)
    key        does
    (typing)   enter prose freely.
    n / N      jump caret to next / previous unstripped [^id] guidepost chip.
    Enter      on a [^id] chip: peek the source node in a transient overlay (Esc closes). on a [<N] chip: jump plane to space N.
    S          strip the marker chip at the caret ([^id] removed, your prose kept; [>N] cancelled; [<N] removed).
    >          send — insert a [>N] chip on the current block (prompts for N); fires on next action, ships block to space N, flips to [<N].
               Count-prefix: `1>` sends the current line only; `3>` sends three lines (Q4).
    Esc        pop PROSE → HUMAN.

### Cross-workspace
    key        does
    Ctrl+1..9  switch active workspace (clean-slate plane). Marks stay visible across the switch (edge-satellites, Q2).
    Ctrl+n     new workspace (a distinct clean-slate act — NOT note; a workspace is its own kind).

---

## 4. THE 8 MUST-RUN SPINE STEPS — every one reachable by keyboard

    #   step                                          keystrokes (from a cold open)
    1   new workspace (clean slate)                   Ctrl+n  → empty plane, you are "in" the workspace (root focus)
    2   note → a seed/root node (yours, unmarked)     a  → type the thought → Enter. Lands in TREE, unmarked. (note on a
                                                       workspace = a seed; another `a` makes a second root — multiple roots allowed)
    3   cast OR fork on a node → N ephemeral angles    focus the seed → Space (AUGMENT) → f (fork) → N framings fan out as a
                                                       horizontal sibling cluster on the BENCH docked under the seed.
                                                       (or: m to mark sources, Space, c for cast)
    4   the ephemeral nodes have the full verb grammar move onto a bench node (→ into BENCH); it accepts every gesture: m (mark
                                                       it), Space then j/s/f (adjudicate/synthesize/fork an ephemeral node),
                                                       i (edit), x (discard) — status:proposal is not a special kind.
    5   promote an ephemeral node → committed subnode  focus the bench node → p. It persists (POST /nodes/:id/promote → strike);
                                                       moves from BENCH into TREE below+indented under its parent. Survives reload
                                                       (it is a real <id>.md with status:committed).
    6   a document exists in the workspace            D  → new document spine appears in the DOCUMENT region, becomes active.
    7   insert a node into the document as [^id]        focus the committed node in TREE → I. A [^id] chip lands in the active
                                                       document at the caret's (row, depth). ←/→ sets child-vs-sibling depth; Enter
                                                       confirms. The chip shows in DOCUMENT; its source stays visible in TREE.
    8   write: metabolize a guidepost, strip the marker w (enter PROSE, caret in the document) → n (jump to the [^id] chip) →
                                                       Enter (peek the source, metabolize into your own words you type around it) →
                                                       S (strip the chip; your prose stays). Guidepost-count badge ticks down;
                                                       artifact ends with zero markers (free completion signal).

Persistence (step 5 survives reload) rides the existing substrate: `a`→POST /nodes (committed) or fork/cast→POST /proposals (proposal); `p`→POST /nodes/:id/promote. Workspaces, documents, and markers are this front-end's invention layered over node `kind`/`schema`/metadata + a `.wk/` sidecar for document columns and the marker text — the substrate stores raw bodies only (per SUBSTRATE-API.md "NOT SUPPORTED").

---

## 5. WHAT THIS STAB BETS THAT THE OTHER TWO WILL NOT

1. **The document is ON the plane, beside its sources** — not a separate pane, buffer, or mode-switch. You see a `[^id]` guidepost and its source node co-visible (TREE left, DOCUMENT right), and you write in the column without leaving the canvas. A CLI/buffer stab cannot make co-visibility load-bearing.
2. **Insert granularity is a 2D (row × depth) position set by motion keys** — child-vs-sibling is *which depth column you land in*, never a typed number or a flag. The flat-slot framing is killed.
3. **Document switching is canvas motion** (move right past the active column), never a picker. Multiple documents are stacked spines you navigate between.
4. **Cross-space marks are bodies that travel onto your plane and dock at its edge** as `[<N]` satellites, then visibly converge inward when you synthesize — cross-space synthesis is something you *watch happen* spatially.
5. **`cast`/`fork` outputs are spatial clusters whose layout encodes provenance and derivation** (horizontal fan = siblings/later derivations; depth = abstraction) — the bench is not a flat list, it is a positioned region.
6. **Synthesize output lands in a staging gutter docked adjacent to the document** — one motion from the page but still gated by the human's strike — so the offer is spatially proximate to the deliverable without ever auto-crossing into it.

---

## 6. INVIOLATE / ANTI-SHAPE ALIGNMENT (self-check)

    rule                              how this stab honors it
    #1 machine offers, human disposes  every model output is status:proposal on the bench; promote/insert/strip are deliberate hand
                                       acts; PROSE mode makes verb keys & model calls INERT so a keystroke can never fire augment;
                                       synthesize never auto-projects into the document.
    #2 no tidy-gate                    Ctrl+n → a → type: you start by creating, no schema/template/setup.
    #3 operation in the graph          verbs act on nodes positioned on the plane; outputs land as positioned bench nodes; the
                                       document is a column ON the plane — no chat sidebar, no paste-box, no scrollback.
    #4 corpus persists, user owns      committed nodes & documents are owned files; promote persists via the real substrate; reload-safe.
    #5 uncapped ceiling                cross-space synthesis (mark-across → s), composable grammar (counts, @, mnemonics, motion),
                                       hoist; suggest[] is a fading HUD (numbered offers), never the load-bearing interface.
    don't go wide                      AI never writes prose you keep — markers are stripped; the artifact ends marker-free.
    no command palette load-bearing    document switch, region switch, verb pick are all motion / mnemonics / numbered HUD — no menu.
    no mouse-only affordances          every gesture above has a key; chips are caret-addressable; peek/jump are keyboard.
    keep the 3 kinds distinct          workspace = plane, node = TREE/BENCH body, document = DOCUMENT column; rendered, addressed,
                                       disposed differently; you can't note across the kind boundary.
    bounded hoist (graveyard guard)    `o` zooms into a subtree as a view-state stack; UP/Esc pops; never mints a workspace, never
                                       nests infinitely.
