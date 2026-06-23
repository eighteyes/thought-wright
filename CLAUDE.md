# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**The Workshop** — a keyboard-driven thinking instrument. A navigable spatial outline where model transforms operate on thought-as-material. The load-bearing thesis: model-mediated adjudication of conflicting branches yields reasoning you cannot reach by reading both sides alone. Vision: Engelbart's ceiling × Vim's grammar × Loom's substrate.

Read `.ai/intent-shape/workshop-intent-shape.md` before any build decision. The 5 inviolates and 8 anti-shapes are kill conditions, not guidelines. The seeds register (`.ai/intent-shape/workshop-seeds.md`) tracks which primitives are earned by use vs. asserted. Seeds are harvested by recurrence + irreducibility — never designed top-down.

## Running the prototype

Web front-end:
```
cd src
npm install          # first time
node server.mjs      # serves on http://localhost:3334
```
The page must be opened via `http://localhost:3334`, not `file://` — the browser calls `/structure` on the same origin.

CLI front-end (`wk`):
```
cd src
export WK_CORPUS=/abs/path/to/corpus   # defaults to ./corpus
node bin/wk.mjs help
```

## Architecture

Shared core, three front-ends. The one door + corpus live in `core/`; each front-end is a thin shell over it. See `.ai/plan/wk-cli/` and `.ai/explore/workshop-cli-approaches.md`.

**`src/core/verbs.mjs`** — the one door, front-end-agnostic. `VERBS` (name + mnemonic + arity + proven flag — the shared mnemonic table), `structure(verb, inputs, note)` (transforms on sonnet → `{result, results, suggest}`), `predict(text)` (the prediction bridge on haiku → fitting next-moves; offers only). No HTTP/DOM/fs.

**`src/core/corpus.mjs`** — the file layer (cli/tui). One node = one `<slug>.md` (frontmatter edges + body); auto-mint bare files; relations (kids/parentsOf/siblings/near); `writeProposal` (always a new proposal, never mutates), `strike` (only path to committed), `discard` (trash); `.wk/` machine-only sidecar.

**`src/bin/wk.mjs`** — the CLI front-end. argv → core; proven verbs adj/dst/fork + named tail; nav/dispose/add/mark/moves; stdout prints node id + one-line digest (not the reasoning — `wk show` reads content).

**`src/server.mjs`** — the web front-end. Imports `structure` + `VERBS` from `core/verbs.mjs`. Two routes:
- `GET /` → serves `web/option-c-operator-buffer.html`
- `POST /structure {verb, inputs[], note?}` → runs `core.structure(verb, inputs, note)` through the Claude Agent SDK (local auth, no API key, `~/.local/bin/claude`), returns `{result, suggest[], results[]}`. `results[]` only populated for `fork`. `note:true` returns 2-3 sentences instead of a paragraph.

**`src/web/option-c-operator-buffer.html`** — self-contained browser app. Keyboard-driven 2D spatial outline:
- Axes: left/right = time/derivation, up/down = depth/abstraction
- Groups = sibling sets (fork framings, Tab cycles them, z folds/expands)
- Modes: `Space` crosses the augmentation line into AUGMENT; `Esc` returns to HUMAN
- Every model call routes through `augment(verb, sources, depth, time, inline?)` or `doFork(n)` — no other model paths
- `inline:true` nodes render inside their parent card as sub-notes rather than standalone canvas nodes

## The one door

`structure(verb, inputs) → {result, suggest, results}` is the single model verb, in `core/verbs.mjs`. Named operations (adjudicate, distill, fork, lens, premortem, etc.) are **schemas** — data the one verb carries, not separate operations. New capability = new schema in the `VERBS` array in `core/verbs.mjs`, not new code — instantly available to all three front-ends. `predict(text)` is the one verb's fast-model sibling: it offers fitting next-moves but never acts (the prediction bridge, inviolate #1).

`fork` is the exception to the single-result contract: it returns `results[]` (N framings); each front-end lands them as N sibling proposal nodes under the source.

## Key decisions

- **`lens` is a schema category, not a specific operation.** Specific instances (`antagonist`, `socratic`) are predicted by the model for a given node. Never expose generic `lens` in the palette — it requires a specific named lens to be meaningful. The model's `suggest[]` is where specific lens instances surface.
- **HUMAN vs AUGMENT is the augmentation line as a gesture.** Crossing into AUGMENT is deliberate; the machine acts only on invocation, never through inaction. Every transform output is a proposal the human disposes of.
- **Palette is always model-predicted, never generic.** The `suggest[]` returned after any augment operation are contextual next-move predictions — specific to what the result opened up. The default palette (`PALETTE_VERBS`) is a fallback for fresh nodes; `lens` does not belong there.
- **User on Colemak** — arrow keys for motion, mnemonic letters for verbs. Anti-shape: no mouse/hover affordances. End-state is CLI + WWW; anything not keyboard-reachable doesn't ship.
- **Agent SDK message shape:** iterate `query({prompt, options})`; final text at `msg.type==='result' && msg.subtype==='success'` → `msg.result`. Local `claude` binary at `~/.local/bin/claude`.
- **User must never be locked waiting for LLM.** `augment()` is async; the keydown handler does not await it. Pending nodes show with pulse animation while model runs; user navigates freely.

## Key inviolates (do not violate)

1. **Machine offers; human disposes.** Every model output is `status:'proposal'`. Nothing commits through inaction. HUMAN and AUGMENT are separate modes.
2. Tool works on thought in whatever state it arrives — no tidy-first gate.
3. Operations live in the graph — never a chat sidebar, scrollback, or paste-into-a-box.
4. Corpus persists outside the session, owned by the user.
5. Skill ceiling uncapped — optimize the lifetime integral, not the median interaction.

**Anti-shapes:** no mouse-only affordances, no command palette as load-bearing interface, no prediction that fires without invocation, no fake merge (concatenation ≠ adjudication).

## Shape documents

File   Purpose
`.ai/intent-shape/workshop-intent-shape.md`   Inviolates, anti-shapes, scaffolding register
`.ai/intent-shape/workshop-seeds.md`   Primitives register — planted (earned) vs. seed packet (asserted)
`.ai/input/vision.md`   Canonical vision (merged from two drafts)
`.ai/input/parts-list.md`   Bench analysis of open architectural questions
`.ai/compress/`   Compressed session handoffs — read most recent before continuing
