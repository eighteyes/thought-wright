# Elaborate verb — design (the append-in-place disposition)

> Status: design (not built). 2026-06-13. Sibling to terse-by-default (tier 2, shipped).
> Origin: the executive-summary insight — verbs output terse, detail is *pulled* on demand.

## The problem

Every verb today is `structure → propose` that mints a **new node** (a sibling/child the human
strikes). The user named a second mode: with terse-by-default output, a result is an executive
summary; you then want to **grow one part of an existing node** — "request the model to elaborate
further as a node append operation." That is a different shape: **modify-in-place / append**, not
transform-into-new.

## The axis it introduces

	mode	operand → output	disposition on strike
	transform-into-new (current)	node → new node(s)	land as sibling/child
	question-node (inquiry)	node → questions	answer by authoring a child
	**elaborate (new)**	node + (section?) → expanded prose	**merge into the source node's body**

This is a new **disposition class**, parallel to how question-nodes were. It is the harvest of a
candidate primitive: the *append/in-place* disposition.

## The inviolate constraint (load-bearing)

Inviolate #1: machine offers, human disposes; nothing commits through inaction. The corpus↔metadata
boundary: changing the corpus needs an affirmative strike. Therefore elaborate **must not silently
mutate** a committed node. It **proposes** an expansion; only on strike does the expansion **merge
into the source body**. "In place" describes the *accepted result's relation* (it grows the source),
not a bypass of disposition. The proposal stage is unchanged; only the landing differs.

## Schema

- name: `elaborate`  · mnemonic: `elb` · arity: unary · model tier: sonnet (it's generative depth)
- operand: a node, optionally a **specific section** of a terse result (the "expand this detail" case)
- prompt: "Expand the thought below into its fuller form — concrete, load-bearing detail the summary
  omitted. Ground strictly in the given thought; add depth, not new claims." Return `{expanded: "..."}`.
- output: a single proposed expansion (not sections, not results) — a new return field `expanded` OR
  reuse `short`+one section flagged `merge:true`.

## Flow

1. A terse result node (executive summary) is focused — or a specific section within it.
2. `Space` → `elb` (or `:elaborate`). Fires on the node/section.
3. Proposed expansion shows as a pending→ephemeral attached to the source (visually "inside" it).
4. Strike (`p`) → the expansion **merges into the source node's body** (append, or replace the
   targeted section). Discard (`x`) → evaporates, source untouched.

## Open questions (resolve before build)

- **Append vs replace:** does elaborate append to body, or replace the targeted section's content?
  (Lean: append under the section, preserving the summary line.)
- **Section addressing:** the UI needs to target one section of a multi-section node. Today sections
  are flattened into `body`. May need sections kept structured on the node to address them.
- **Marking:** show an affordance that a node "can be elaborated" (every node can) — or leave it as a
  normal verb in the palette. (Lean: normal verb; no special affordance — anti-shape forbids clutter.)
- **Recursion:** elaborate on an elaborated node — fine, it just grows again.

## Implementation sketch

- `core/verbs.mjs`: add `elaborate` to VERBS; a `structPrompt` branch returning `{expanded}`; structure()
  passes it through (new field or reuse). Sonnet tier.
- HTML: a new disposition path — on strike of an `elaborate` proposal, write into the source node's
  `body` instead of promoting a separate node. This is the only genuinely new front-end code.

## Why this is earned, not designed-in

It recurred from real use (the latency work forced terse output, which created the need to pull
detail). It is irreducible — no existing verb grows a node in place; they all mint new nodes. Plant it
in the seeds register only after it's built and used (harvest rule).
