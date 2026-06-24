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

## Phase 3 — web: promote · HUD · audit-lands-nodes · browser
- [ ] 3.1 g→i/s promote gesture + bench glyph
- [ ] 3.2 constraintRail HUD beneath docEditor (display-only, third pane-stop)
- [ ] 3.3 audit on doc → findings land as nodes
- [ ] 3.4 HUMAN_REVIEW + commit

## Phase 4 — constraint-mode toggle · web + CLI
- [ ] 4.1 toggle injects constraints into every augment op
- [ ] 4.2 A/B verify + commit

## Phase 5 — falsify + generate
- [ ] 5.1 falsify (explicit strike: reword/kill constraint)
- [ ] 5.2 generate (operand-less, on Space, constraint-conditioned)
- [ ] 5.3 verify + commit
