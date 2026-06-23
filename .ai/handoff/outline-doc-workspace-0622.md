---
title: Graph↔Document Layer — managed workspaces + the projection motions
date: 2026-06-22
session: explore-latent / projection-grammar frontier
status: armed
seeds: [document/outline-as-managed-workspaces, print-outline, projection-motions (compile · harvest · reference)]
scope_out: [crux, branch/sibling, hold, compose-context/mask, disposition-as-harvest-signal]
---

# Goal — The Graph↔Document Layer

Make the web front-end a real **keyboard-driven graph↔document working space**: many named
outlines and documents you switch between, with the full family of **projection motions** that
move material both directions. Not a live bidirectional bridge — material crosses by **explicit
motions** (compile, print-outline, harvest, reference), each a human-invoked, human-disposed act.

This is the coherent "all the seeds at once" (the document layer). The model-operation / flow
seeds (crux, hold, compose-context, disposition-signal, branch/sibling) are **explicitly out** —
a different subsystem, deferred to avoid the cathedral anti-shape.

## Constraints (binding inviolates / anti-shapes)

- **#1 (machine offers; human disposes):** any model step (print-outline titles, etc.) arrives as
  an **offer/proposal**, never auto-committed. No machine writeback through inaction.
- **Anti-shape "command palette":** the F1 switcher is **navigation, not operations** — it lists/creates
  outlines and documents ONLY, never verbs/transforms. Leash it so it cannot creep.
- **Keyboard-only:** every motion reachable by keyboard (F1, mnemonic letters, arrows). No mouse path.
- **#3 (substrate-native):** motions act in the graph/document, not a chat sidebar. The document is a
  legal human register; compile output is pure projection (zero model bytes in the base).

## First build decision — persistence vs session-RAM
The web doc buffer is presently a disconnected fixture (`DOC_INITIAL`, never calls `compileSubtree`,
NODES in RAM, vanish on reload). **Recommended opening move (greedy, cheap-to-reverse):** build the
whole layer against **session-scoped in-memory workspaces** first — prove the motions and switching
feel right — and earn `corpus.mjs` disk persistence only when "existing" must mean "across sessions."
[BORING AND CORRECT]

## next_actions

### task — five sequenced stages (each lands verifiably; one goal)

**S1 — Workspaces + F1 switcher (the container).**
Many named outlines and documents held as session workspaces. F1 is **kind-aware**: in outline view
it filters/creates **outlines**; in document view, **documents**. Type-to-filter; Enter on a match
switches; type a new name + Enter creates and opens an empty one.

**S2 — `compile` / `I` (outline → document).**
Wire the existing `compileSubtree` (corpus.mjs:141) into the workspace: from an outline subtree,
`I`/compile projects it into a **document** workspace. Pure, **zero model bytes**. Replaces the
`DOC_INITIAL` fixture.

**S3 — `print-outline` (document → new outline).**
From an open document, spawn a NEW outline: **copy** the doc (new outline owns its references),
**chunk** content into node **bodies** (default: blank-line/paragraph blocks → one node — reversible,
flag it), **model-mint each node title** (the one door, as offers), new outline holds a **back-reference**
to the source document. The structural inverse of compile.

**S4 — `harvest` (document chunk → node).**
Formalize the web `harvestChunk`: select a chunk in a document, harvest it back into a target outline
as a **new node** (never mutates a source; explicit gesture; #1).

**S5 — `reference` / `insertRef` (place a pointer).**
Place a **guidepost pointer** to a node/document (not inlined content) — the cross-workspace link that
makes "points to a thing we need" real. Renders as a navigable reference, jump-to on keypress.

### acceptance (per stage — all must hold)
1. **S1:** outline-view F1 lists/filters/switches existing outlines and creates new ones by typed name;
   document-view F1 does the same for documents. All keyboard. Switcher never lists verbs.
2. **S2:** from an outline, `I`/compile produces a document whose text is the projected subtree, with
   **zero model bytes** in the base projection; navigable as a workspace.
3. **S3:** from a document, print-outline yields a NEW navigable outline — nodes carry the doc's content
   as bodies, each with a model-generated **title** (arriving as a dispositionable offer), and a visible
   **back-reference** to the source document.
4. **S4:** selecting a chunk in a document and harvesting creates a new node in a chosen outline; the
   source document is unchanged; no machine writeback-through-inaction.
5. **S5:** inserting a reference places a navigable pointer (not inlined body); following it jumps to the
   target node/document by keyboard.

### context
- **Why one goal:** the five motions are one subsystem — the graph↔document layer — and only cohere when
  built together (compile makes docs; print-outline/harvest/reference move material back; the switcher
  holds the many workspaces they create). Each stage is independently verifiable, so the goal lands
  incrementally and never becomes a big-bang.
- **Seeds earned toward planted:** `document/outline-as-managed-workspaces`, `print-outline`,
  `projection-motions (compile · harvest · reference)` — promote on build + ≥2-session recurrence (harvest rule).
- **Explicitly cut:** strict bidirectional / live ref-writeback (retracted 2026-06-22) and the entire
  operation/flow seed group (different subsystem).
- Frontier record: `.ai/latent/explore/projection-grammar/findings.md`.
