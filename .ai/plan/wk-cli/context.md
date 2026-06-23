<!--
name: context.md
description: Key files and decisions for the wk CLI build.
responsibilities:
  - Point to the files that hold the build and the decisions behind it
  - Carry the source-of-truth links (intent-shape, gap report, approaches synthesis)
-->

# Context — wk CLI

**Files built/changed (.ai/proto).**
	core/verbs.mjs	the one door — VERBS + mnemonic table, structure() sonnet, predict() haiku
	core/corpus.mjs	file layer — file-per-node, auto-mint, relations, writeProposal/strike/discard, marks, .wk sidecar
	bin/wk.mjs	the stdout CLI front-end over the core
	server.mjs	web front-end, refactored to import structure + VERBS from the core
	workshop-00.html	unchanged (the existing web front-end; has known bugs — see gap report)

**Run.**
	cd .ai/proto
	export WK_CORPUS=/abs/path/to/corpus      # defaults to ./corpus
	node bin/wk.mjs help

**Decisions (and why).**
- stdout-first because wk IS the shared core — no rendering, re-proves merge headlessly, files satisfy persistence for free. TUI is additive over the same core.
- Two model tiers: sonnet for transforms (large), haiku for the prediction bridge (fast/cheap) — matches the intent-shape's named small-model/large-model split and the project's haiku-by-default default.
- proven+harvest verb set per the seeds harvest rule (only adjudicate+distill build-validated; don't ship an un-earned keymap).

**Sources of truth.**
- .ai/intent-shape/workshop-intent-shape.md — 5 inviolates + 8 anti-shapes (kill conditions)
- .ai/intent-shape/workshop-seeds.md — primitives (the one verb + schemas as data)
- .ai/tests/user-monkey-workshop.md — web prototype gaps that motivated the CLI direction
- .ai/explore/workshop-cli-approaches.md — the 5-approach synthesis; wk scored 5, recommended primary
