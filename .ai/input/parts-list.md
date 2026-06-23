<!-- Provenance: data-dumped from the parallel vision chat, 2026-06-05, for shape-testing against the constitution and capture into the Seeds register. Source artifact — preserved verbatim. Reconciliation lives in workshop-seeds.md. -->

# Parts List

*Every component we named, laid on the bench and tested against the constitution.*

> **Iteration-1 reconciliation (2026-06-05).** The build resolved several of this bench's open bets. **`structure → propose` validated** as the single Augment door — one route ran adjudicate (n-ary) and distill over a real set; now planted in [Seeds](file:///Users/god/projects/ai-jank/thought-wright/.ai/intent-shape/workshop-seeds.md). **The named operators dissolved into schemas** exactly as this list predicted (merge family + unary ops = `structure` + a schema); the **schema library** is real, seeded from the architect's own skills. **`fork` reclassified** as a generative schema ("those make llms"), not the topological verb this bench called it. Still open and untouched by iteration 1: commitment storage-model, semantic edges, Context-set — each awaits its own build. This artifact is the pre-build snapshot; the Seeds register is the live reconciliation.

*A part **holds** if it is irreducible AND the inviolates don't demand it be split or merged. Verdicts: **HOLDS** (keep, it's foundational) · **MUSHY** (real but edges undefined — needs a decision) · **COMPOSITE** (not a primitive — it's other parts combined) · **DISSOLVES** (turns out not to exist / collapses into something else). The MUSHY and COMPOSITE ones are not failures — they're exactly the parts the merge prototype is built to resolve.*

---

## NOUNS — what exists in the shape

### Node — **HOLDS**
A unit of thought. Content + position-in-graph + version.
- **Shape:** atomic.
- **Why it holds:** irreducible; everything hangs off it. Inviolate 4 (persists, user-owned) forces it to be serializable. Inviolate 3 (verb lives in the graph) forces it to be the *output type of every verb* — transforms return nodes, not scroll.
- **Composes with:** everything. It's the universal currency.
- **Open edge:** does a node's *version* carry its whole history, or just a stamp? Async (jobs queued against a node that then changes) needs at least the stamp. History is a choice, not forced.

### Edge — **MUSHY**
A relation between two nodes.
- **Shape:** binary, directional.
- **The mush:** we never decided if edges are *pure topology* (parent/child/sibling, just shape) or *typed/semantic* (this node *refutes* / *depends-on* / *distills-from* that one). Huge consequence: typed edges are most of what makes corpus-ops expressive ("find everything that refutes X"). But typed edges also risk Inviolate 2 — if the user has to *declare* edge types, that's gardening.
- **The resolution path:** edges are *topological by default, semantically annotated by the machine on demand.* The user never types an edge; `structure` can *propose* a semantic edge ("these two contradict") which becomes real only on disposition (Inviolate 1). That keeps it forced-clean. **But this is a bet the merge prototype tests** — adjudicate has to *write* a "conflicts-with" edge somewhere, and that's the first real semantic edge. Watch whether it wants to be stored or recomputed.
- **Verdict:** holds as topology; semantic layer is real but deferred to the build.

### Commitment — **MUSHY**
A single claim or assumption a node makes. The unit of semantic conflict — the thing that contradicts across branches.
- **Shape:** extracted from a node (one node → many commitments).
- **The mush:** is a commitment a *stored first-class object* (pinned to the node, queryable, trust-scored, decay-tracked) or *always derived on demand* by `structure`? This is the single biggest open question in the parts list, because it determines whether the corpus has a queryable claim-layer or just recomputes everything.
- **Pull toward stored:** your trust-scored fact store and decay scanner already assume stored commitments with metadata. Corpus-ops like "where have I assumed X" are cheap if commitments are stored, expensive if recomputed every time.
- **Pull toward derived:** Inviolate 2 (works in any state) is happiest if nothing needs to be pre-extracted; derive-on-demand means the mess never has to be processed first.
- **Likely resolution:** derived-on-demand, then *cached* on the node (cache = stored without the gardening burden). The decay scanner invalidates the cache. This satisfies both pulls — but **the merge prototype is what proves the cache model holds**, because adjudicate is the first thing that needs commitments from two branches at once.
- **Verdict:** the concept holds; its *storage model* is the deepest open question, and it's a build-output, not a whiteboard decision.

### Crux — **HOLDS (as derived, not stored)**
The specific assumption-fork that generates a surface disagreement between two branches.
- **Shape:** emerges from a *pair* of branches (or a fork node). Not a property of one node.
- **Why it holds:** it's a genuine, nameable object with clear edges — but it's inherently *relational and derived*. A crux only exists between things. That's why it's a navigation *target* (`]c` jump-to-crux) and a `structure` output, never a stored noun you author.
- **Composes with:** the conflict-schema of `structure`; the adjudicate verb consumes it.

### Inviolate (the *thought-object*, not your constitution) — **HOLDS (as derived)**
What survives across all siblings/branches of a set — the shared core.
- **Shape:** emerges from N nodes. N-ary.
- **Why it holds:** clear object, clearly derived, clearly relational. It's the output of distill. Confusingly named (collision with your constitution's "inviolates") — **rename candidate: "the core" or "the invariant"** to avoid the clash.

