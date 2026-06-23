<!--
name: path.md
description: CONTRARIAN (goal-validity) candidate path for the projection-grammar frontier — the route that proves the grammar should NOT be built, and names the one pain that would force a third motion.
responsibilities:
  - Attack the premise that "projection grammar" is the right target or unit
  - Survey the real compile/stitch/insert code and name KEEP/CHANGE/DELETE per milestone
  - Identify the single recurring pain that would FORCE a third projection motion to exist — or declare its absence loudly
-->

# Projection Grammar — Candidate Path B (CONTRARIAN: goal-validity)

> **Thesis:** Projection already has its two motions (`compile` = place-all, `stitch` = smooth-seams) and a latent third (`insert` = place-one). "Grammar" is the wrong target — there is no orthogonal motion-family to discover, only an existing third motion to *harvest from hiding*. Build the route that tries to need a grammar and fails; the failure is the finding. The real unit is not "motion" — it is **the selection-to-doc projection of the SAME set-op grammar that already exists on the bench.**

---

## The premise under attack

The frontier says: chart a *family* of graph→doc motions, Vim grammar mapped onto projection, "motions PLACE / humans AUTHOR claims." That framing smuggles in an abstraction (a grammar/family) before the duplication that would justify it exists. The project's own global rule: *burden of proof is on complexity; every added layer needs a named problem the simpler option can't solve.* Sandi Metz: **duplication is far cheaper than the wrong abstraction.** Inviolate #5 (uncapped ceiling via composition) is satisfied by the schema library that **already exists** — `compile` is not a schema, it is a pure read; `stitch` is already one schema among 27. A "projection grammar" as a *new* layer must name a motion that neither `compile` nor `stitch` nor `insert` can express. This path's job is to prove no such motion is reached-for twice.

**What the code actually shows (surveyed):**

- `compileSubtree(rootId, {all})` — corpus.mjs:141. PURE DFS tree-walk. ONE knob (`all`). Internal node → heading; leaf → verbatim body. Output is a *substring-composition* — provably the user's own text. This is the user's "compile is basically `I`" — *translate the whole subtree to the doc.* Zero model.
- `stitch` — verbs.mjs:218, a schema. N-ary, transitions-ONLY, hard-ruled against rewrite/summarize/paraphrase. The single model touch on the render side. Already proven-shaped (offers N−1 transitions; human promotes each).
- Web `i` insert — option-c-operator-buffer.html:1817. A THIRD graph→doc path *already in the code*: place ONE node's body into the CodeMirror DOCUMENT buffer at cursor. Manual, per-node, no model. **This is the latent third motion — and nobody named it as projection.**

So the field already has THREE projection motions: place-all (`compile`), place-one (`insert`), smooth-seams (`stitch`). The contrarian claim: that is not a grammar, that is the *complete* set, and the only work is to make the third one a peer of the first two rather than a buried web-only affordance.

---

## Milestones

### M1 — Name the three motions already in the code; refuse to invent a fourth
**Assumption:** the projection surface is already complete at {place-all, place-one, smooth-seams}; "grammar" is premature.
**Cheapest poke:** a one-page table mapping each existing path (`compileSubtree`, web `i`, `stitch`) to a Vim-ish verb and asking: *which Vim insert-motion has NO home here?* (`o`/`O` open-line, `A` append, `p` put.) If every plausible motion collapses onto one of the three, the grammar is closed — write that down and stop.
- **KEEP:** `compileSubtree` as-is; `stitch` schema as-is; web `i` insert.
- **CHANGE:** nothing yet — this milestone is a *refutation artifact*, not code.
- **DELETE:** the word "grammar" from the frontier framing. Replace with "the three projection motions."
**Fork:** if a fourth motion IS reached for here → bail to Path A (build the grammar). If not → continue; the rest of this path *hardens the three* instead of growing a family.
**Inviolate leaned:** #5 (composition, not new code — the three are already composable). **Risked:** none.

### M2 — Promote `insert` to a first-class CLI projection peer of `compile`
**Assumption:** the pain that *looks* like "needs a grammar" is actually "place-one only exists on the web, so the CLI half can't project a single node." The CLI has `compile` (place-all) but no `insert` (place-one).
**Cheapest poke:** `wk compile <id> --only` or `wk project <id>` that emits ONE node's compiled body (no subtree walk) to stdout — a 4-line reuse of the leaf-branch of `compileSubtree`. Try to author a doc by piping single nodes. Does the seam-pain force `stitch` naturally? If yes, the trio is sufficient.
- **KEEP:** `compileSubtree`'s leaf logic (reuse it).
- **CHANGE:** add a `--only`/depth-0 path to `compileSubtree` OR a thin `compileNode(id)` wrapper. One knob added, not a new module.
- **DELETE:** the implicit assumption that CLI projection = whole-subtree-only.
**Fork:** if `compileNode` + `compile` + `stitch` lets a real doc get authored on the CLI with no third *kind* of move → grammar disproven (◐→●). If authoring keeps stalling on a move none of the three express → that stall IS the named pain (go to M4).
**Inviolate leaned:** #4 (corpus owned, projection is pure read). **Risked:** #8 anti-shape (keyboard-reachable) — keep it stdout/argv, no mouse.

