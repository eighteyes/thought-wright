# Compressed Context
date: 2026-06-05
session: e7b1c496-be4a-4caa-829c-a86dad04f361

## Original Task
`/intent-shape` invoked on a vision doc, "**The Workshop**" — *"lets build out the structure for this vision."* A vision for a keyboard-driven instrument that makes thinking-well a craft: a navigable shape for thought (Engelbart's ceiling × Vim's grammar × Loom's substrate), operated on by model transforms, where the load-bearing operation is **merge/adjudicate**. Evolved from shaping docs → building a working prototype.

## Files Changed
Shape docs (`.ai/`):
- `input/vision.md` — canonical vision, merged from the two drafts below
- `input/workshop-vision.md`, `input/instrument-vision.md` — source drafts, marked superseded
- `input/parts-list.md` — bench analysis from a parallel chat + iteration-1 reconciliation header at top
- `intent-shape/workshop-intent-shape.md` — the constitution: parti, **5 inviolates**, **8 anti-shapes**, garden-bed legend, scaffolding register, changelog. Status: **building**. Inviolate #1 now carries the HUMAN/AUGMENT "operational face."
- `intent-shape/workshop-seeds.md` — Seeds register (rewritten). Planted: node, commitment, corpus↔metadata, selection, **structure→propose**, HUMAN verbs (navigate/edit), **schema**. Plus a Schemas library section; seed packet = crux, branch/sibling, compose-context.

Prototype (`.ai/proto/`):
- `workshop-00.html` — the instrument: 2D keyboard outline, HUMAN/AUGMENT modes, augment palette, real transforms. Self-contained.
- `server.mjs` — tiny Node proxy; `GET /` serves the html, `POST /structure {verb,inputs}` → `structure(verb,inputs)→{result,suggest}` via Claude Agent SDK (local auth, Sonnet, `maxTurns:1`). VERBS library + structPrompt + parseResult.
- `package.json` — `@anthropic-ai/claude-agent-sdk@^0.3.165`, type:module
- `probe.mjs` — one-off auth probe (can delete)

## Current State
Iteration 1 works end-to-end. Prototype is a keyboard-only spatial outline: **axes** = left/right time (derivation), up/down depth (abstraction), Tab cycles fork-siblings, z folds. **Modes**: `Space` ⇄ HUMAN (navigate/`i`edit/`a`add/`x`del/`m`select/`y`accept) and AUGMENT (contextual verb palette, pick number to fire); `Esc`→HUMAN; visible mode pill. **One door**: every verb routes through `structure(verb,inputs)` on Sonnet via Agent SDK local auth (**no API key**). Validated: adjudicate (n-ary), distill over a real set — produced genuine crux+synthesis beyond reading both branches. Model returns proposal **+ suggested next-verbs** (the affordance palette). The "second move" (operate on a verb's output as a node) works. Server runs in background → **http://localhost:8787** (must use this tab, not `file://`; restart: `node .ai/proto/server.mjs`). Browser-side untested by author — JS syntax-clean, endpoints curl-verified.

## Open Threads
- **`expand` (e) and `fork` (f) still MOCK** — the last verbs not model-wired. Next obvious crank.
- **Persist unbuilt** — refresh wipes state (inviolate #4). The deferred `P` (Polish was built incrementally; Persist not).
- `braid`/`contrast` schemas run the generic prompt path — lightly tested.
- Dead code in workshop-00.html: `sugFocus`, `fireSuggestion` (harmless leftovers from pre-modal design).
- Seed-packet items awaiting a build to earn them: crux, branch/sibling, compose-context. Parts-list still-open: commitment storage-model, semantic edges, Context-set (a flagged second load-bearing experiment).
- Candidate corollary to inviolate #1 (the corpus/metadata line) — promote to explicit shape if it recurs.

## Key Decisions
- **`structure(verb,inputs)→propose` is THE one Augment verb.** Named operations (adjudicate/distill/lens/premortem/braid/contrast/steelman/decompose/meta4/drill-down/step-up/graft/**fork**) are **schemas** = data, not code. New capability = new schema. Library **seeds from the user's own skills** (`/decompose`, `/meta4`, `/premortem`, lens).
- **HUMAN vs AUGMENT = inviolate #1 as a gesture.** Crossing into AUGMENT is deliberate; the machine acts only on invocation, never through inaction. Every transform output is a **proposal** the human disposes of.
- **merge dissolves**: it's one of several **corpus set-operations** over a **selection** (set is the operand; n-ary). `fork` is generative ("makes llms"), not topological — its output relation branch/sibling is the noun.
- Stack/UI is scaffolding: **Vim-inspired outline**, keyboard-only because end-state is **CLI + WWW** (anti-shape: no mouse/hover affordances — already tripped once). User is on **Colemak** → arrow keys for motion, mnemonic letters for verbs.
- Agent SDK message shape: iterate `query({prompt,options})`; final text at `msg.type==='result' && msg.subtype==='success'` → `msg.result`. Local `claude` binary at `~/.local/bin/claude` (alias adds flags).
- Methodology frame ("garden bed"): soil=inviolates, walls=anti-shapes, seeds=primitives, **light=user+model pair** (energy of growth), parti=telos. Seeds harvested by recurrence+irreducibility, never designed top-down.
