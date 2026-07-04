---
name: shape-board
description: Serve one round of a keyboard-driven Q&A board over an intent-shape doc, block until the human disposes of every card, and return their dispositions as JSON. Use when an interrogation/convergence loop (e.g. shape-interrogator) needs a human to answer a batch of multiple-choice questions against a live document instead of firing them one-by-one through AskUserQuestion. Triggers on "shape-board", "serve the shape board", "board this round", "interrogation board".
---

# shape-board — one round of the shape-interrogation board

The board is the non-isolated alternative to `AskUserQuestion`: it holds a whole
batch of questions in spatial context beside the live shape doc, and the human
drives it entirely by keyboard. The calling loop owns convergence; this skill
owns **one round** — present, collect, return.

## Contract

```
in   { docText, batch:[ { q, choices:[ { label, what_changes } ], anchor? } ] }
out  { dispositions:[ ... ], escalated:[q_text] }
```

- `docText` — the current (in-memory) shape doc, inlined. Never a path; the loop
  holds the live doc and need not flush to disk.
- `batch[].anchor` — OPTIONAL. The doc element a question probes, e.g.
  `"inviolate:2"`. Display-only: it labels the card so the human sees which element
  is under the knife. No cross-card behavior.

`dispositions[]` entries, one per card:

```
{ q, picks, pick_indices } choices picked — arrays (multi-select; a single pick is a 1-element array)
{ q, custom }              free-text answer
{ q, skip:true }           skipped (also the default for untouched active cards)
{ q, escalate:true }       human hit escalate — route this q to a Workshop transform
```

Cards are **multi-select**: `1`-`5` toggle choices on/off, so a card can carry several
picks. `picks[]` holds the chosen labels, `pick_indices[]` the 0-based indices (sorted).
`s`/`c`/`e` are exclusive — they clear any picks.

`escalated[]` — the `q` of every escalate; the caller routes each to a Workshop
transform (fork into framings / adjudicate A vs B / lens), the board does not.

## Invoke

```bash
# 1. write the round payload
cat > /tmp/shape-board.json <<'JSON'
{ "docText": "...", "batch": [ ... ] }
JSON

# 2. serve + block until the human submits; clean JSON result on stdout
node /Users/god/projects/ai-jank/thought-wright/skills/shape-board/serve.mjs /tmp/shape-board.json > /tmp/shape-board.result.json
# (diagnostics go to stderr; stdout is the { dispositions, escalated } object)

# 3. fold the result, run the next round, call again until convergence
```

Run the `node serve.mjs` call in the background so the agent is not locked while
the human works — you are notified when they submit. The server opens the browser
(`open`) and blocks on a single POST /submit fired by <kbd>Enter</kbd>.

Port defaults to `3335` (override with `WK_BOARD_PORT`); it is distinct from the
Workshop web front-end (`3334`).

## Keyboard reference

```
1-5   toggle choice N (multi-select)   s   skip
c     custom (free-text)               e   escalate → Workshop transform
↑ ↓   move between cards                ⏎   submit the round
```

## Health

- **Blank cards / "docText must be a string"** — payload malformed; the server
  prints the reason to stderr and exits 1 before serving.
- **Browser did not open** — visit the URL printed on stderr manually.
- **Nothing returns** — the human has not hit Enter yet; the process blocks by
  design until one submit arrives.