### M3 — Map the doc-buffer's existing motions to Vim *without adding any*
**Assumption:** the web DOCUMENT pane already implements the human half ("humans AUTHOR claims") via CodeMirror + `i` insert + harvest (option-c:2035). The "Vim grammar mapped onto projection" is *already there* — it just isn't labelled.
**Cheapest poke:** annotate the existing web keymap: `i`=insert-node-into-doc (place-one), harvest=doc-chunk→bench (the *inverse* projection). Ask: is there a projection MOTION the user reaches for that the keymap can't already do? Watch one real authoring session (or replay the transcript).
- **KEEP:** CodeMirror buffer, `i` insert, harvest-back. All of it. This is HUMAN-mode authoring (inviolate #1/#3 carve-out, sharpened 2026-06-22).
- **CHANGE:** documentation/labelling only — make `compile` (place-all) reachable from the web as the peer of `i` (place-one), so both projection motions live in one keymap.
- **DELETE:** any temptation to build a "projection mode" with its own command set. The motions are insert (`i`), compile (a key), stitch (a verb). Three keys, no mode.
**Fork:** harvest reveals projection is *bidirectional* (graph→doc AND doc→graph). If the contrarian must concede ONE new thing, it is not a third *forward* motion — it is naming **harvest as the inverse projection**. That is irreducible (neither compile nor stitch nor insert express doc→graph) and recurrent (already built + used). **This is the only honest candidate for a planted projection primitive, and it is the OPPOSITE of what the frontier asked to chart.**
**Inviolate leaned:** #3 (machine seam vs human pen — projection motions are HUMAN-mode, zero model except stitch). **Risked:** #8 anti-shape if a "projection palette" creeps in — forbidden.

### M4 — The forcing-pain test: try to break the trio, name what survives
**Assumption:** there exists at most ONE recurring pain that the {compile, insert, stitch} trio cannot express. Find it or declare its absence.
**Cheapest poke:** author three real docs from real corpora using only the trio. Log every moment the user wants a graph→doc move and can't make it. Tally by *kind*.
- **Candidate pains and their verdicts (predicted):**
  - *"I want to project a node but reorder/filter its children first"* → that is a **bench/navigate** operation BEFORE projection, not a projection motion. Not a new motion. (compile reads whatever order the graph holds.)
  - *"I want only the committed nodes / only one tag"* → `compile --all` flag + tag-filter already covers it. A knob, not a motion.
  - *"I want the doc to transclude a node so edits flow back"* → live transclusion. THIS is the one irreducible candidate: neither compile (one-shot copy) nor stitch (seams) nor insert (one-shot copy) maintains a *live link* doc↔node. **But** it collides head-on with inviolate #1 (machine commits nothing through inaction) and the corpus↔metadata line — a live two-way binding auto-propagates without a strike. So transclusion is not a *missing motion* — it is a **forbidden** one. The pain is real; the answer is "no," not "third motion."
- **KEEP:** the trio.
- **CHANGE:** nothing — this milestone produces a verdict, not code.
- **DELETE:** the hypothesis that a third forward motion exists.
**THE FINDING (said loudly):** *No recurring pain forces a third forward projection motion.* The two candidates that surface are (a) **harvest = inverse projection** (already built, the honest plant — but it is the REVERSE direction, not a new forward motion) and (b) **live transclusion** (forbidden by inviolate #1, not missing). Everything else that looks like a new motion decomposes into a pre-projection *navigate/filter* (bench-side) or a *knob* on `compile`. **The grammar should not be built. The work is: promote `insert` to a CLI peer (M2), label the three motions, and plant `harvest` as the inverse — then stop.**
**Inviolate leaned:** #1 (the transclusion verdict is #1 doing its job). **Risked:** the whole path risks being *too austere* — see fork below.

### M5 (conditional) — If and only if M4 finds a real forcing-pain: minimal grammar seed
**Assumption:** M4 found a recurrent, irreducible, *forward* projection move (it is predicted NOT to).
**Cheapest poke:** add exactly ONE schema to VERBS (like stitch already is) — never a "grammar" layer, never a projection mode. One verb, harvested by the recurrence rule (workshop-seeds.md HARVEST).
- This milestone exists only to honor the harvest rule: *if* the pain recurs across ≥2 real sessions, plant it as a schema, not as an abstraction. The grammar, if it ever exists, accretes one schema at a time exactly as Vim's grammar did — never designed top-down.
**Fork:** reaching M5 means Path B was wrong and Path A (grammar) was right — but even then the correct shape is "one more schema," not "a family."

---

## Fork map (where this path diverges from the build-the-grammar path)

- **M1 fork** — a fourth motion is named → defect to Path A.
- **M2 fork** — `compileNode` closes CLI projection → grammar disproven; harden, don't grow.
- **M3 fork** — harvest is conceded as inverse projection → plant *one* primitive, opposite-direction from the frontier's ask.
- **M4 fork** — a forward forcing-pain appears → M5 (one schema); else → STOP, the trio is complete.

## Inviolates ledger

- **Leaned on:** #1 (commits-need-a-strike kills transclusion), #3 (projection motions are HUMAN-mode; only stitch touches the model), #4 (compile is pure read of owned corpus), #5 (capability via composing the existing trio + schema library, never new code-layers).
- **Risked:** #8 anti-shape (no mouse-only / no command-palette-as-load-bearing) — any "projection mode/palette" violates it; this path forbids one. The austerity itself is the residual risk: if real authoring genuinely strains the trio and we refuse to see it, we under-build. M4's logging is the guard against that self-deception.

## Plan grade
**B.** Honest refutation with a code-witnessed trio and one named forbidden-pain (transclusion) plus one honest concession (harvest = inverse projection). Loses an A because the forcing-pain test (M4) is predicted, not yet run — the verdict is a strong hypothesis, not a measurement. Worth executing: M2 is cheap and either closes the question or surfaces the real pain.
