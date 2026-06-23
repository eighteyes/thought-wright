<!--
  workshop-3-stabs-synthesis.md — synthesis + recommendation across the three Workshop interface stabs
  One line: picks the winning interpretation, lists grafts from the runners-up, and gives hand-drivable run+walkthrough instructions for all three so the user verifies the call by driving.
  Responsibilities:
    - Recommend a winner with reasoning grounded in inviolates + felt-shape + spine-verified-by-keyboard (NOT the raw average)
    - List grafts (best ideas from runners-up) each naming the problem it solves
    - Give per-stab one-line verdicts + average scores
    - Give exact run command + 8-step keyboard walkthrough per stab, carrying the three confirmed bind/bug fix-notes
    - Recommend; do not seal. All three stay runnable; nothing auto-folds into .ai/proto.
-->

# The Workshop — three stabs, synthesis & recommendation

Three divergent front-ends were built over one shared substrate (`server.mjs` + `core/`), adversarially judged on four lenses (inviolate, ceiling, felt-shape, runs), then verified here by code-trace of every keydown handler, disk inspection of the corpora, and a live end-to-end persistence drive against a fresh corpus.

**Recommend; do not seal.** This is a recommendation. You verify by driving all three (instructions below). Nothing is folded into `.ai/proto`; all three stay runnable.

---

## WINNER: Stab A — spatial-canvas

**The deciding test (not the average):** the task says discount completion-luck and weight inviolates + felt-shape + spine-verified. A (avg 7.75) and B (avg 8.0) are within noise; C (7.375) is last on every lens that matters. The discriminator that splits A and B: **does each stab's worst defect sit ON or OFF its core thesis?**

- **A's thesis is spatial co-visibility** (hold conflicting branches in view, adjudicate them — the project's stated load-bearing bet). A's worst gaps are hoist-has-no-visual-zoom and fold-is-a-no-op — both **OFF-thesis convergence polish**. The diverge-and-hold core is fully intact, and the felt-shape judge scored A highest (7.5) precisely because three fork siblings stay co-visible after recenter and adjudicate is real crux-naming.
- **B's thesis IS the composable grammar.** Its worst bug — ace-jump is downward-only (`aceTarget` = `cursor + count`, workshop-B.html:487) while the bench renders **symmetric** relative numbers in both directions (`Math.abs(rel)`, :408) — sits **ON the headline primitive** and can run a verb on the WRONG node. The `c3↑` fluency claim the whole ceiling case rests on is unreachable.
- **C's core bet** (demote the spatial canvas to a flat linear bench so the document leads) **trades away exactly the spatial holding a working-memory-limited mind needs** — it starves the diverge-then-hold phase, which is the project's whole point.

**They tie where it's strictest.** All three score 9/10 on the inviolate lens; no inviolate, anti-shape, or graveyard violation fires in any of them, and nothing is disqualified. On felt-shape (the project's stated axis) A leads. B's one genuine edge is that it is the only stab anyone watched run by **real keyboard** including reload (A's and C's live keyboard runs were blocked by a browser-extension disconnect — an honest, disclosed gap, not a capability gap). I closed that gap empirically: a live drive of A's persistence backbone against a fresh corpus confirmed workspace + seed + promote(proposal→committed) + document + `[^id]` insert all persist as real markdown files. The substrate is identical across all three, so that proof transfers.

**Verified against code + disk, not notes:**
- Inviolate #1 is structural in A — every model verb writes `status:proposal` via `POST /proposals`; the sole commit path is `p` → `promote` (workshop-A.html:999). Disk confirms: `fork-bottoms-up-viral-y6lx.md` was promoted to `status:committed` with an EDITED body (proves edit+promote ran on a proposal).
- AI prose cannot enter the artifact: `insert` projects a `[^id]` reference only; the on-disk document (`growth-strategy-memo-fzke.md`) is marker-free human prose.
- PROSE mode makes every printable key type (workshop-A.html:966); guidepost-jump is on Tab/Shift+Tab (:961), strip is gated to caret-on-chip (:963) — the correct resolution of the n/N-vs-typing collision the spec left unbuildable.

**One known wart to fix first (carried into the walkthrough):** the in-app PROSE HUD hint still reads `n/N jump chip` (workshop-A.html:422) but the real binding is Tab/Shift+Tab. Stale help string, not a logic bug.

---

## GRAFTS — fold these from the runners-up into the winner

