# Tasks — harvest-to-bench

- [x] Add `.cm-harvest-line` CSS (left border) under the document block
- [x] Add `slug()` helper (first-sentence → id-safe slug + short hash)
- [x] Add `harvestChunk()` — resolve target (selection | paragraph), split label/body, mint committed root node, append inline marker + footnote def, flash, renderBench
- [x] Add Cmd+Enter branch in the CM-focus intercept block
- [x] Add cursorActivity handler on docEditor to mark active paragraph with `.cm-harvest-line`
- [x] Escape `node.label` in renderBench (freeform-prose safety)
- [x] Update DOC help panel (add Cmd+Enter = harvest to bench)
- [x] Syntax check passes; server serves new tokens (HTTP 200)
- [ ] Manual verify in browser (needs human — see HUMAN_REVIEW.md)