### Commitment-set — **COMPOSITE**
The full set of claims+assumptions of a node.
- **Verdict:** not a primitive — it's just "all commitments of a node," i.e. Commitment × node. Drop it as a separate part; it's a query result.

### Corpus — **HOLDS (as a view, not a thing)**
The whole graph, addressable.
- **Shape:** the set of all nodes+edges.
- **Why it holds but is subtle:** "corpus" isn't a separate object — it's *the graph viewed as queryable substrate*. The part that actually matters is **addressability** (below), not the corpus itself. Inviolate 4 forces the corpus to be owned + exportable; Inviolate 5 (operate on past thinking) forces it to be reachable by transforms, not just the current session. *This is the Loom line* — Loom has a tree but no corpus-reach.

### Context-set — **HOLDS — and underweighted**
The specific nodes assembled as what the model sees for a given operation. Composed from anywhere in the graph.
- **Shape:** a curated subset of nodes, possibly at mixed resolution (some full, some compressed-to-core, some masked).
- **Why it holds and why it's been underweighted:** this is its *own primitive*, distinct from the corpus and from the branch. It's the workspace you curate. Inviolate 3 + the "compose, don't inherit" idea make this central — and we kept mentioning it and never giving it part-status. **It may be as important as merge** and got far less attention. Flag for the build: context-composition might be a second load-bearing experiment.

---

## VERBS — what you do in the shape

### structure — **HOLDS — candidate gravitational well**
Raw thought → typed object, via a schema. The Haiku call.
- **Shape:** (node-or-nodes, schema) → typed proposal.
- **Why it might be THE atom:** adjudicate = structure(two branches, conflict-schema) + attach. distill = structure(N, intersection-schema) + attach. crux-hunt = structure(branch, crux-schema) + navigate. steelman = structure(node, steelman-schema)? If this holds, you have **one verb + a library of schemas** instead of a pile of named operations — and Inviolate 5 (uncapped via composition) *wants* exactly this: few atoms, many combinations.
- **Forced by the constitution:** Inviolate 2 forces it to take raw mess (no user schema required). Inviolate 1 forces its output to be a *proposal*, uncommitted. Inviolate 3 forces its output to be a node. So the true atom is closer to **`structure → propose`** — the propose half is not optional, it's constitutional.
- **The test:** the merge prototype is, literally, the first real `structure` call with a conflict-schema. It proves or breaks the well.

### fork — **HOLDS (trivially)**
Split a node into divergent children.
- **Shape:** node → node + children.
- **Why it holds:** irreducible, pure topology, no model needed. The easy one. It's the substrate gesture Loom already proved.

### merge — **COMPOSITE / DISSOLVES as a single part**
Reconcile two branches.
- **Verdict:** **"merge" is not a primitive.** It's a family of five operations hiding under one word, and they don't share arity or shape. Calling it one part is the central mush. The real parts:
  - **synthesize** — (2 compatible branches) → 1 node honoring both. Rare (the fast-forward case).
  - **adjudicate** — (2 conflicting branches) → node naming the crux + chosen path. *The load-bearing one.* N=2.
  - **braid** — (2 branches) → node holding both in preserved tension. N=2.
  - **distill** — (N branches) → the core/invariant. N-ary.
  - **graft** — (1 claim from branch B) → transplanted into branch A. Surgical, N=1-into-1.
- **What actually holds:** each of these is `structure(inputs, its-own-schema) + attach`. So merge *dissolves into* `structure` + a schema-per-mode + an attach rule. **This is the strongest evidence `structure` is the well.**
- **For the build:** ship *only adjudicate* first. It's the falsifiable stone (anti-shape 5). The other four are deferred until adjudicate proves the model.

