<!--
name: path.md
description: RISK-FIRST candidate path (scout C) for the projection-grammar frontier — prove a genuine SECOND projection motion exists before designing any grammar.
responsibilities:
  - Front-load the scariest assumption: does graph→doc projection have >1 irreducible member, or is the "grammar" just compile=I dressed in nouns?
  - Order milestones so M0 proves-or-kills the second member from REAL code/usage before later milestones design the grammar
  - Name KEEP/CHANGE/DELETE per milestone against the surveyed code
  - Mark fork points and the inviolate leaned-on vs risked at each step
-->

# Projection Grammar — Candidate Path C (RISK-FIRST / uncertainty)

> *Archetype: front-load the scariest assumption; isolate and prove the load-bearing primitive before anything else.*
> *Authority consulted: intent-shape (5 inviolates, 8 anti-shapes), seeds (HARVEST rule = recurrence + irreducibility, never top-down).*

## Thesis

**The scariest failure mode is inventing an elegant "projection grammar" whose only honest member is `compile`=`I`, with every other motion a dressed-up noun reducible to compile-plus-human-edit.** If that is the truth, a grammar is a lie and we should ship `compile` alone as the single `I` motion.

The risk-first survey already returns a *provisional* finding that flips the default fear: **two distinct projection motions exist in real code today**, not one.

