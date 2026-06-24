<!--
name: workshop-seeds.md
description: Seeds register for The Workshop — the generative primitives (nouns and verbs) the instrument composes from. Sibling to the intent-shape; the generative half of the garden bed.
responsibilities:
  - Hold the small orthogonal set of primitives (Seeds) the whole instrument composes from
  - Separate planted Seeds (earned by use) from the seed packet (asserted, not yet earned)
  - Keep the schema library (the verb-costumes structure wears) distinct from the verb-Seeds
  - Grow only by harvest — recurrence + irreducibility — never by top-down design
-->

# The Workshop — Seeds

> *Status: planting*
> *Last touched: 2026-06-22*
> *Sibling to [workshop-intent-shape.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/intent-shape/workshop-intent-shape.md) — the generative half of the same garden bed.*

## The garden bed

The methodology is one planted bed. The intent-shape holds the **soil** (inviolates — the enabling substrate growth roots into) and the **walls** (anti-shapes — boundaries that keep the temptations out). This file holds the **Seeds** — the generative primitives, *dormant* until grown. The **light** is the **user–model pair** — the live energy that grows the Seeds: the user brings the raw material of thought, the model the transform, and only together does a dormant primitive grow. The **parti** sits outside the bed as its *telos* — what the garden is grown for. You *consult* soil and walls to judge a move; you *compose from* Seeds to make one; growth happens only under light. *(Growth needs the full light — which is why the sleep-sweep, working in the dark of the user's absence, can only prepare metadata, never grow corpus.)*

## What a Seed is, and the harvest rule

A Seed is a primitive the instrument composes from — a noun (a unit the shape is made of) or a verb (an operation over it). The vision stakes everything on a *small orthogonal set* (the Vim lineage), so the register stays small on purpose. **A Seed is not a schema** — the named operations (adjudicate, distill, lens…) turned out to be *data* the one verb carries, not primitives; they live in the schema library below, not here.

**Seeds are harvested, not designed.** Vim's grammar accreted; it was never authored top-down. A primitive earns a place in *Planted* only by passing two tests:

- **Recurrence** — reached for in two or more real decisions, not just named once in the manifesto.
- **Irreducibility** — cannot be expressed through the other Seeds.

*Proven-by-use beats mentioned-in-manifesto.* Classification (verb vs schema) is orthogonal to status (planted vs packet): a thing is planted only when it has been *built and used*, whatever its kind.

## Planted

Earned by use — each carries the decision that minted it.

### Nouns — what the shape is made of

**node** *(the atom)*
A single unit of thought. The corpus is composed of nodes, and every other noun-Seed is defined against it (corpus = a set of nodes; branch = a relation between nodes; crux = a role a node plays; commitment = what a node asserts). The register names node-the-primitive; a corpus holds node-instances.
*Minted:* foundational — presupposed by every prior decision; named by the architect 2026-06-05.

**commitment** *(the unit of meaning)*
What a node asserts — and what adjudicate reconciles. Two nodes can share no words and assert the same commitment, or share every word and assert opposed ones; seeing which requires comprehension — why the merge family needs a model and a plain editor cannot follow.
*Minted:* the merge probe — "the unit of reconciliation is the commitment, not the token."

**corpus ↔ metadata** *(the load-bearing line is between them)*
The **corpus** is the accumulated thought (the set of nodes — the material). **Metadata** is the layer *about* it (staleness flags, conflict edges, rankings, precomputed candidate moves). The primitive is the **boundary**: the machine may freely write metadata; changing the corpus needs an affirmative human strike.
*Minted:* the sleep-sweep probe. A generative distinction every transform composes against ("which layer am I writing?"), not a wall.

**selection** *(the operand; the object half of verb × object)*
The focused node(s) a verb acts on. One node (unary) or a **set** (n-ary). The set is the operand for **corpus set-operations** — adjudicate / distill / braid / contrast applied to many nodes at once; "merge" is just one verb over the set, not a special primitive.
*Minted:* the interface scoping; **validated iteration 1** — `m` builds the set, an op applies to all of it.

### Verbs — two registers, split by actor (the augmentation line, inviolate #1)

**HUMAN — navigate & edit** *(no model; immediate; no proposal)*
- **navigate** — move through the shape without side effects: kinship (parent/child = depth), sequence (time ←→), siblings (cycle), jumps (fold). Built: arrows · Tab · z.
- **edit** — author thought by hand: add your own next thought, edit a node, delete. Built: a · i · x. The human, same-direction corollary to the generative verbs — *not* divergent (that's fork), *not* model-made.
*Minted:* iteration 1 — the architect's HUMAN/AUGMENT split. These are what the human does with no model in the loop.

**AUGMENT — `structure → propose`** *(the one model verb; its variety is schemas)*
Raw input(s) → a typed proposal, via a schema. Every named operation — adjudicate, distill, lens, premortem… — is *this one verb carrying a different schema*. Operand: one node or a selection. Output is **always a proposal** (a node, uncommitted) — never a commit (inviolate #1); the human disposes (accept = strike, or operate again = the second move).
*Minted:* **validated iteration 1** — one server door `structure(verb, inputs)` ran adjudicate (n-ary, 2–3 branches) and distill over a real set; the adjudication cleared the "couldn't-get-by-reading-both-branches" bar.
*Falsifiability intact:* whether structure is the single well for *all* the unary operators is not fully closed — those schemas run the same door but are lightly tested, and `expand`/`fork` are still mock (not model-wired). Planted as load-bearing, not proven-for-all-time.

### The craft-unit

**schema** *("secretly the product")*
The typed lens `structure→propose` looks through (conflict, core, steelman, premortem…). If structure is the one verb, the **schemas are the operations** — and the library is what grows the tool: new capability = new schema, not new code (inviolate #5, uncapped via composition).
*Minted:* iteration 1 — the prototype's verb library is real, **seeded from the architect's own thinking-tools** (decompose, meta4, premortem, lens); the model returns a *selection of suitable schemas* at disposition (the affordance palette). *meta4 came out of the corpus-set-operations work — it is itself a set-op schema.*
*Irreducible:* it is the data distinguishing one structure-call from another; no verb-Seed expresses *which lens*.

## Schemas — the library *(data, not Seeds)*

The verb-costumes `structure` wears. **Not primitives** — each is `structure(inputs, this-schema) → propose`. They dissolved out of the verb packet once the build confirmed the one-door model. They grow by accretion and seed from existing skills.

- **corpus set-operations** *(n-ary, over a selection)* — adjudicate (name the crux, reconcile) · distill (shared core) · braid (preserved tension) · contrast (the difference) · synthesize (fast-forward the compatible) · **cast** *(riff 2026-06-06)* — predict N divergent paragraph candidates from the selection; the N→N **divergent** set-op (others converge); each lands a proposal you strike. Not built.
- **unary** *(over one node)* — lens (reframe) · premortem · steelman · decompose · meta4 · drill-down · step-up · graft.
- **fork** — reclassified: per the architect, fork "makes llms" — it diverges a node into N framings, so it is a *generative schema*, not a topological verb. Its output relation is **branch/sibling** (a noun, below). Mock in iteration 1; not yet model-wired.

*Build-validated so far: adjudicate, distill. The rest run the same door but are lightly tested.*

*The library may organize on axes (watch, do not enshrine): vertical (step-up ↔ drill-down: abstraction) · lateral (lens, meta4: framing) · cardinality (fork / adjudicate / distill: many↔one). If it holds, it is the orthogonal basis the vision promised. Harvest, don't design.*

*Axes audit (2026-06-06 — [verb-basis-audit.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/explore/verb-basis-audit.md), 9 agents): the proposed {cardinality, lateral, vertical} × {generate, reorganize} basis is a **partial truth, not the orthogonal basis** — all four adversarial attacks landed. **Earned kernel (code-witnessed):** cardinality (`arity` is a typed field) + a generate↔reorganize distinction that is independent **only in the converge column** (adjudicate=generate vs distill=reorganize, both `proven`). **WATCH, not earned:** cardinality is likely **two** axes (operand × result — fork 1→N vs cast N→N); content-delta may be ternary (generate / reorganize / compress); `premortem`/`steelman` are **homeless** in the lateral/vertical sub-split; the basis resolves only to the verb/schema boundary. Surfaced a third flow-value beyond converge/diverge — **hold** (N→N: keep plurality open, refuse collapse). Plant nothing beyond the kernel; harvest the rest by use.*

## Seed packet

Asserted, not yet earned by a decision.

- **crux** *(noun)* — a node that is an assumption-fork; the destination of crux-hunting; a structure output, never authored.
- **branch / sibling** *(noun — relation)* — forked nodes held simultaneously; the relation `fork` writes. Sibling-cycle is built, but the relation as a named primitive isn't yet decision-earned.
- **compose-context / mask** *(verb)* — curate working memory: some nodes full-resolution, some distilled, some masked. *Riff 2026-06-06:* `mark → merge` is its prototypical form, so the **compose** half is already `selection` (planted); only **mask** (per-node resolution) remains unearned. Earns its slot the day a `cast`/op actually needs per-node resolution, not before.
- **hold** *(verb — candidate, riff 2026-06-06)* — keep a sibling set open on purpose; refuse to collapse. The third flow-move beside diverge/converge (the N→N region; `braid` is its converging cousin). Surfaced by the basis audit; relates to [[branch / sibling]]. Not built.
- **disposition-as-harvest-signal** *(metadata — candidate, riff 2026-06-06)* — the `strike`/`discard` record (which move, on which node-shape, was kept) is the metadata that makes the harvest rule **measurable** (recurrence → a count) and feeds prediction + the sweep. The bootstrap fuel (Engelbart's C-loop). Lives in `.wk/` (the [[corpus ↔ metadata]] boundary); offers only (#1). Not built.
- **document / outline (co-equal managed workspaces)** *(noun — candidate, asserted 2026-06-22)* — the instrument holds **many** outlines and documents, named and switchable (F1 **kind-aware** switcher: select-existing-or-create-new, per view — outline-view manages outlines, doc-view manages docs). The **document** is the linear prose register; the **outline** is the rooted working tree of [[node]]s — *and the outline is where you work* ("outline as a working space"). *Architect retracted the strict bidirectional bridge (2026-06-22):* outline and document are **not live-synced** — you cross between them by **spawning** ([[print-outline]]), not by writeback. The F1 switcher is **navigation, not operation** — the command-palette anti-shape is cleared by intent-test (a workspace switcher is not the model-transform surface that caps the ceiling). Earns planted when multi-workspace management is built and reached for in ≥2 sessions. Redraws the [[corpus ↔ metadata]] boundary.
- **print-outline** *(verb — candidate, asserted 2026-06-22)* — doc → a **new** outline: *copy* the document (so the new outline owns its own references), *chunk its content into node **bodies***, and use the model (the one door) to *mint each node **title***; the new outline **points back** to its source ("has weight and points to a thing we need" — provenance). The structural **inverse of compile/`I`** (compile inlines outline→doc; print-outline chunks doc→outline). A one-shot **spawn, not a live binding** — which is why it satisfies "no strict bidirectional bridge." #1-legal: model titles arrive as offers; human disposes. Not built. *(Supersedes the earlier "edit a ref in the document" want — the architect's refined form is spawn-a-new-outline, not live ref-writeback.)*
- **projection motions: compile · harvest · reference** *(verbs — candidates, asserted 2026-06-22; partially built across front-ends)* — the graph↔document **motion family** the workspace goal unifies. **compile** = `I`, outline→doc placement (built: `compileSubtree`, corpus.mjs:141; not yet in the web workspace). **harvest** = doc chunk→node, the doc→graph inverse (built: `harvestChunk`, web, RAM-only). **reference** = `insertRef`, place a *pointer/guidepost*, not inlined content (built CLI, corpus.mjs:249; not web). Each *places or extracts* material; **none authors claims** (motions place, humans compose). Earn planted when unified into the web working space and reached for in ≥2 sessions. Siblings of [[print-outline]] (compile is its inverse; harvest its finer-grain cousin); all live under [[document / outline (co-equal managed workspaces)]].

### Constraint layer *(asserted 2026-06-23 — full shape in [workshop-constraint-layer.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/explore/workshop-constraint-layer.md))*

The instrument is *teleologically flat* — all present-tense material work, no telos. This family supplies it: **shape lives on the [[document / outline (co-equal managed workspaces)|document]] as constraints**, and the bench **tests** them. A constraint is two stances on one object — **guardrail** when you produce, **hypothesis** when you validate.

- **constraint** *(noun)* — a [[node]] promoted to **inviolate** or **anti-shape**, persisted as frontmatter on the owned node (#4), a *living hypothesis* the bench can confirm/reword/kill. Redraws the [[corpus ↔ metadata]] boundary: human-struck shape *about* the corpus, never a sweep write. Earns planted when promoted in ≥2 sessions **and** at least one is later falsified by the bench (recurrence + the loop firing). Not built.
- **constraint-mode** *(mode — candidate)* — a toggle inside AUGMENT: every `[[structure → propose|structure]]` op runs **within** the active constraints (guardrail, piecewise). A sub-face of the augmentation line, not a third mode (HUMAN ops have no model to condition). Earns planted when the toggle conditions a real op and is reached for again. Not built.
- **generate** *(verb category — candidate)* — operand-less generative verbs, reached on Space; produce new material the constraint-mode aims. The first **arity-0** door-call (operand = the constraint context, not a [[selection]]) — irreducibility candidate vs [[structure → propose]]. *First seed:* bare `generate`; `vary`/`fill` held as guesses. *Watch:* operand-less + mode-off is the go-wide edge — covered by #1 (deliberate Space strike) and #5, logged not blocked. Not built.
- **validate** *(verb category — candidate)* — **document-scoped** judgment of the assembled doc against the whole constraint set, **both directions**: `audit` (material ⊢ shape) and `falsify` (shape ⊢ material). Irreducible by *scope* — a whole-doc × all-constraints pass no node-verb reaches. Findings land **graph-native** (anchored to passage + constraint, individually disposable — #3), never a report-scroll. The product form of the 2026-06-22 inviolate-#3 reality-test. Earns planted on build + a real falsify firing. Not built.
- **promote** *(verb — candidate)* — the bench→constraint gesture (`g`): a status flip to inviolate/anti-shape. May reduce to a [[schema]] of strike-to-a-status rather than its own Seed; harvest only if it needs its own data envelope (`constraint{role, wording, history}`). Not built.
- **pin / pinned-context** *(verb + noun — candidate, side-project)* — `pin` marks a [[node]] as **context**; the pinned set is injected into every op's prompt **in outline order, after the constraints** (assembly: constraints → pins → operand). Constraints say what the work must hold; pins say what it should keep in view. A HUMAN-register mark (no model); the pinned node stays ordinary (pin sets a flag, no copy). Earns planted on build + use. Not built.

---

## Changelog *(optional)*

- 2026-06-23 — **Constraint layer core bet VALIDATED** (cheapest poke, real model path — [.ai/tmp/audit-poke.mjs](file:///Users/god/projects/ai-jank/thought-wright/.ai/tmp/audit-poke.mjs)). An `audit` of a real document against two hand-written constraints produced passage-anchored findings that tracked the constraints; **dropping the anti-shape constraint removed exactly the anti-shape findings** (shape gates judgment — the load-bearing bet, proven by the diff); a mis-worded inviolate stopped biting (the `falsify`-direction substrate holds). Seeds stay **packet** (validated ≠ built). Build-notes: audit parser must strip ```json fences; SDK needs `ANTHROPIC_API_KEY` unset for funded auth. Full result in [workshop-constraint-layer.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/explore/workshop-constraint-layer.md).
- 2026-06-23 — **Constraint layer shaped** (warm-mode session + 4-scout adversarial fan). Diagnosis: the instrument is *teleologically flat* — shape lives on the [[document / outline (co-equal managed workspaces)|document]] as constraints; the bench tests them. Added packet family **constraint · constraint-mode · generate · validate · promote · pin/pinned-context** (full capture [workshop-constraint-layer.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/explore/workshop-constraint-layer.md)). Key shape-decisions: constraints are a **toggle conditioning all augment ops** (not an operand) — dissolves the go-wide/garden-gate pincer the scouts hit; `generate` stays **operand-less** (verb category on Space); `validate` is **doc-scoped, both directions** (audit material⊢shape · falsify shape⊢material), findings **graph-native** (#3). First seeds planted per the harvest rule, rest deferred to use. Deferred: constraint scope (per-doc vs global). Nothing built — cheapest poke = audit one doc against two hand-written constraints, validate-or-kill before any UI.
- 2026-06-23 — **Graph↔document layer BUILT** (branch `graph-doc-layer`, S1–S5). `document/outline-as-managed-workspaces` (F1 kind-aware switcher) + `print-outline` (doc→outline, model-titled, ephemeral offers) + `projection-motions` (compile=`I` outline→doc; harvest chunk→node; reference=`r` pointer + Alt-Enter follow) now exist in the web front-end and the `title` schema in the one-door. **Still packet, not planted** — built once; promotion needs recurrence (reached-for in a 2nd session) per the harvest rule. Headless-verified (logic + real model path); browser interaction pending human review (HUMAN_REVIEW.md).
- 2026-06-05 — Register opened. Architect named the primitives **Seeds** and mapped the methodology to a garden bed. Planted node / commitment / corpus↔metadata. Verbs placed in the seed packet to accrete by use. Harvest rule set.
- 2026-06-05 — Light = the user–model pair; parti relocated outside the bed as telos. Coherence check passed (the half-lit sleep-sweep re-derives inviolate #1).
- 2026-06-05 — **selection** promoted; drill-down / step-up / lens added to the packet; interface stance decided (outline, vim-inspired).
- 2026-06-06 — **Riffing session (cast · compose-context · converge/diverge/hold · basis audit).** Added schema **`cast`** (N→N divergent: predict N divergent paragraph candidates from a selection; not built). Refined **compose-context/mask** — `mark→merge` shows its compose-half is already `selection`; only `mask` is unearned. Ran a 9-agent **basis audit** ([verb-basis-audit.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/explore/verb-basis-audit.md)): the {cardinality, lateral, vertical}×{generate, reorganize} basis is a partial truth — earned kernel = cardinality + converge-column generate/reorganize; rest is WATCH. Added packet candidates **hold** (third flow-value) and **disposition-as-harvest-signal** (the strike/discard record as bootstrap fuel). Planted nothing — harvest by use.
- 2026-06-22 — **Planted packet candidate `outline ≈ document`** (asserted). Architect's want — "I want to edit a ref in the document." Document reframed as a *view of* the outline, not a separate register; editing a projected ref edits its source node. Intent-test on #1: human-driven writeback is disposal, not machine transclusion — legal under #1's intent. Opens the **ref-as-pointer vs. ref-as-anchor** fork. Not built; web doc buffer is currently a disconnected fixture.
- 2026-06-22 — **Goal expanded to the full graph↔document layer** (architect: "do the graph layer"). Added packet entry **projection motions (compile · harvest · reference)** — the motion family unified by the workspace goal, partially built across front-ends. Handoff [outline-doc-workspace-0622.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/handoff/outline-doc-workspace-0622.md) rewritten as a **5-stage sequenced goal** (workspaces+F1 · compile · print-outline · harvest · reference). Operation/flow seeds (crux, hold, compose-context/mask, disposition-as-harvest-signal, branch/sibling) held **OUT** — different subsystem, deferred to avoid the cathedral.
- 2026-06-22 — **Architect retracted the strict bidirectional bridge.** Revised `outline ≈ document` → **co-equal managed workspaces** (many outlines + docs, F1 kind-aware switcher; navigation-not-ops, command-palette anti-shape cleared by intent-test). Added verb **`print-outline`** (doc→new outline: copy + chunk-to-bodies + model-minted titles + back-reference; the structural inverse of compile/`I`; a *spawn*, not a binding — supersedes the live ref-writeback want). Goal sized → **document/outline workspace management**; handoff [outline-doc-workspace-0622.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/handoff/outline-doc-workspace-0622.md). Seeds asserted, not earned.
- 2026-06-05 — **Iteration-1 coherence pass.** Built the prototype, then reconciled the register to what the build validated. **Planted `structure → propose`** (one door ran adjudicate-n-ary + distill — validated, falsifiability intact), **`schema`** (the unit of craft, library seeded from existing skills), and the **HUMAN verbs** (navigate, edit). **Culled the schemas out of the verb packet:** merge / distill / lens / drill-down / step-up — and **fork** — are now *schemas of the one verb*, not verb-Seeds (the parts-list prediction, confirmed). Fork reclassified as generative (architect's "those make llms"), not topological; its output relation branch/sibling stays a noun. `compose-context` kept in the packet (never built). Geometry note reframed onto the schema library, not "verbs."
