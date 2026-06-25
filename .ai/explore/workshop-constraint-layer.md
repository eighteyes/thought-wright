<!--
name: workshop-constraint-layer.md
description: Design capture for The Workshop's constraint layer — promote bench material to inviolate/anti-shape, condition all augment ops on it (constraint-mode), and let a doc-scoped validator judge the assembled whole in both directions (material vs shape).
responsibilities:
  - Record the diagnosis (the instrument is teleologically flat) and the corrected layer model (constraints on the document, exploration on the bench)
  - Hold the callable shape: promote · constraint-mode · generate · validate · dispose, and the prompt-assembly order they share
  - Classify the new Seeds this mints and route them to the seed packet (workshop-seeds.md)
  - Pin the cheapest poke (validate-or-kill) and the deferred decisions before any build
  - Capture the `pin` side-project (manual context, slotted after constraints in outline order)
-->

# The Workshop — Shape Layer

> *Named the **Shape Layer** (2026-06-25) — the layer that holds the shape (inviolates/anti-shapes) on the document and lets the bench test it. The mechanism keeps the `constraint`/`constrain` terms.*
> *Status: built (Phases 1–5) — 2026-06-23 shaped · 2026-06-24/25 built*
> *Sibling to [workshop-intent-shape.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/intent-shape/workshop-intent-shape.md) and [workshop-seeds.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/intent-shape/workshop-seeds.md). Seeds from this capture are routed to the seed packet, not planted (harvest rule: earned by build + recurrence).*

## Diagnosis

The instrument already works thought as **material** (the bench: fork / adjudicate / distill / merge) and **projects** it (the document: compile / print-outline). The recent build drift is all projection — the graph→document layer. What is missing is not a third material verb; it is **telos**. The instrument is *teleologically flat* — all present-tense material manipulation, no representation of what a given piece of thinking is *for*, and no judgment of whether the work is getting there. `fork` explores breadth at a point; nothing assembles a target the work is measured against.

This layer supplies the missing axis without inventing a new surface: the **document already is the projection**, so **shape lives on the document as constraints**, and the **bench is where those constraints get tested**. It mirrors the instrument's own planning pipeline — on 2026-06-22 an explore-latent fan ran the writing frontier through inviolate #3 and falsified its *wording*. The product should do what the process does.

## The corrected model

