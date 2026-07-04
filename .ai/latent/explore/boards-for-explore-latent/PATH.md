# PATH — boards for explore-latent

> explored 2026-07-04 · brownfield · frontier: give explore-latent a decision surface where a human works N model-proposed candidate paths (narrow / adjudicate contested forks), outside the chat loop
> STATUS: possibility menu built — paths are arguing. No winner picked (that is flight-trajectory's job).

## Target

explore-latent's candidate paths become human-workable material on a keyboard-driven, in-graph surface — narrow the many, adjudicate the contested one — with the result flowing back into the loop, never committing through inaction.

## Seeds (composed from)

- serve.mjs (GENERIC serve→block→return engine — reuse free) · board.html (Q&A render, caller-specific)
- Workshop canvas: printOutline() (html:2265 — mints root + N ephemeral siblings, no model call), execVerb/fork/adjudicate, ↑↓/m/p/x disposition
- corpus.mjs writeProposal/strike (machine-offers→human-disposes persistence)
- explore-latent's own emitted artifacts: PATH.md possibility menu + per-scout path.md files
- Full inventory: .ai/latent/seeds.md (re-walk 2026-07-04 section)

## Possibility menu (four arguing paths)

### A — CONVENTIONAL · "optional disposition surface at the menu step" · grade B
New path-board.html (columns) reusing serve.mjs unchanged; gated on ≥3 items with AskUserQuestion as the honest fallback below that; escalate a contested fork via the EXISTING `POST /structure {verb:adjudicate}` (agent-manual, no new endpoint) → lands as a corpus proposal.
- leans on: #1 (machine offers, human disposes) · risks: #3 (a separate-tab board divorced from the graph)
- trades away: nothing structural; defers graft-steps and a /escalate endpoint until evidence earns them
- fork-from: shares the "prove columns beat chat" root, then commits to a NEW board

### B — GREEDY · "throwaway proof of the one hypothesis" · grade A
One throwaway path-board.html + hand-pasted payload on serve.mjs; render 3 real paths as columns, keyboard pick-one → stdout. No integration, no escalation, no persistence. Prove side-by-side beats scrollback, then stop.
- leans on: #5 (skill ceiling — a proof harness is legitimate) · risks: #3 + #4 (result to stdout, NOT the graph; no persist)
- trades away: escalation, persistence, integration, rank/multi-select — honestly flags persistence as the sacrifice that could POISON the proof (narrowing may only feel good because it's consequence-free)
- fork-from: the shared root; the shortest possible leg

### C — CONTRARIAN · "the board is a category error" · grade B
Build NO board. explore-latent Step 3 is non-destructive by design ("do not narrow, do not pick a winner"); Law 1 says resolution is flight-trajectory's job. The N-way menu is already a file; the only decision needing space is the contested 2-way fork → land THAT on the canvas via a thin loader (possibly zero new code if agent-manual relay suffices).
- leans on: #3 (operations live in the graph — adjudication belongs on the canvas, not a side board) · risks: #3 read the other way (maybe the N-menu ALSO wants to be in-graph, pulling toward "load all N on canvas")
- trades away: the side-by-side narrow-N UX — bets it solves a non-bottleneck
- fork-from: diverges at the ROOT — denies the premise that a narrowing surface belongs in explore-latent at all
- KILL CONDITION (honest): if humans DO struggle with the N-menu and want it spatial, this path collapses and A/B/D are vindicated

### D — BRICOLEUR · "the canvas is already the board" · grade A
Land explore-latent's N paths as one sibling node-group on the EXISTING Workshop canvas (reuse printOutline, html:2265). Narrow natively (↑↓/m/p/x); escalate via the native `adjudicate` verb over marked siblings — which DISSOLVES the escalation gap by construction (the paths are already on the canvas). Net-new = a ~30-line markdown→nodes parser + one load route/keybinding.
- leans on: #1 (ingested nodes land ephemeral; only `p` commits — nothing auto-commits) · risks: #3 (the load gesture must feel like a graph op, not a paste-box — bind to a HUMAN-mode key, WATCH POINT)
- trades away: almost nothing new — a fresh path-board would have FAILED the brief since the canvas already narrows node-groups
- fork-from: shares C's "reuse existing surfaces" instinct; splits from C by spatializing ALL N paths, not just the contested fork

## Shared trails (settled — fly once)

- serve.mjs is GENERIC — reuse free. (all four)
- Any escalation result MUST land as a graph proposal node, never a chat string (inviolate #3). (all four)
- The cheapest first proof is "does side-by-side actually beat scrollback" — a component-floor poke. (A-M0, B-M1)
- A board is only justified at ≥3 parallel items; below that AskUserQuestion is correct, a board is ceremony. (A, made explicit)

## Frontier queue (the live forks — this is the payload)

- [ ] **F1 [load-bearing, upstream of all]** — Where does narrowing belong? IN explore-latent (insert a disposition surface at Step 3: A/B/D) vs DOWNSTREAM in flight-trajectory / gate-0 (Law 1 says resolution is downstream; explore-latent stays a pure file-emitter: C). *3 of 4 scouts independently surfaced this tension from the skill's own text.* Resolving F1 reshapes or collapses everything below.
- [ ] **F2 — board substrate** — new path-board.html (columns via serve.mjs: A/B) vs canvas-as-board (printOutline reuse: D) vs no-board / file-is-the-menu (C).
- [ ] **F3 — scope of spatialization** — all N paths as a group (A/B/D) vs only the contested 2-way fork (C).
- [ ] **F4 — escalation mechanism** — agent-manual via existing POST /structure (A) / native adjudicate on canvas (D) / thin loader (C). All agree: NO new /escalate endpoint upfront ([EARNED COMPLEXITY], gated on evidence).

## seen-paths (memory)

- A conventional (new board, ≥3-gated, AskUserQuestion fallback, manual escalate)
- B greedy (throwaway columns proof, stdout, stop)
- C contrarian (no board; narrowing is downstream; only the fork → canvas)
- D bricoleur (canvas-as-board via printOutline; escalation dissolves)

## log

- 2026-07-04 · walked seed inventory (serve.mjs GENERIC; escalation seam is the ○ gap) · fanned 4 scouts (conventional/contrarian/greedy/bricoleur) · menu built · CONVERGENCE SIGNAL: 3/4 independently surfaced F1 (narrowing-belongs-downstream) from the skill's own Step 3 + Law 1 · dry re-fan NOT fired (independent convergence on F1 is a stronger map-is-drawn signal than a dry round would add) · dag.json deferred: F1 unresolved would moot it (Law 3 — don't build the dag eagerly)
- 2026-07-04 · POKE (greedy M1, throwaway columns board on serve.mjs, dogfood): served the 4 real scout paths as side-by-side columns. Reuse cost: serve.mjs needed ONE generalization (env-selectable WK_BOARD_TEMPLATE) to actually be the "generic engine" the inventory claimed — a finding: the engine was 95% generic, not 100%. VERDICT (architect): "Yes, it beats reading them in scrollback." → CORE HYPOTHESIS VALIDATED (side-by-side N-path comparison beats scrollback). Contrarian's kill-condition (spatial-N solves a non-bottleneck) is FALSIFIED; A/B/D vindicated on that point. Contrarian's OTHER claim (narrowing belongs downstream, F1) is untouched by this poke — still open.
- 2026-07-04 · POKE finding (emergent, greedy's "narrow gesture" fork resolved empirically): on first contact the architect wanted MILESTONE-LEVEL striking, not whole-path keep — i.e. graft steps across paths (keep A-M2 + D-M1). Whole-path pick-one was too coarse. Board upgraded to per-milestone strike (space) with (col,ms) focus. This resolves greedy's fork-point "narrow gesture: pick-one vs rank vs eliminate vs graft" → GRAFT/eliminate at milestone granularity is the real gesture.
- 2026-07-04 · POKE finding (SEMANTIC — load-bearing for the whole board frame): the disposition polarity is ELIMINATION, not selection. Architect: "we're not picking a winner, but we are striking losers." The board STRIKES LOSERS (invalidate dead paths/steps with territory knowledge) + STEERS ATTENTION (a `customize` verb for free-text notes); what survives un-struck carries forward. Picking the winner stays flight-trajectory's job (Law 1). Gesture grammar landed: space=strike step, x=strike path, c=customize, e=escalate. Return: {dispositions[{struck, struck_milestones, custom, escalate}], invalidated[], escalated[]}. NOTE: this polarity likely applies to the shape-board frame generally — disposition-as-elimination fits the "machine offers, human disposes" inviolate better than disposition-as-selection.
