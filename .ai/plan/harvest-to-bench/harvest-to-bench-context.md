# Context — harvest-to-bench

## Files
- `.ai/brainstorm/option-c-operator-buffer.html` — the served page (server.mjs serves THIS, not workshop-00.html). All work lives here.
- Served on http://localhost:3334 by `.ai/proto/server.mjs` (PID was 53499).

## Key code locations (option-c-operator-buffer.html)
- `~162` — empty `/* ── document ── */` CSS block (add `.cm-harvest-line` here).
- `~609` — NODES seed array; committed node shape `{ id, label, kind, status:'committed', parent, body, inDoc }`. Roots have `parent:null`.
- `~718` — dfsOrder treats `!n.parent` as root, so a committed `parent:null` node renders as a new root tree.
- `~784` renderBench — line ~805 renders `node.label` UNESCAPED (fix: wrap in escHtml for freeform prose safety).
- `~1100` renderDetail — already uses `escHtml`/`mdLite`.
- `~1360` keydown — CM-focus intercept block: `if (docEditor && activeElement in .CodeMirror) { handle Esc/Tab; return }`. Add Cmd+Enter harvest branch here.
- `~1557` existing `i` = insert bench node INTO doc (the forward direction; harvest is the reverse).
- `~1730` CodeMirror init (`docEditor = CodeMirror(...)`). Attach cursorActivity handler after init.

## Decisions (all user-pinned)
- Chunk = selection if present, else paragraph-at-cursor.
- Left-column line marks paragraph-at-cursor only; selection uses native highlight.
- Lands as COMMITTED ROOT node.
- COPY (leave doc text) + footnote.
- Footnote = inline marker `[^id]` + bottom definition block.
- label = first sentence, body = remainder.
- Trigger = Cmd+Enter (recommended, accepted implicitly via "build").

## Helpers available
`escHtml`, `mdLite`, `flash(msg, ctx='doc')`, `renderBench()`, `refocus(id)`.