- `compileSubtree(rootId)` ([corpus.mjs:141](file:///Users/god/projects/ai-jank/thought-wright/src/core/corpus.mjs)) — whole-subtree DFS graph→doc; pure substring-composition of node bodies. This is `compile`=`I` ("translate *everything* below this root into the doc"). Operand = a subtree. Result = a full document.
- `insertRef(docId, nodeId)` ([corpus.mjs:249](file:///Users/god/projects/ai-jank/thought-wright/src/core/corpus.mjs)) — projects **one** node into the active doc at point as a `[^id]` guidepost. Operand = a single node + a cursor position. Result = a placed reference, not a rendered subtree.

These are **not** the same motion at different arity. `compile` *renders content into prose*; `insert` *places a live pointer at a cursor*. `insert`'s output is a `[^id]` that `reparseMarkers`/`write` later resolves — the doc holds a **reference into the graph**, not a copy of it. That referential placement cannot be expressed as "compile a 1-node subtree then hand-edit," because compile would inline the body verbatim and lose the live binding. **That is the irreducibility test passing on the second member.**

So the honest grammar is at least 2-membered: **RENDER** (compile: subtree→prose, content) and **PLACE** (insert: node→cursor, reference). The Vim mapping the user reached for (`compile` ≈ `I`) is correct *and incomplete* — `I` is insert-everything; `p` is put-one-at-point. The grammar's real axis is **content vs. reference × whole vs. point**, and motions PLACE / humans AUTHOR claims (inviolate-safe: neither motion writes a claim; the human's pen does).

> **Provisional, not closed.** The finding is from code-reading, not from a witnessed *moment of need*. M0's job is to confirm `insert` was actually *reached for* in real usage (recurrence), not just built once (mentioned-in-manifesto). If recurrence fails, `insert` is a seed-packet asset, not planted — and the grammar collapses back toward 1.

---

## Milestones

### M0 — PROVE-OR-KILL the second member *(the whole risk lives here)*

**Assumption under test:** A second projection motion (`insert`/PLACE) is *irreducible* AND *recurrent* — reached for in ≥2 real decisions, and not expressible as `compile`+human-edit.

**Cheapest poke:** Read-only forensics, zero new code. Three cheap probes, in order, stop at first kill:
1. **Irreducibility (already ~passed by survey):** confirm `insertRef` produces a `[^id]` reference that `compile` cannot produce — diff the output of `compileSubtree(n)` for a 1-node subtree vs. `insertRef(doc, n)`. If they're substring-identical, the second member is fake → **KILL, ship compile alone.**
2. **Recurrence (the real gate):** grep the corpus + `.wk/` disposition log + HUMAN_REVIEW.md + compress handoffs for actual `insert`/`[^id]`/`wk insert` usage across ≥2 distinct sessions or docs. Manifesto mentions don't count; a strike/use does.
3. **Witnessed moment:** find one real passage where the user needed to *place a pointer* (keep the node live, defer its prose) rather than *render content*. The `[>N]`/`[<N]` cross-space marker in `reparseMarkers` is a candidate third witness — it's projection-as-reference into another space.

**KEEP:** `compileSubtree`, `insertRef`, `reparseMarkers`, the `[^id]`/`[>N]` marker grammar — all already real.
**CHANGE:** nothing — M0 writes no code.
**DELETE:** nothing.

**Fork point F0:**
- F0a *(survey holds — expected)*: ≥2 irreducible members confirmed → proceed to M1.
- F0b *(recurrence fails)*: `insert` built-but-unused → demote to seed-packet, **do not design a grammar**; ship `compile`=`I` as the sole motion and re-poke when a second use is actually reached for. *This is the honest kill the archetype exists to deliver.*

**Inviolate leaned on:** #2 (works on thought as it lies — both motions read, never tidy). **Risked:** none — M0 is pure read. **Seed rule honored:** plant only on witnessed recurrence.

---

### M1 — Name the two members' shared shape (minimal, ≤1 doc)

**Assumption:** RENDER and PLACE share a single operand→target signature, so they're members of *one* family, not two unrelated functions.

**Cheapest poke:** A one-page signature table — `motion(operand, target) → placement`. Compile = `(subtree, doc-whole) → prose`. Insert = `(node, doc-cursor) → reference`. If the signatures don't rhyme, they aren't a grammar — they're two tools. Write nothing else.

**KEEP:** both functions as-is. **CHANGE:** their doc-comments to name the shared signature. **DELETE:** nothing.

**Fork point F1:** signatures rhyme → M2 designs the grammar that holds them. Signatures don't rhyme → stop at "two tools," no grammar (cheaper-to-reverse than enshrining a false family).

**Inviolate leaned on:** #5 (small orthogonal grammar = uncapped ceiling). **Risked:** none.

---

### M2 — Map Vim grammar onto the proven members (≥2 members ONLY)

**Assumption:** The Vim insert/put family (`I`, `p`, `o`, `.`) maps cleanly onto the proven projection motions — *only now*, with ≥2 real members in hand, is grammar-design honest rather than top-down.

**Cheapest poke:** Bind the two proven motions to keys in the web doc pane (`I` = compile subtree at cursor, `p` = put focused node as guidepost) and dogfood one real document. The keystroke is the proof: if `p` never gets reached for next to `I`, the second member dies in use even though it survived in code.

**KEEP:** `compileSubtree`, `insertRef`, the CodeMirror DOCUMENT pane ([option-c:564,2018](file:///Users/god/projects/ai-jank/thought-wright/src/web/option-c-operator-buffer.html)), `stitch` as render-side seam-smoother.
**CHANGE:** the doc pane keymap — add keyboard-reachable `I`/`p` (no mouse — anti-shape #8). Wire web doc pane to `insertRef` (CLI has it; web may not yet).
**DELETE:** nothing. *Do not* invent `o`/`.` members until witnessed.

**Fork point F2:** `p` earns its keystroke in real use → consider a *third* member (e.g. `o` = open-new-fragment-from-node, or cross-space `[>N]` as a put-into-another-space). `p` doesn't earn it → grammar is honestly 2-membered; document and stop.

**Inviolate leaned on:** #3 (projection is graph-native, the doc pane is HUMAN-mode output, not a chat), #1 (motions PLACE, the human's pen AUTHORS — no motion commits a claim). **Risked:** #5's anti-shape *don't rebuild the command palette* — if `I`/`p` become a discoverable menu they cap the ceiling; keep them as keystrokes with at most a fading HUD.

---

### M3 — Harvest or compost (the grammar's membership is sealed by use, not design)

**Assumption:** The grammar's final membership is whatever survived keystroke-recurrence — not what we could enumerate.

**Cheapest poke:** Read the disposition log after M2 dogfooding. Plant into seeds-register ONLY the motions with witnessed recurrence + irreducibility. Compost the rest back to seed-packet.

**KEEP/CHANGE/DELETE:** registry-only — update [workshop-seeds.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/intent-shape/workshop-seeds.md). Candidate plant: **`projection` (verb-family)** with members RENDER/PLACE, *if* both earned. No code.

**Inviolate leaned on:** the HARVEST rule itself. **Risked:** none.

---

## Summary of forks

    F0   recurrence fails → KILL grammar, ship compile=I alone   (the archetype's reason to exist)
    F1   signatures don't rhyme → "two tools," no family
    F2   p doesn't earn its keystroke → honestly 2-membered, seal it
    F2'  p earns it → probe a 3rd member (o / cross-space put)

## Inviolate ledger

    Leaned on:  #2 (no tidy-gate), #3 (graph-native projection, doc=HUMAN output not chat),
                #1 (motions PLACE / human AUTHORS), #5 (small orthogonal grammar), HARVEST rule
    Risked:     anti-shape #1 (command-palette) at M2 — keep I/p as keystrokes, HUD may fade, never load-bearing
    Never crossed: no motion commits a claim; projection is read/place only; corpus owned & persistent (#4)
