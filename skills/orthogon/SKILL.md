---
name: orthogon
description: Treat N weighted thoughts as directions in meaning-space and find their center, the trajectory orthogonal to all of them (the negative-space none states but all define), and an arrow-or-calm verdict on whether the set secretly agrees or only looks like it points. Use when you have a SET of items/positions/values/options with relative strengths and want the thing at their midst plus the one dimension none of them touches — "what lies at the center", "what's orthogonal to all these", "does this set actually point anywhere". Triggers on 'orthogon', 'center of these', 'orthogonal to all', 'negative space of the set', 'arrow or calm', 'what do these jointly point at'. A Workshop transform (thought-wright). Do NOT use to reconcile two branches (that's adjudicate) or to list differences (that's contrast).
---

# orthogon — center and orthogonal trajectory of a weighted multitude

A model-geometric transform. Each item is a **direction** in meaning-space; its strength is the
**weight** on that direction. From N weighted items it returns:

- **center** — the weighted centroid: the thought equidistant in their midst, pulled toward the
  strong items. Where the set agrees; a thought none states but all surround.
- **trajectory ⊥** — the direction orthogonal to all of them at once: the one move that leaves their
  consensus without favoring any single item. The negative space — what none of them IS but all
  jointly define by exclusion.
- **verdict** — resolving the resultant `r = Σ(strength · direction)`:
  - `arrow` — strengths **reinforce**; the multitude secretly agrees and has a live direction.
  - `calm` — strengths **cancel**; the set only *looks* like it points, strength spent fighting itself.
- **multitude** — if the items underdetermine the space, the 2–4 orthogonal directions they leave
  open, ranked by how hard the strengths lean along each. Empty when they pin a single normal (codim-1).

The load-bearing distinction: it tells a set that *secretly agrees* from one that *only looks like it
points*. Antiparallel strong items → `calm`; aligned items → `arrow`.

## Run it

Items are `{text, strength}` — `strength ∈ (0,1]`. Text can be a full sentence or a single word;
one word is enough material (the model reads it as a pure direction).

```bash
cd skills/orthogon

# CLI — inline, strength after :: (defaults to 1.0)
node orthogon.mjs "speed::0.9" "safety::0.8" "beauty::0.4"

# CLI — from a JSON file: [{"text":"...","strength":0.9}, ...]
node orthogon.mjs --file items.json

# offline / deterministic (no model call) — verifies shape, exits 0
node orthogon.mjs --file items.json --mock

# Interface — weighted sliders in, geometry card out
node ui-server.mjs        # → http://localhost:3355
```

Programmatic: `import { orthogon } from "./orthogon.mjs"` → `await orthogon(items, {mock})`
returns `{ short, center, trajectory, verdict, reason, multitude[], suggest[] }`.

## Dependency

The live path routes through the Workshop's agent SDK. The skill lives at `<repo>/skills/orthogon/`,
so it resolves `src/` two levels up automatically — no absolute path. Override with `WK_SRC=/abs/src`
if the layout changes. No live model available → use `--mock`. Model: `sonnet`, 60s abort ceiling.

## Folding into the one door

To promote from standalone skill to a first-class Workshop verb: add an `orthogon` branch to
`src/core/verbs.mjs`'s `structPrompt` using the prompt in `orthogon.mjs` as the schema, and a parse
branch for `{center, trajectory, verdict, multitude}`. It then becomes instantly available to the web,
CLI, and TUI front-ends, and every output stays a **proposal** — machine offers, human disposes.
