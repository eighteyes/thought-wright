# Compressed Context
date: 2026-06-17
session: thoughtwright

## Original Task
Iterative UX work on the Workshop web prototype (the keyboard-driven thinking instrument). Series of requests over one session: harvest doc→bench, verb-entry rework (no auto-commit, Tab-to-steer, footnote-ref operands), remove fake-merge, verb tags (reuse-aware + collect), collapse/expand outline, fix predicted-verbs-not-in-autoselect, cast operand, P-demote, edit-panel tag editing, add `invert`, fix `:` add-verb, sectioned verb library with 1-9 filter (legend at top), and "result lands as first child."

## Critical orientation
- The server serves `.ai/brainstorm/option-c-operator-buffer.html` (NOT proto/workshop-00.html). All web work is in that file.
- Run: `cd .ai/proto && node server.mjs` on **port 3334**. PID changes; core/server edits REQUIRE restart (`pkill -f "node server.mjs"; sleep 1; node server.mjs &`); HTML is read per-request (no restart).
- Shell nvm breaks bare `node`; use `/opt/homebrew/Cellar/node/25.2.1/bin/node`.
- Browser user-monkey driving: `PLAYWRIGHT_BROWSERS_PATH=$HOME/Library/Caches/ms-playwright <node> ../tmp/<script>.cjs` (playwright-core + chromium 1223 installed). Scripts: `.ai/tmp/user-monkey.cjs`, `user-monkey-2.cjs`. Gap report: `.ai/tests/user-monkey-workshop-web.md`.

## Files Changed
- `.ai/brainstorm/option-c-operator-buffer.html` — the bulk. Harvest (Cmd+Enter in doc → bench node + `[^initialism]` marker, `harvestChunk`/`paragraphRange`/`shorthand`); CodeMirror `extraKeys` (Tab/Esc/Cmd-Enter handled there, not doc-level); AUGMENT verb-entry rewrite; `paletteOrder()`/`predictedShorthands()`/`orderedLibrary()` single nav source; `renderModal` legend-at-top + flat list; `VERB_SECTIONS` taxonomy + `libFilter` (1-9 filter, 0 clear); collapse `,`/`.` (`collapsed` Set, `dfsOrder` skip, `▸N` caret); tag-collect `t`/`T` + `tagFilter` + hoist-trail bar; edit-panel 3rd tags field (`#tag-name`, undoable save); `p`/`P`/`x` dispose (P demote, x reparents children + pushUndo); `insertAsFirstChild` (results land first child).
- `.ai/proto/core/verbs.mjs` — `SIGNAL` directive (max-signal) in `promptFor`; every verb's `short` redefined description→claim; `tagDirective`(knownTags) reuse-aware tags; dedicated `steer` channel param (NOT pushed into inputs); `invert` first-class (VERBS + structPrompt branch); cast prompt gained `>>> THOUGHT >>>` delimiter + "never ask for more" (was refusing on haiku).
- `.ai/proto/core/custom-verbs.mjs` — `addCustomVerb(name,shorthand,action)`; shorthand sanitize lives HERE (`[a-z0-9]` lowercase ≤8) so all front-ends inherit; `action` persisted.
- `.ai/proto/server.mjs` — `/structure[/stream]` pass `knownTags` + `steer`; `/verbs` pass `action`.
- `.ai/proto/custom-verbs.json` — reset to `[]`.

## Current State
All requested features built and live-verified in a real browser (two adversarial-verification workflows + two user-monkey sessions; zero console errors). Two workflows found and fixed real bugs: the first caught 3 majors in the initial palette fix; the second caught a blocker (x had no pushUndo → broke undo) + 2 majors (cast steer polluted inputs[] as a fake [BRANCH]; x orphaned children) + minors — all fixed and re-verified. `cast` now returns valid JSON and respects N (4 unsteered / exactly 2 steered). Verb results land as first child (verified). Server running on 3334 with all changes.

## Open Threads
- GAP 3 (minor, deferred): a `flash` lingers after an unrelated keypress — cosmetic timing, not fixed.
- `.aug-sec-head` CSS is now dead (headers moved to top legend) — harmless, left in place.
- cast's exact N-adherence is a model steer (strong, not hard-guaranteed) — watch point.
- HUMAN_REVIEW.md has 2 entries with 7+6 manual checks not yet run by the user.

## Key Decisions
- **render-order ≡ nav-order invariant**: the AUGMENT panel and the keyboard cursor BOTH derive from `paletteOrder()`/`orderedLibrary()`. Never let renderModal re-derive its list independently — that was the root cause of the autoselect bug (twice). Sections/filter flow through the same source.
- **max-signal principle** (saved to memory `project_max-signal-principle.md`): every output field is the highest-signal form; `short` is a load-bearing claim, never a meta-description.
- Focus STAYS on the source node after firing a verb (intentional — fire multiple verbs while results stream async). Do not add focus-follows-result.
- HUMAN vs AUGMENT, machine-offers/human-disposes, no-fake-merge inviolates respected (the old `p`=concatenate-merge was removed as a fake merge).
- Verb sections taxonomy (opinionated, adjustable): 1 Combine (≥2 marks) · 2 Diverge (fork/cast/inv/ext) · 3 Reduce (dst/dcp/meta) · 4 Critique (opp/pre/steel/gap/asm) · 5 Inquire (clr/grd/tst/trc/stk/fol) · 6 Expand (elb) · 7 Custom.