Each names the problem the winner currently has that the graft solves.

**From B → the composable operator grammar (count + marked-@ + dot-repeat).**
Problem it solves: A earns composition on ONE axis (the marked-set `@` operand) but counts do NOT ride the grammar at all — the `count × verb` / `count × motion` leg vim-grade fluency needs is absent (refuted against A's code: the 1-9 digit is fully consumed by `runSuggest`). B's `<count>c`, `2>`, dot-repeat (`.`) is the second orthogonal axis A is missing. **Fix-on-graft:** B's ace-jump is directionally broken (downward-only vs symmetric display) — port the grammar, but make `aceTarget` honor the sign of the displayed relative number (or render asymmetric numbers) so a number shown above the cursor addresses the node above it.

**From B → transient relative ace-jump numbers (completing A's dual-addressing).**
Problem it solves: A can teleport by stable id (`g` go-to-by-id, workshop-A.html:992 — it already has the stable half) but otherwise navigates by arrow-walk; you cannot quick-jump to a visible-but-distant crux. B contributes the TRANSIENT half — relative ace-jump numbers regenerated each render. (Note: B has only the transient half; its stable-id addressing is absent. A has only the stable half. Grafted together: A's `g` + B's ace-jump numbers = the full transient+stable dual-addressing the gelled design calls for.) **Fix-on-graft:** B's ace-jump direction is broken (see graft above) — port the numbers, not the broken `aceTarget`.

**From C → document-primary projection as a first-class view, and the zero-marker completion signal counting ALL markers.**
Problem it solves: A's document is a column on the plane (co-visible — good) but the writing loop is secondary to the canvas. C's DOC-leads framing is worth offering as an optional focus. **Carry C's completion-signal idea but fix its defect:** C counts only `[^id]` refs (workshop-C.html:323), so a doc with un-resolved `[>N]`/`[<N]` can falsely report "metabolized." The signal must count refs + sends + backs to be the true "artifact is marker-free" invariant.

**From C → in-document augment on a guidepost.**
Problem it solves: in A you must navigate back to the bench/tree to operate on a node a document references. C runs `Space+f/c/y` on a selected guidepost and lands angles on the bench (workshop-C.html:681) — a tighter write→diverge→insert loop. Worth offering inside A's PROSE/DOC column.

---

## Per-stab verdicts + average scores

	Stab	Avg	One-line verdict
	A · spatial-canvas	7.75	Winner — spatial co-visibility genuinely offloads working memory; diverge-and-hold is excellent; weak spots (hoist-zoom, fold, send block-boundary) are all OFF-thesis polish, none a kill.
	B · modal-buffer	8.0	Strongest ceiling and the only live-keyboard-verified spine, but its headline primitive is broken: ace-jump is downward-only while the UI shows symmetric numbers, so the fluency it bets on can mutate the wrong node.
	C · projection-cockpit	7.375	Coherent document-primary loop with a real hard-merge and structurally-enforced no-AI-prose, but it trades away the spatial holding the fractured mind needs and stubs the metabolize-visibility its own centerpiece depends on.

> Note: B's raw average is 0.25 above A. The task explicitly directs deciding on inviolates + felt-shape + spine-VERIFIED interpretation quality, not the average — and on the ON-thesis-vs-OFF-thesis-defect test, A wins.

---

## RUNNABLE INSTRUCTIONS — drive all three by hand

Each runs on its own port against its own corpus. Open the `http://localhost:PORT/` URL (NOT `file://` — the page calls same-origin corpus routes). Keyboard-only. To start from a clean slate, point `WK_CORPUS` at an empty dir (shown). To inspect the artifacts the builders left, drop the `WK_CORPUS=...` override and the stab uses its own populated `corpus/` (A and C only; B has none).

### Stab A — spatial-canvas (port 8788)

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-A
PORT=8788 WK_CORPUS=/tmp/wkA-drive node server.mjs
# open http://localhost:8788/
```

FIX-NOTE before you drive step 8: the on-screen PROSE hint says "n/N jump chip" — that is STALE. Guidepost-jump is **Tab / Shift+Tab**. If you press n/N in PROSE you will (correctly) type the letters n/N into your prose.

8-step spine, by keyboard:
1. **new workspace** — `Ctrl+n`, type a name, Enter. (Cold boot also auto-mints "Workspace 1", so on an empty corpus you already have one.)
2. **note → seed** — `a`, type your thought (e.g. "monorepo or polyrepo?"), Enter. Lands committed + unmarked in TREE.
3. **fork → N angles** — `Space` (crosses to AUGMENT), then `f`. Three framings fan horizontally as proposals on the BENCH.
4. **full grammar on ephemerals** — arrow `→` into the bench; on a proposal press `m` to mark it, `i` to edit it, or `Space` then `j` to adjudicate a marked set — all operate on `status:proposal` nodes.
5. **promote → committed** — focus a bench proposal, press `p`. It flips to a committed subnode under the seed (depth 1). Reload the page: it survives (it is a file on disk).
6. **document exists** — `D`, type a title, Enter. A DOC column appears on the right of the plane.
7. **insert [^id]** — focus the committed subnode, press `I`. A `[^id]` guidepost is appended to the active document body (persisted).
8. **write + strip** — `w` enters PROSE. **Tab** jumps the caret to the `[^id]` chip; **Enter** peeks the source; type your own words; with the caret ON the chip press **S** (or Backspace) to strip the marker. Badge goes to "◆ clear" at zero markers. `Esc` saves + exits.

### Stab B — modal-buffer (port 8789)

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-B
PORT=8789 WK_CORPUS=/tmp/wkB-drive node server.mjs
# open http://localhost:8789/
```

FIX-NOTE: ace-jump is downward-only but the bench shows symmetric relative numbers — a number shown ABOVE the cursor will jump to the mirror node below. For the walkthrough, reach a proposal with **arrows** (or a downward count), not by typing the number of a row above the cursor.

8-step spine, by keyboard:
1. **new space** — `Ctrl-N` (clean slate; no file until you note).
2. **note → root** — `n`, type, Enter. A committed root row.
3. **cast/fork** — `Space` then `f` (fork) or `<count>c` (cast N). N proposals land on the bench buffer.
4. **full grammar on ephemerals** — arrow to a proposal, `m` marks it (it appears in the `@`-strip); `Space` then `a`/`t`/`f` re-operate on it.
5. **promote** — arrow DOWN to a proposal, `p`. Committed; survives reload.
6. **new document** — `N`, type a title, Enter (modeline `doc` shows it).
7. **insert [^id]** — with a node under the cursor, `i` writes a `[^id]` ref chip into the active doc.
8. **write + strip** — `Enter` enters WRITE-NORMAL; `]` jumps to the next marker; `i` enters INSERT and type your prose (`Esc` back to NORMAL); `]` to the chip, `x` strips it. Zero-marker toast fires when the artifact is pure your-prose. `Esc` saves + leaves.

### Stab C — projection-cockpit (port 8790)

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-C
PORT=8790 WK_CORPUS=/tmp/wkC-drive node server.mjs
# open http://localhost:8790/
```

FIX-NOTE: WRITE state is a real textarea showing **raw `[^id]` tokens** (chips only render in the OUTLINE view). To strip a marker, put the caret just after the token and press **Backspace** over it. `\` toggles WRITE ↔ OUTLINE.

8-step spine, by keyboard:
1. **new workspace** — `g` then `w`, type a name, Enter. (A default document is auto-created with it.)
2. **note → seed** — focus is BENCH by default; `n`, type your thought, Enter.
3. **cast/fork** — `Space` then `f` (fork) or `c` (cast→fork). N proposals land on the bench.
4. **full grammar on ephemerals** — `↑/↓` to a proposal; `m` marks it; `Space` then `d` distills it — all on `status:proposal`.
5. **promote** — select a proposal, `p`. Committed; survives reload.
6. **document exists** — already present from step 1; `D` (in DOC/OUTLINE) makes another.
7. **insert [^id]** — select a bench node, `i` (sibling) or `I` (child). A `[^id]` reference is written into the doc body (never the node's content).
8. **write + strip** — `Tab` to DOC, `\` to WRITE; type your prose against the raw `[^id]` token; **Backspace** over the token strips it. Footer shows "✓ no guideposts — metabolized" at zero. (Counter currently counts only `[^id]` — see graft fix-note.)

---

## Bottom line

Drive A's diverge→hold→adjudicate loop and B's grammar back-to-back: A holds three conflicting framings co-visible and lets you adjudicate them in place (the thesis), and its weak points never touch that core. **Recommend A as the base; graft B's count+dot-repeat grammar (fixing ace-jump direction) and C's document-primary projection + full-marker completion signal onto it.** You dispose.
