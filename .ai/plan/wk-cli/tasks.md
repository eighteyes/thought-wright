<!--
name: tasks.md
description: Checklist for the wk CLI build.
responsibilities:
  - Track build steps and remaining rungs
-->

# Tasks — wk CLI

**Done**
- [x] core/verbs.mjs — one door (structure/sonnet + predict/haiku) + shared mnemonic table
- [x] core/corpus.mjs — file-per-node, auto-mint, unified siblings, writeProposal/strike/discard, marks, .wk sidecar
- [x] bin/wk.mjs — verbs (adj/dst/fork + named tail), nav, dispose, add, mark/@, moves; stdout digest discipline
- [x] server.mjs refactored onto the shared core (web + cli one door)
- [x] verified live: adjudicate (n-ary), fork (results[], two-parent DAG), accept/inbox/show, predict (moves), persistence
- [x] plan/context/tasks docs + HUMAN_REVIEW.md

**Next**
- [ ] operator-grammar TUI over the same core (the north-star)
- [ ] predict(node) → sweep precompute into .wk/ (async-jobs, metadata-only)
- [ ] harvest the verb tail by use; bind tui keys as earned
- [ ] wk show --group side-by-side sibling view
- [ ] port the web prototype off its bugs onto the core mnemonic table (gap report fixes)
