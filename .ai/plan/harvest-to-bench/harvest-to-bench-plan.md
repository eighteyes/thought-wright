# Harvest-to-Bench — accepted plan

Bring a prose chunk from the Document pane back to the Bench as a committed node, with a footnote linking doc → bench.

## Trigger
`Cmd+Enter` while the Document (CodeMirror) has focus. Slots into the existing CM-focus intercept block (alongside Esc/Tab) so it does not conflict with prose typing.

## Target resolution
- If a non-empty text selection exists → chunk = selection.
- Else → chunk = paragraph at cursor (run of non-blank lines bounded by blank lines or doc edges).

## Visual preview (left-column line)
On cursor-activity in the doc, mark the active paragraph's lines with a left-border class so a vertical line runs down the left edge of the Document column spanning the paragraph-at-cursor. A real selection rides its own native highlight; the line is the paragraph-case affordance only.

## On harvest
1. Split chunk: `label` = first sentence; `body` = remainder (empty if one-liner).
2. Mint committed root node: `{ id: slug(label)+'-'+hash, label, body, kind:'note', status:'committed', parent:null, inDoc:false }`; push to `NODES`.
3. Copy, not move — doc text untouched.
4. Append an inline footnote marker at the end of the chunk, matching the doc's existing seed style: a short initialism via `shorthand(label)` (e.g. `[^odt]`). No definition block.
5. Flash confirmation; `renderBench()`. Focus stays in the doc.

## Provenance
Bench node keeps a full slug id internally; the doc marker is the seed-style abbreviation only (no stored doc↔bench link — matches the seed footnotes, which carry none).

## Touch surface
Single file: `.ai/brainstorm/option-c-operator-buffer.html`. No core/server changes.
- CSS: `.cm-harvest-line` left-border class under the `/* ── document ── */` block.
- JS: cursor-activity handler on `docEditor` to set/clear the active-paragraph class; `Cmd+Enter` branch in the CM-focus intercept; `harvestChunk()` + `slug()` helpers; escape `node.label` in `renderBench`.

## Out of scope
Move/cut semantics; gutter line spanning multi-paragraph selections; reverse sync (editing the node updating the doc).
