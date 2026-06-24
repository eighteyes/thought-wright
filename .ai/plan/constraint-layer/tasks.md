<!--
name: tasks.md
description: Execution checklist for the constraint-layer build. Mirrors plan.md phases.
responsibilities:
  - Track phase/task completion as the build proceeds
-->

# Constraint Layer — Tasks

## Phase 1 — audit core (door) · headless · VALIDATED CORE ✓ 2026-06-23
- [x] 1.1 audit VERBS entry
- [x] 1.2 audit structPrompt branch (inputs[0]=doc, inputs[1]=constraints; no inner double-quotes)
- [x] 1.3 audit mockStructure case
- [x] 1.4 verify-audit.mjs (run twice; assert run-2 findings < run-1)
- [x] 1.5 mock-path verify — PASS
- [x] 1.6 real-path verify (ANTHROPIC_API_KEY unset) — PASS (run-1=3, run-2=2; anti-shape finding dropped)
- [x] 1.7 commit

## Phase 2 — promote + persistence + audit (CLI) · headless ✓ 2026-06-23
- [x] 2.1 corpus.promoteConstraint(id, role) — status-as-role (body = wording); drops out of compile
- [x] 2.2 corpus.listConstraints()
- [x] 2.3 corpus.serializeConstraints()
- [x] 2.4 `wk constrain` / `wk constraints` / `wk audit` (note: `wk promote` was taken → `wk constrain`)
- [x] 2.5 verify-promote.mjs — PASS (constraint drops out of compile, stays addressable)
- [x] 2.6 commit — incl. real CLI audit (1 finding, both constraints)

## Phase 3 — web: promote · HUD · audit-lands-nodes · browser ✓ 2026-06-23
- [x] 3.1 promote gesture: `g`=inviolate · `G`=anti-shape (capital convention, like p/P); toggles off
- [x] 3.2 constraintRail HUD beneath docEditor (display-only; no verb fires from it)
- [x] 3.3 audit on doc (`A`) → findings land as bench nodes (reuses results-landing path)
- [x] 3.4 HUMAN_REVIEW + commit — VERIFIED via real-Chrome harness (verify-constraint-web.cjs, PASS, 0 JS errors)
- [~] deferred: per-node glyph on the bench; third-pane HUD navigation (rail is always-on, not focus-cycled)

## Phase 4 — constraint-mode toggle · web + CLI ✓ 2026-06-24
- [x] 4.1 toggle injects constraints into every augment op via the steer channel (NO door change — steer already plumbs to the prompt). Web: `` ` `` key + rail ◉within/○off. CLI: `wk mode on|off` persisted in .wk/.
- [x] 4.2 verify — CLI: directive carries the block (PASS). Web: backtick → rail "within" + directive carries INVIOLATES (real Chrome, PASS). (Real-model A/B left to HUMAN_REVIEW eyeball.)

## Phase 5 — falsify + generate ✓ 2026-06-24 (door + CLI)
- [x] 5.1 falsify (status→falsified, drops from active, scar kept, addressable) + reword (keep role, change wording) — explicit strikes, CLI `wk falsify`/`wk reword`
- [x] 5.2 generate — door schema (operand-less, arity:none) + `wk generate ["seed"]`; constraint-mode injects the walls via steer
- [x] 5.3 verify — falsify/reword (PASS), generate mock + real (PASS: bare + seeded-within-constraints)
- [~] deferred to follow-up: web falsify (web constraints are RAM-only; falsify lives on the persisted CLI side) + web generate (operand-less on Space needs palette work)