### compose-context — **HOLDS — and undefined**
Assemble what the model sees from anywhere in the graph.
- **Shape:** (selection of nodes, per-node resolution) → context-set.
- **Why it holds:** genuinely primitive, genuinely never defined past naming it. Produces the Context-set noun. Includes pin (always-in-context), mask (never), compress-for-context (low-res proxy).
- **Flag:** this and merge are the two verbs that earn the "workshop not library" claim. It's underspecified relative to its importance.

### navigate (motions) — **HOLDS (as a family)**
Move through the shape without side effects.
- **Shape:** graph-walk. Kinship (parent/child/sibling), linear (walk-order), jumps (root, leaf, fork-points, cruxes).
- **Why it holds:** pure, deterministic, no model, inherited largely intact from Loom. The thought-native addition — *jump-to-crux* — depends on `structure` having run, so it's navigation-over-derived-objects, which is fine.

### the unary operators (steelman, reframe, compress, expand, distill-one, probe) — **MOSTLY COMPOSITE**
- **Verdict:** these are probably all `structure(node, op-schema) → propose`. steelman = structure with a steelman-schema. compress = structure with a compression-schema. If so, they're not separate primitives — they're *schemas*, and the part that holds is `structure`. **This is the cleanest possible outcome** and it's what the parts list keeps pointing at: the operators you thought were verbs are mostly schemas wearing verb costumes.
- **The exception to watch:** compress is also a *context* operation (low-res proxy for token budget), so it has a foot in two camps. Possibly the one unary op that's more than a schema.

---

## INFRASTRUCTURE — the parts under the floor

