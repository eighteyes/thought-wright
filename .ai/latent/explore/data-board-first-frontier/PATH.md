# PATH — /data-board first frontier

> explored 2026-07-04 · brownfield · consumes .ai/intent-shape/data-board-intent-shape.md
> frontier: the two co-equal first seeds — α anchor-scroll (output-context/attention) + β async loop (bidirectional channel)
> STATUS: possibility menu built — paths arguing. No winner picked (flight-trajectory's job). NO BUILD (standing constraint).

## Target

/data-board: a general skill giving an LLM composable primitives to build keyboard-driven data-boards
so a human disposes of LLM output OUTSIDE the console — a bidirectional context channel. Two boards
already exist (Q&A + path) on the generic serve→block→return engine.

## Seeds composed (from .ai/latent/seeds.md)

serve engine (serve.mjs, GENERIC/payload-blind) · board render (board.html, path-board.html) ·
the `anchor` item field (present, display-only) · the `.doc` context pane · harness async primitives
(run_in_background, Monitor) · structure→propose (verbs.mjs, for escalation).

## CONVERGED — settled by ≥3 independent scouts (fly once, don't re-litigate)

- **β = orchestration, NOT a persistent server.** async is the AGENT being async around a SEQUENCE of
  one-shot boards: serve.mjs backgrounded, its submit→`exit 0` is the wake signal (or Monitor watches
  result.json), agent composes the next payload and re-serves. serve.mjs is byte-identical.
  (contrarian + bricoleur + risk-first, independently.) This ANSWERS the load-bearing brownfield
  question: β does NOT require reworking the one-shot lifecycle, and #5 (host-agnostic engine) is safe.
- **offer≠commit holds trivially under orchestration** — each board is an offer; between boards the
  agent only COMPOSES the next offer, never commits; commit stays the human's keyboard Enter. The
  logic-check-verified invariant survives async by construction.
- **α anchor-scroll is a small, near-free wire** — the `anchor` field, `.doc` pane, focus handler, and
  `scrollIntoView` all already exist and fire; α is ~5-8 lines in ONE template promoting anchor from
  display-only to a driver. (greedy + bricoleur + risk-first agree it's cheap and real.)
- **Escalation stays agent-manual — NO /escalate server route** ([EARNED COMPLEXITY], gated; the
  "escalation-endpoint creep" anti-shape). Agent reads escalated[] and calls the verb itself. (all)

## Possibility menu (four arguing paths)

### A — GREEDY · "α first, it's nearly free, then stop" · grade A−
Lead with anchor-scroll on board.html (throwaway copy); 1 milestone proves the output-context thesis,
+1 conditional (highlight-flash) if bare scroll reads incidental. β untouched.
- leans: #3 keyboard (free — rides existing focus) · risks: proof feels DEAD without the highlight (its own #1 sacrifice)
- trades away: the whole channel/async half; captures no dwell-signal
- fork-from: shared "prove α cheap" root; stops before β
- GIFT: sacrifice #6 — *which sections the human dwells on is itself output-context data (inviolate #2 territory), captured by nothing.* A new frontier under the cheap proof.

### B — CONTRARIAN · "one seed, not two — β-via-orchestration; α is polish, defer it" · grade B+
Build NO server and NO α. β as orchestration (M0 driver → M1 Monitor loop → M2 adversarial offer≠commit
proof → M3 escalation via core, no route). Demotes α: the doc pane is a static blob, anchor is
display-only — α is a rendering enhancement gated on a doc long enough that scrolling is a felt burden
(harvested by recurrence #4), NOT a first seed. Claims β-orchestration is what EARNS the Pattern Library.
- leans: #6 satisfied by orchestration not infrastructure; #4 (defers α + Library) · risks: F1 below
- trades away: α entirely (bets it's polish solving a non-bottleneck)
- fork-from: diverges at the ROOT — denies α is a seed; denies the two-seed framing
- KILL CONDITION: if a real board's doc-pane IS long enough that anchor-scroll feels load-bearing, α is vindicated as a seed

### C — BRICOLEUR · "the engine is already the whole machine — build BOTH, ~8 lines total" · grade A
β = zero-code orchestration (M1) + α = ~5-8 lines in board.html (M2) + compose them (M3) + deposit to
Pattern Library ONLY after α recurs on a 2nd board (M4, recurrence-gated). Net-new across the whole
path: one small block. Honors the architect's "both seeds valid."
- leans: #5 (never edits serve.mjs) · risks: #1 — an agent that "helpfully" acts on a disposition instead of re-boarding it (the offer→commit slip)
- trades away: almost nothing — refuses the persistent server, defers the Library deposit
- fork-from: shares β-orchestration with contrarian/risk-first; SPLITS from contrarian by KEEPING α

### D — RISK-FIRST · "β first by risk-order, prove the scary seam cold, then α" · grade A
Front-load the risk: M0 (single async round, unchanged binary + Monitor) → M1 (round-2 spawns from
round-1 — THE SCARY SEAM: multi-round tab continuity) → M2 (offer≠commit guard, tab-close = no commit)
→ M3 (#7 /compress a disposition to a fresh seed) → M4 α (free-standing, off the trunk) → M5 compose.
Names the persistent-server as an explicit CONTINGENCY fork, refused as lead.
- leans: #5 + "one-shot is already async" · risks: M1 multi-round continuity exposes a handoff seam the one-shot can't paper over → forces the server fork that threatens #5
- trades away: nothing upfront; pays for the server ONLY if M1 fails
- fork-from: shares β-orchestration; orders β BEFORE α by risk (vs greedy's α-first, bricoleur's parallel)

## Frontier queue (the LIVE forks — this is the payload)

- [ ] **F1 [sharpest] — is α a seed, or polish?** greedy/bricoleur/risk-first: a real, cheap seed, build it.
  contrarian: polish, defer to recurrence (#4) — a doc-pane enhancement, not a thesis-proving primitive.
  Resolvable by a poke: does anchor-scroll on a REAL board feel load-bearing or incidental? (greedy's F2 look-gate = this.)
- [ ] **F2 — the tab-handoff seam (all converged this is THE risk).** new-tab-per-board (cheapest, but may
  bruise #6's *feel* even while honoring its letter) vs same-tab via port-reuse/refresh-in-place
  (contrarian's cheap mitigation) vs persistent SSE server (risk-first's contingency; threatens #5, the
  board-becomes-an-app anti-shape). Validate the FEEL at the first β poke before choosing.
- [ ] **F3 — sequence.** α-first (greedy: cheapest win) vs β-first (risk-first: risk-order) vs both/parallel
  (bricoleur) vs β-only (contrarian). α is dependency-free off the trunk (risk-first, bricoleur agree), so
  parallel is viable if sequencing is the only tension.
- [ ] **F4 — what earns the Pattern Library.** contrarian's insight: β-orchestration CREATES the board-sequences
  that make manual pattern-selection the friction → that friction earns the Library (not a top-down recognizer, #4).

## seen-paths (memory)

- A greedy: α-first cheap proof, stop
- B contrarian: β-only via orchestration; α is polish, deferred; one seed not two
- C bricoleur: both seeds, ~8 lines total, β zero-code + α small wire, Library recurrence-gated
- D risk-first: β-first by risk-order, prove multi-round seam cold, α off the trunk

## log

- 2026-07-04 · walked seeds (inventory fresh from same-day re-walk) · fanned 4 (greedy/contrarian/bricoleur/risk-first)
  · menu built · CONVERGENCE: 3/4 independently answered the load-bearing question — β = orchestration, no server,
  engine untouched; even risk-first refuses the server as lead. The persistent-server is dead as a lead, alive only as
  F2's contingency. · dry re-fan NOT fired (independent 3-way convergence on the async mechanism is a stronger
  map-is-drawn signal than a dry round). · NO BUILD (standing constraint) — menu handed toward flight-trajectory.
