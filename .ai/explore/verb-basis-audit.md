<!--
name: verb-basis-audit.md
description: Design verdict on whether the Workshop's schema library forms an orthogonal, complete basis — adjudicating 4 independent mappings against 4 adversarial attacks, measured at node-level against core/verbs.mjs ground truth.
responsibilities:
  - Render one committed verdict on the proposed {cardinality, lateral, vertical} x {generate, reorganize} basis
  - Separate code-grounded findings (built verbs) from prose-grounded ones (verbs absent from verbs.mjs)
  - State the orthogonality result with its scope (local vs global) and the completeness gaps with named verbs
  - Recommend, per the harvest rule, what is earned enough to plant vs what stays a watch-point — conservatively
-->

# The Workshop — Verb-Basis Audit

> *Status: explore (verdict, not enshrined)*
> *Date: 2026-06-05*
> *Measurement convention: NODE-LEVEL, per [core/verbs.mjs](file:///Users/god/projects/ai-jank/thought-wright/.ai/proto/core/verbs.mjs) output shape — `results[]` is populated only by the fork branch; every other verb emits `sections[]` + empty `results[]`, i.e. one output node. This convention is fixed first, because three of the four mappings let it float and the decompose/meta4 coordinate flips with it.*

**Verdict (committed): a partial truth with a small code-grounded core wrapped in a larger narrative overlay.** The proposed `{cardinality, lateral, vertical} x {generate, reorganize}` is not the orthogonal, complete basis the vision promised, and it is not a pure story either. Two things are real and earned: **cardinality** (the only axis with a code footprint — `arity` is a typed field in the VERBS array) and a **generate-vs-reorganize** content distinction that is genuinely independent of cardinality — but *only* in the converge column, witnessed by the two build-validated verbs adjudicate (generate) and distill (reorganize/compress) at fixed N→1. Everything past that core — the lateral/vertical sub-split, and the claim that generate/reorganize is a *global* free axis — is narrative fitted to a planted prior. The grid was drawn through ~2-3 build-validated behavioral points plus ~13 one-line prose descriptions, and six of the verbs it places (synthesize, braid, contrast, step-up, graft, cast) are absent from the code entirely. Outside the converge column the second axis is collinear, the neutral sub-split is non-exhaustive, and the cardinality axis is compound. The seeds-file hedge is correct: watch, do not enshrine.

# 1. ORTHOGONALITY finding

**Where the four mappings AGREED (robust structure).** Three independent agreements hold across the unbiased carvings:

- **The converge column carries both content values at one cardinality.** adjudicate generates a commitment present in neither branch ("reconcile beyond reading both", verbs.mjs L13/L50); distill removes content ("compress to the load-bearing core", L14). Same N→1, opposite content-delta, separated only by schema. This is the single clean witness that content-delta is not a relabel of cardinality. *Critically, both are `proven:true` in code — this witness rests on built behavior, not prose.*
- **Cardinality and content vary independently in that column** — so neither axis predicts the other there. This is the kernel all four mappings rediscover.
- **The basis bottoms out at the verb/schema boundary.** adjudicate/synthesize, braid/contrast, and lens/premortem/steelman/meta4 land at identical coordinates; the separator is "which schema", not an axis value. Three of four mappings name this independently. It is a feature: a clean coordinate names a *structural operation*, not a verb.

**Where they DISAGREED (blur = non-orthogonality signal).** The disagreements cluster on exactly the parts the vision over-promised:

- **The drill-down / step-up pair.** Mapping 1 reads "same vertical sub-axis, opposite Axis-B value" as *proof* the two axes are independent. This reading is wrong and the dedicated attack inverts it correctly: going concrete necessarily ADDS detail (generate); abstracting necessarily DROPS it (reorganize/compress) — so altitude-SIGN *forces* the content value. The content axis is doing altitude's job there, not floating free. That is collinearity disguised as freedom, not orthogonality. **Resolve against Mapping 1.** Two diagonal cells confirm the dependence: vertical-down x reorganize ("more concrete without adding content") and vertical-up x generate are both structurally unreachable.
- **Whether generate/reorganize is global or local.** Mapping 2 promotes it to one global content axis; Mappings 3 and 4 and Attack 1 find it free only in the converge region (diverge ⟹ generate; lateral ⟹ generate; vertical ⟹ sign-determined). The walk of all four cardinality regions settles it: the second axis earns independence in **1 of 4 regions**. Orthogonality is **LOCAL (converge-scoped), not global.**
- **Whether cardinality is one axis or two.** Mapping 2 splits it into operand-cardinality x result-cardinality (distill N→1, fork 1→N, cast N→N, lens 1→1 fill all four corners). This is a real refinement — but the fourth corner (cast, N→N) is a prose-only verb, so the split is *predicted*, not yet witnessed by built behavior.

**Is any axis redundant?** No axis is globally redundant, but the second axis (generate/reorganize) is *locally* redundant outside the converge column — collinear with altitude-sign in the vertical band, pinned to generate in the diverge and lateral bands. It is a free dimension at N→1 and a determined property everywhere else.

# 2. COMPLETENESS finding

The verb x basis placement, at the proposed grain, node-level. Code-grounded verbs (in VERBS) are marked `[code]`; prose-only verbs (seeds.md only, absent from verbs.mjs) are marked `[prose]`.

	cell	verbs	clean
	DIVERGE x generate	fork [code], cast [prose]	yes (2 occupants)
	DIVERGE x reorganize	— (decompose only at concept-level)	EMPTY at node-level
	CONVERGE x generate	adjudicate [code], synthesize [prose]	yes (2 occupants)
	CONVERGE x reorganize	distill [code], contrast [prose], braid [prose]	yes (3 occupants)
	NEUTRAL-LATERAL x generate	lens [code], meta4 [code]	yes (2 occupants)
	NEUTRAL-LATERAL x reorganize	—	EMPTY (likely void)
	NEUTRAL-VERTICAL x generate	drill-down [code]	non-clean (forced by sign)
	NEUTRAL-VERTICAL x reorganize	step-up [prose]	non-clean (forced by sign)
	(no cell)	premortem [code], steelman [code]	HOMELESS
	(no cell)	graft [prose]	HOMELESS

**The empty cells (predicted-missing, named):**

- **DIVERGE x reorganize** — empty at node-level. Its natural occupant is a *divergent restructuring*: fan one node into parts that were already latent, asserting nothing new (an explode/outline op). decompose at concept-level is exactly this; it reads neutral only because the node-level convention files it as one output node. A genuine predicted op the library lacks under the convention it actually runs.
- **NEUTRAL-LATERAL x reorganize** — likely *structurally void*, not merely unbuilt: a genuine reframe surfaces a perspective absent from the input, which is generate. A "reformat-in-place, no new angle" op could occupy it, but the lateral band is otherwise generate-only. If void, the lateral band constrains the content axis — a second locality where the axes are not free.
- **NEUTRAL + in-place** — there is no cell for same-altitude, same-framing, generative analysis. This is where premortem and steelman should live, and the sub-split has no slot.

**The unfit verbs (what the basis can't hold):**

- **premortem, steelman** `[code]` — both `arity:"unary"`, 1→1 neutral, generate net-new analysis at the SAME frame and SAME altitude. They reframe nothing (not lateral) and change no altitude (not vertical). The neutral sub-split `{lateral, vertical}` is non-exhaustive. *These are the strongest completeness failure: both are real, built verbs, and all four mappings flag them.*
- **graft** `[prose]` — listed unary in seeds but its description ("carry one node's structure onto another") is asymmetric BINARY (structure-donor + content-recipient, distinct roles). The cardinality axis offers unary, symmetric-N→1, and diverge — no asymmetric-binary value. A real shape the basis omits, but a *predicted* one: graft is not in code, and verbs.mjs's generic fallback would mismodel it as a symmetric set anyway.
- **distill** `[code]` — `arity:"any"` means its cardinality is operand-dependent (N→1 on a set, 1→1 on one node). One built verb, two cardinality cells. The verb does not own a single coordinate. *Code-grounded defect.*
- **decompose, meta4** `[code]` — coordinate flips neutral↔diverge with the measurement convention. Pinned to node-level here (one output node = neutral); the flip itself is the finding.

"Every cell fillable" is roughly true for the converge/diverge core (it is over-filled). "Every verb fits one clean cell" is **false** — at least premortem, steelman (built), graft (prose), distill's arity, and the sign-forced vertical pair resist clean placement.

# 3. The MINIMAL TRUE BASIS

Two answers, because the built library and the prose library are different objects. Per the harvest rule, lead with the earned one.

**Earned basis (the ~9 built verbs + 2 proven anchors): 2 axes.**

	axis	values	witness
	cardinality (operand-shaped)	unary (1→1) · set (N→1) · diverge (1→N)	`arity` field in code; fork 1→N, adjudicate N→1, lens 1→1
	content-delta	generate · reorganize/compress	adjudicate vs distill at fixed N→1 (both proven:true)

Content-delta earns axis-hood *only because the converge column witnesses it independently of cardinality.* Outside that column it degrades to a per-verb property. This is the smallest set that distinguishes the built operations, and it is honest about scope.

**Predicted basis (if the prose verbs are built): up to 4 axes** — operand-cardinality x result-cardinality x content-delta(ternary: generate/reorganize/compress) x reorg-mode(none/reframe/up/down). It is larger only because it must place cast (N→N), graft (asymmetric binary), braid (holds count), and the altitude pair — all currently prose. The ternary content axis (Mapping 4's correction: generate / reorganize / compress are three operations, not two) and the global reorg-mode axis are the two upgrades that survive scrutiny. **Do not adopt the 4-axis form until the verbs that demand it exist** — fitting axes through unbuilt verbs is the exact habit that produced the overreach.

**The contested third axis (move-mode: altitude / frame / in-place).** Under the one-door thesis, "which altitude" and "which frame" are *schema data* — the same layer as "which lens". The lens/premortem/steelman/meta4 collision is the basis correctly locating where verb ends and schema begins. Treating move-mode as an axis re-imports schema content into the coordinate system. Keep it as a watch, not an axis.

# 4. PREDICTIONS

Operations the basis implies should exist but the library lacks. Framed as hypotheses-to-watch, not a build list.

**Worth building (real gap, fillable):**

- **in-place expand / elaborate** — unary, 1→1, generate, no move. Add reasoning to one node at the same altitude and frame. No verb fills it; it is the home premortem/steelman approximate, and the clean cell the neutral band is missing. Most defensible real gap. ● worth building.
- **explode / outline** (DIVERGE x reorganize) — fan one node into latent parts without asserting a new commitment. The node-level empty cell; decompose at concept-level is its shadow. ◐ worth building if the node/concept seam is resolved toward diverge.

**Predicted-but-structurally-impossible (evidence of axis dependence, NOT buildable):**

- **DIVERGE x compress** — add branches while removing content. Impossible: a new framing is new information. The clean empty cell proving content is *determined* by count in the diverge region.
- **vertical-down x reorganize** — more concrete without adding content. Impossible: concreteness requires generated detail. Proof altitude-sign forces content-delta.
- **reframe x preserve** (NEUTRAL-LATERAL x reorganize) — a reframe that surfaces no new perspective. Likely void.

These three empty diagonals are not missing verbs — they are the basis confessing its axes are not fully free.

# 5. SEEDS-REGISTER RECOMMENDATION

Per the harvest rule (recurrence + irreducibility, proven-by-use over mentioned-in-manifesto), and deliberately conservative:

**PLANT nothing new.** No proposed axis passes both tests cleanly. cardinality has a code footprint but its single-axis form is contradicted by distill's `arity:"any"` and the operand/result split — it recurs but is not yet irreducible-as-stated. lateral/vertical and generate/reorganize-as-global-axis fail recurrence-by-use (they have zero implementation footprint — they live only in prose and the auditor's head) and fail irreducibility (collinear outside converge).

**One thing the audit earns — plant as a register note, not an axis:** *a clean basis coordinate identifies a structural operation, not a verb; residual collisions (adjudicate/synthesize, braid/contrast, lens/premortem/steelman/meta4) are resolved at the schema layer.* This has 4-mapping recurrence and is irreducible (it is the verb/schema boundary the seeds doc already asserts, now confirmed from the basis side). It strengthens the existing `schema` Seed; it does not add a primitive.

**Strongest WATCH-point: cardinality**, in its *split* form (operand x result). It is the only axis with code grounding and the only one with a falsifiable next test — build cast and graft and see whether the four operand×result corners and the asymmetric-binary cell actually populate.

**Explicitly do NOT promote:** the lateral/vertical sub-split (non-exhaustive, entangled with content via altitude-sign) and generate/reorganize as a global axis (local to converge). Keep them as prose annotations on the schema library until earned by real use, exactly as seeds.md L83 says.

# 6. Honest note on narrative

The null hypothesis is partly correct and must be conceded. The four mappings' "convergence" is contaminated: the same model produced all four, and seeds.md L83 pre-plants the exact three axes ("vertical · lateral · cardinality"). The tell is diagnostic — the one mapping that refused the prime (intent: "I deliberately did NOT lead with cardinality") diverged most, finding two cardinality axes and demoting generate/reorganize to a per-verb property. Least-primed produced most-divergent: the signature of a planted prior, not discovered structure. The grid is drawn through ~2-3 build-validated points plus ~13 prose descriptions, and 6 of the verbs it places are absent from verbs.mjs. **So most of the 8-cell grid is narrative — fitted to a fixture that is roughly one-third built.** What is NOT narrative: `arity` (a typed code field) and the converge-column independence witnessed by two `proven:true` verbs. The basis is real as a small code-grounded core (2 of ~15 candidate verbs build-validated) and mostly story beyond it. Treat it as a candidate descriptor, re-test on verbs harvested by use, and do not call it the orthogonal-and-complete basis the vision promised.