### Job — **HOLDS**
An operation, queued, with identity and status, attached to a target node-version.
- **Shape:** (verb, target+version, schema, status, result-node).
- **Why it holds:** async (fire-and-forget, overnight sweep, speculative precompute) is impossible without it. Inviolate 1 makes the *result* a proposal, never auto-applied — so the Job's terminal state is "proposed for disposition," not "done and committed." That's constitutional, not optional.
- **Forced detail:** jobs must be *version-stamped* against their target — if the node changed while queued, the job flags staleness rather than applying to stale content. (Same primitive as decay invalidation — it keeps recurring, which means it's load-bearing.)

### the cache (resolved objects pinned to a node) — **HOLDS**
Structure-output stored on the node until the node's version changes.
- **Why it holds:** it's what turns nondeterministic `structure` into deterministic *repeated* operation (muscle-memory contract). It's also what makes commitments "stored without gardening" (Inviolate 2 stays clean). Invalidated by version change = the decay scanner's job.
- **Note:** cache + version-stamp + decay-invalidation are really *one mechanism* showing up in three places. Strong sign it's a real primitive. Possibly name it and treat it as foundational.

### the schema — **HOLDS — and is secretly the product**
The typed shape `structure` populates (conflict-schema, core-schema, steelman-schema…).
- **Why it holds and why it matters most:** if `structure` is the one verb, then **the schemas ARE the operations**, and the *library of schemas* is the thing that grows the tool from adjudicate-only to the full craft. The schema is to this tool what the layer was to Photoshop — the unit the whole capability-space is built from. Quality of each schema = quality of that operation. **The schema set is the actual surface a practitioner — and the builder — gets good at designing.**

### the ranked-affordance (the `l`-popup contents) — **COMPOSITE**
The few moves that make sense here, ranked, surfaced on demand.
- **Verdict:** not a primitive — it's `structure(current-node, affordance-ranking-schema)` run speculatively + cached. It's an *application* of the core verb to the question "what's worth doing here." Falls out of structure + cache + job. Nice confirmation the well is deep.

---

## WHAT HOLDS — the short version

**Forced foundation (build against these):**
Node · Edge (topological) · structure→propose · fork · navigate · Job · cache/version/decay (one mechanism) · schema

**Real but edges-open (the merge prototype resolves these):**
Commitment storage-model · semantic Edge · Context-set definition · whether `structure` is truly the single well

**Dissolved into the above (stop treating as primitives):**
merge (→ five schema-driven structure ops) · most unary operators (→ schemas) · commitment-set (→ a query) · ranked-affordance (→ structure + cache) · corpus (→ the graph as queryable view)

**The one thing the list keeps screaming:**
`structure → propose` may be the single verb, and **the schema is the unit everything is built from.** If true, the tool is *one verb and a growing library of schemas* — which is the cleanest possible foundation and the one most aligned with Inviolate 5 (uncapped via composition). The merge prototype — specifically adjudicate, the falsifiable stone — is the experiment that proves the well and resolves every open edge above.

**Underweighted, flagged for attention:**
Context-set / compose-context got a fraction of merge's attention and may be a second load-bearing experiment. Don't let it stay vapor.

---

## THE META-STRUCTURE — the grammar on top

The thing that plays the role vim's grammar plays:

**`[count] verb [scope] target → proposal`**

**The surface (what your hands do):** it reads like vim. A count, a verb, a scope (how far the operation reaches — node/subtree/branch/corpus-query), and a target (what it lands on — structural like a subtree, or semantic like a crux). `S s` = steelman this subtree. `2 S j` = steelman the next two siblings. `md q /risk` = distill across every branch matching "risk." The motion grammar for *movement* is genuinely vim-inherited (kinship on h/l, siblings on j/k, jumps to root/leaf/fork/crux) and that part is a clean port.

**The structural truth underneath:** vim has *many orthogonal operators* (`d`, `c`, `y`, `>`) times *many motions*. This tool isn't that. It's **one verb — `structure → propose` — times a library of schemas, times a graph-target.** What looks like a dozen operators (steelman, compress, adjudicate, distill) are all the *same verb* carrying *different schemas*. So the real meta-structure is:

**`structure(target, schema) → proposal → [human disposes]`**

That's the atom. The grammar on top is **`[count] schema [scope] target`** — where the thing you thought was the "operator" (the verb slot) is actually the *schema* slot. You're not choosing a verb. You're choosing *which lens `structure` looks through*, and pointing it at a place in the graph.

Three differences from vim — exactly the three places thought-work differs from text-editing:

1. **The fourth slot — scope — that vim doesn't have.** Vim targets are spatial and contiguous. Graph targets need *scope* (this node? the subtree? a corpus-query spanning everything?) as a slot separate from *target*. `structure` over one node and over ten thousand corpus nodes is the same verb at different scope. The "go broad" gesture made grammatical — the navigator's characteristic move is just *high scope*.

2. **The target can be semantic, which means selection is itself a model call.** Vim's `dap` selects one paragraph deterministically. `d x` (operate on the crux) has a target whose *extent you don't know until you ask* — resolving "the crux" is a `structure` call. Objects whose boundary is computed by comprehension. Tamed by the cache (resolve once, freeze, repeat) and the propose-confirm preview.

3. **The terminal `→ proposal` that vim doesn't have and the constitution forces.** In vim, `dd` deletes the line. Done. Committed. Here the verb's output is a **proposal**, never a commit — Inviolate 1 makes the propose-half constitutional. The true atom isn't `structure`, it's `structure → propose`, and a separate human keystroke disposes. Vim terminates in *mutation*; this terminates in *an offer.* That single difference is the augmentation-not-automation line written into the grammar itself.

**Where the grammar genuinely breaks vim's mold:** the binary/n-ary verbs. Vim has no clean "operate on cursor *and* a mark." Adjudicate, braid, distill, graft all need two-or-more targets. So borrow vim's mark/register machinery and bend it — mark branch A, navigate, fire against marked-plus-cursor. Distill drops multiple marks then fires n-ary. That's where you stop porting vim and start inventing — and it's not a coincidence that it's *the merge family*, the load-bearing operation, that lives exactly where the borrowed grammar runs out.

| slot | what it is | vim analog |
|---|---|---|
| count | repetition / n marks | `2`, `3` |
| **schema** | which lens `structure` uses (steelman, conflict, core…) | the operator slot — but it's *data*, not separate verbs |
| scope | how far the op reaches (node→corpus-query) | **none — this is new** |
| target | structural (subtree) or semantic (crux) | the motion — but targets can be model-resolved |
| terminal | **→ proposal**, human disposes | **none — vim commits; you offer** |

**The sentence to keep:** vim is many verbs over spatial text that terminate in mutation; this is one verb over a graph, lensed by a schema-library, scoped from node to corpus, targeting structure or computed-meaning, terminating in a proposal. Same *feel* in the hand — count, verb, motion, repeat — but four of the five slots are doing something text-editing never needed. The schema slot being *data not verbs* is what makes it grow without bound (new capability = new schema, not new code); the `→ proposal` terminal is what keeps it an instrument instead of an agent.
