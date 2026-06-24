<!--
name: context.md
description: Key files, decisions, and validated facts for building The Workshop's constraint layer.
responsibilities:
  - Name every file the build touches and what it owns
  - Record the load-bearing decisions already settled (shape + poke result)
  - Carry the build-notes the validate-or-kill poke surfaced
-->

# Constraint Layer — Build Context

**Shape source:** [.ai/explore/workshop-constraint-layer.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/explore/workshop-constraint-layer.md) · seeds in [.ai/intent-shape/workshop-seeds.md](file:///Users/god/projects/ai-jank/thought-wright/.ai/intent-shape/workshop-seeds.md)

**Validated (2026-06-23):** the core bet — a constraint set can judge a document, findings track the constraints, and removing a constraint removes its findings — is proven by [.ai/tmp/audit-poke.mjs](file:///Users/god/projects/ai-jank/thought-wright/.ai/tmp/audit-poke.mjs). The layer is worth building.

## Files

	src/core/verbs.mjs	the one door. Add `audit` schema (structPrompt branch + VERBS entry + mock case). audit returns `results[]` (findings) — lands like fork, NO door-plumbing change.
	src/core/corpus.mjs	file layer. Add `promote(id, role)` writing `status`+`constraint{}` frontmatter; `listConstraints()`; `falsify`/`reword`. Constraints persist in the OWNED corpus (#4).
	src/bin/wk.mjs	CLI. Add `wk promote`, `wk constraints`, `wk audit` (reads constraints from corpus, runs the door).
	src/server.mjs	web proxy. `/structure` already passes `inputs[]` through — audit needs no new route. May add `/constraints` GET if the HUD reads server-side.
	src/web/option-c-operator-buffer.html	web front-end. Promote (`g`→i/s), the docked constraint HUD beneath `#docEditor`, audit landing findings as bench nodes, constraint-mode toggle, falsify/generate. Browser-verified (HUMAN_REVIEW.md).

## Settled decisions (do not relitigate)

- **`audit` returns `results[]`** — each finding is one result string `[constraint] passage — why`, landing as a disposable bench node (the existing fork-results path at html:1380). Richer passage-anchoring is a later refinement, not v1.
- **`audit` takes `inputs = [documentText, constraintBlockText]`** — explicit, no `steer` overload. structPrompt('audit') reads inputs[0]=doc, inputs[1]=constraints.
- **Constraints persist as node frontmatter** (`status: inviolate|anti`, `constraint{role,wording,history}`) in the owned corpus — honors #4. The HUD is a render of it.
- **constraint-mode** is a toggle inside AUGMENT that injects the active constraint block into every op (via `steer` or an extra input) — guardrail, piecewise.
- **generate** is operand-less (no selection), reached on Space; **`g` is promote**, not generate.
- **HUD lock:** no verb is launchable from the HUD (code-enforced) — keeps it out of the command-palette anti-shape.

## Build-notes from the poke

- The model sometimes emits **unescaped double-quotes inside JSON string values** (broke Run 2's parse) — the `audit` prompt MUST instruct: no double-quotes inside string values. parseJSON's first-`{`/last-`}` slice already tolerates ```json fences.
- **Auth:** the prototype's model path runs through the local `claude` binary. A dry `sk-ant-` API key in the env hijacks billing — run with `ANTHROPIC_API_KEY` unset to reach the funded subscription login. Verify scripts and `node server.mjs` both need this.
- node is an nvm wrapper that recurses non-interactively — use `/opt/homebrew/bin/node`. node_modules live in `src/`.

## Verification idiom (repo pattern, NOT pytest)

Headless verify scripts in `.ai/tmp/` (logic + real model path) + interactive browser checks recorded in `HUMAN_REVIEW.md` with a session-id. Mirrors the graph-doc layer's "interactively verified 12/12".
