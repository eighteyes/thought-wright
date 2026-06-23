<!--
name: findings.md
description: Narrowed working path for the projection-grammar frontier — the main loop's cut across four scout paths, folding in the 2026-06-22 seed `outline ≈ document`.
responsibilities:
  - Record which scout paths survived the three blades (inviolates / risk-order / anti-shapes) and why
  - State the single working path (firm only at the next step)
  - Name the next cheapest poke and its acceptance
-->

# Projection Grammar — Narrowed Working Path (2026-06-22)

## Frontier (restated)
compile = `I` (insert-all: graph subtree → doc buffer). What is the minimal *earned* family of graph→doc projection motions — and is the document a **two-way view** of the outline? The 2026-06-22 seed **`outline ≈ document`** ("I want to edit a ref in the document") reframes the frontier: the live question is no longer *how many motions* but *can a projected ref be edited back into its source, human-driven, #1-legal*.

## The cut (three blades)

**Blade 1 — Inviolates.** No path dies on #1 for writeback: the intent-test clears human-driven editing (disposal, not machine transclusion). One *milestone* dies — Scout A's M4 `stitch`-into-doc with `autoFire:true` (option-c:926): machine writing prose into the human's doc without a strike crosses #1 + the fake-merge anti-shape. Drop that milestone; the rest of A survives.

**Blade 2 — Risk-order.** The riskiest assumption now is whether `outline ≈ document` is real and buildable without violating #1. **Scout C (risk-first)** front-loads exactly the relevant primitive: `insertRef` places a *reference/guidepost*, not inlined content (content-vs-reference axis) — the ref is the very thing the seed wants editable. C wins the spine. **Scout B (contrarian)** demanded a recurring forcing-pain before adding any capability; the seed *supplies* it (the architect's explicit want) — B's own gate is now satisfied, so B becomes the brake, not a veto.

**Blade 3 — Anti-shapes.** Command-palette: Scout D's whole thesis guards it; A's Vim-keys (motions, not a menu) risk it least. Fake-merge: only A's dropped M4 flirts with it. The seed's writeback is #3-compliant (editing in the doc, a legal human register).

## Working path (firm only at the next step)

- **Spine = C** (the ref is the irreducible second motion; content-vs-reference is the real axis).
- **Brake = B** (no grammar *layer*; the seed justifies exactly one new capability — editable ref — not a family).
- **Defer D** (admission discipline / growth rule) until ≥2 members are earned — build the member before the law.
- **Borrow A's** Vim-key mapping for *later* invocation; drop A's autoFire-stitch.

### Next step — the cheapest poke (M0): prove **ref-as-anchor**
The web doc buffer is presently a disconnected fixture (inits from `DOC_INITIAL`, never calls `compileSubtree`, harvest lives in RAM). The poke isolates one assumption and nothing else:

1. Wire the doc buffer to `compile` ONE real subtree from the live graph (kill the fixture for that subtree only).
2. Place ONE editable ref in the doc.
3. Edit that ref's prose in the document; on an explicit human gesture, the edit lands back on the **source node's body**.

**Acceptance:** editing a ref's prose in the document changes the source outline node, via an explicit human strike, with **zero** machine writeback-through-inaction. Proves `outline ≈ document` is buildable and #1-legal — promotes the seed from packet toward planted.

### The fork this poke settles
**ref-as-pointer** (a ref is a navigation guidepost; you jump to the source in HUMAN mode to edit) **vs. ref-as-anchor** (a ref is an editable handle on the source, edited in place in the doc). The seed asserts *anchor*; the poke is the cheapest test of whether anchor holds without breaking #1.

## Status
Narrowed, not yet armed. Awaiting architect's go (or steer) before writing the handoff + issuing `/goal`.