- **Bench** (material) — where thought is worked. Exploration verbs live here.
- **Document** (projection of the bench) — where **shape lives, as constraints** (inviolates / anti-shapes), docked beneath the doc pane. The doc is the thing the constraints govern.
- **The loop** — the bench **tests** the constraints. A constraint is a *living hypothesis*: it can be declared or harvested, and the bench can later confirm, reword, or kill it (the "B" choice — bidirectional falsification, mirroring merge's *allowed-to-fail* ethos).

Two stances on one object, split by **which way judgment points**:

```
        produce WITHIN the shape              judge ACROSS the material↔shape line
        ─────────────────────────             ───────────────────────────────────
constraint-mode: every augment op             validate (doc-scoped): one pass, both directions
        runs inside the constraints             ├─ audit:   material ⊢ shape (does the doc satisfy it?)
        → guardrail (piecewise)                 └─ falsify: shape ⊢ material (does the doc kill/reword it?)
```

A constraint is a **guardrail** when you produce and a **hypothesis** when you validate — same object, two stances. The guardrail conditions *piecewise* (op by op); the validator judges the *assembled whole* — catching hand-authored (HUMAN-mode) prose the toggle never touched, drift across many ops, constraints promoted after the text was written, and the case the toggle structurally cannot catch: the constraint itself is wrong.

## The callable shape

	promote `g`	bench node → constraint (inviolate / anti-shape); persisted as frontmatter on the owned node
	constraint-mode	a toggle inside AUGMENT — every model op runs within the active constraints (guardrail, piecewise)
	generate	verb category · operand-less · reached on Space · produces new material the toggle aims
	validate	verb category · document-scoped · judges the assembled doc against the whole constraint set, both directions
	dispose	each finding is the human's fork — fix material ↘ bench, or falsify/reword constraint ↘ shape

**Prompt-assembly order** (the shared seam this layer opens):

	1. inviolates / anti-shapes	from constraint-mode (when on)
	2. pinned nodes	from `pin`, in outline order (side-project, below)
	3. operand / inputs	the verb's own selection (none for generate)

## First seeds in each category — harvest the rest

The verb set is left open on purpose (harvest rule: earned by use, not designed top-down). Plant the first, mark the rest packet.

**generate** *(operand-less; conditioned by constraint-mode when on)*

	generate	first seed	produce 2–3 candidate fragments; conditioned by constraint-mode when on, from a steer when off
	vary · fill	packet	asserted guesses (variations · gap-filling) — cull or earn by use

**validate** *(doc-scoped; both directions = the two seeds)*

	audit	first seed	material ⊢ shape — run the doc; each violation a graph-native finding anchored to passage + constraint
	falsify	first seed	shape ⊢ material — a finding kills or rewords the constraint it strains (the falsification crown jewel)

> Names are scaffolding (the intent-shape doc holds exact verbs/letters as replaceable). `audit`/`falsify` name the two directions, not commitments.

## Inviolate check

- **#1 (machine offers, human disposes)** — promote, generate, and every validate verdict are affirmative strikes; generate lands ephemeral proposals; no disposition fires through inaction. *Watch:* validate must never auto-mark a constraint stale from its own output — it READS constraints, the human writes their verdict.
- **#2 (no tidy-first gate)** — constraint-mode is optional; generate runs with or without constraints; nothing demands you organize before a transform runs. The pile on the floor still works.
- **#3 (operation native to the graph, never a chat scroll)** — generate returns structure (bench nodes); validate findings land **graph-native**, each anchored to passage + constraint, individually disposable. No report-scroll. *This is the seam most at risk and the rule that resolves it.*
- **#4 (shape + corpus persist, user-owned)** — constraints persist as node frontmatter in the owned corpus; the HUD is a render of it. Reword history survives the session.
- **#5 (uncapped skill ceiling)** — the HUD is display+navigate only; **no verb is launchable from it** (structural lock, enforced in code). Sharper constraints → sharper conditioned output: a practitioner surface, not a "think-well-for-me" button.

> [WATCH POINT] Operand-less `generate` with constraint-mode *off* is the go-wide edge three adversaries flagged (a from-nothing generator slides toward "draft my email"). Chosen deliberately: #1 covers it (Space is a deliberate strike, never ambient), #5 backs it (wielded by a practitioner). Logged, not blocked.

> [WATCH POINT] The docked HUD is one launchable affordance away from becoming the command-palette anti-shape. The lock — no verb fires from the HUD — must be code, not discipline.

## The first stone (cheapest poke — validate-or-kill, no UI)

Hand-add two constraints to the seed NODES array (one inviolate, one anti-shape). Wire a single `audit` call that runs the seeded document against those two, returning findings as bench nodes anchored to the offending passage + the constraint. Then delete one constraint and rerun.

**The validate-or-kill question:** does the audit produce findings that visibly, *feelably* track the constraints — and change when a constraint is removed? If audit against a hand-written constraint set is indistinguishable from an unconditioned pass, the whole thesis (shape can judge material) is dead, and no promote / HUD / falsify machinery is worth building. ~30 lines, one model call, reuses the existing structure→propose landing path. No HUD, no promote gesture, no toggle UI.

A second poke (after audit clears) proves the falsify direction: seed a deliberately mis-worded inviolate (echo the 2026-06-22 #3 case) and confirm the audit surfaces it as a *constraint* problem the human can reword, not only a *material* problem.

### First-stone RESULT — 2026-06-23: **ALIVE**

Ran [.ai/tmp/audit-poke.mjs](file:///Users/god/projects/ai-jank/thought-wright/.ai/tmp/audit-poke.mjs) (real model path, subscription auth — note: the `sk-ant-` API key in env is a dry account; the SDK must run with `ANTHROPIC_API_KEY` unset to use the funded subscription login). Three passes over a real attention-paradox document with two planted targets.

- **Run 1 (both constraints)** — 4 findings, each anchored to passage + constraint + reason; 1 inviolate (un-costed prescription), 3 anti-shape (absolutes/superlatives). Findings track the constraints.
- **Run 2 (anti-shape dropped)** — the three absolute/superlative findings **vanished**, leaving only the inviolate finding. *Removing a constraint feelably changed what the audit could see — the core bet (shape gates judgment) is proven by the diff.*
- **Run 3 (mis-worded inviolate)** — the inviolate **stopped biting** (zero inviolate findings); the audit is sensitive to constraint *wording*, the substrate the `falsify` direction needs.

**Build-notes from the poke:** (1) `audit` output parser must strip ```json code-fences (Run 2 returned fenced JSON). (2) The model path requires `ANTHROPIC_API_KEY` unset to reach funded auth.

**Conclusion:** the thesis is validated; the layer is worth building. The seeds remain packet (validated ≠ built), but `audit`'s irreducibility-by-scope and the guardrail/hypothesis duality both held under a real run.

## Deferred decisions (do not gap-fill before the poke clears)

- **Constraint scope** — per-document vs project-global. Flagged by multiple scouts as real and expensive-to-reverse. Defer: the cheapest poke runs on one doc; building multi-doc scoping before audit proves signal is premature.
- **constraint-mode surface** — is the toggle a sub-mode of AUGMENT (assumed) or its own indicator? Confirm after the poke, when the conditioning is real.

---

## Side-project: `pin` (manual context)

A bench command, separable from the constraint layer but sharing its prompt-assembly seam.

- **Gesture** — `pin` on a focused bench node marks it as **context**. Pinned nodes are injected into every model op's prompt, **in outline order**, **after** the inviolates/constraints (assembly order above).
- **Why it belongs here** — it extends the same prompt-assembly the constraint-mode opened: constraints (the shape) first, pinned material (the working context) second, operand last. Constraints say *what the work must hold*; pins say *what the work should keep in view*.
- **Seeds** — `pin` (verb) and `pinned-context` (the ordered set injected after constraints) — both packet, earned on build + use.
- **#1 / #3** — pin is a HUMAN-register mark (no model), and the pinned set is structure injected into the prompt, never a chat surface. A pinned node is still an ordinary bench node; pin sets a flag, does not copy.
- **Open** — does pin scope per-document (like constraints) or per-session? Defer with the constraint-scope decision; the two likely share an answer.
