# /data-board — intent-shape

> Externalized 2026-07-04. Warm start (two boards built, catalog written). Code is evidence, not
> authority. Companion: `.ai/explore/data-board-seed-packet.md` (the genre catalog + primitive map).

## 1. Intent-shape

**Parti:** */data-board hands you the model's thinking as a keyboard-navigable board instead of a
wall of console text — you dispose of the options where they live, and your disposition flows back
to the model as clean structured signal.*

Inside it: the model has produced something with structure — options to compare, paths to weigh,
questions to answer, risks to rank — and instead of flattening that into scrollback you'd have to
re-parse, it stands the structure up as a board in your browser. You move by keyboard, you strike
what your territory-knowledge says is dead, you steer attention, you annotate, and you **elevate**
the contested one — send it to the Workshop for model-mediated adjudication. Nothing happens to
your thinking without your hand. When you submit, what comes back to the model isn't a screenshot
or a paragraph — it's the exact structured disposition, so the loop tightens. The interface *is*
the context channel, both directions: it engineers what you attend to, and it engineers what the
model receives next. The board is disposable; the thinking it carried persists in the return.

Sharper still: the boards are context-*correction* surfaces, not merely decision tools. The
load-bearing value is the **delta** — the difference between how the model organized or categorized
something and how you re-dispose it. That difference is context the model could not have generated
alone; it's exactly how a human found a real gap in an external project's spec graph. So a board
should **pre-fill the model's best-guess disposition** and make your job correction, not
blank-filling — and the return should carry what *moved* (the delta), not only the final state.

## 2. Inviolates

*(Generative test applied: "to ruin this while keeping every feature, what would you change?")*

1. **The board offers; the human disposes.** Nothing commits through the board itself — every
   disposition is an explicit keyboard act, and inaction commits nothing. *Kills it:* a board that
   auto-selects, auto-ranks, or submits a default on timeout. (Inherited from thought-wright #1.)
2. **The return is structured data, never a human-readable artifact.** Every board hands the model
   back a machine-foldable disposition object. *Kills it:* a board whose output is a prose summary,
   a screenshot, or "the human said yes" — that severs the input-context half of the channel and
   demotes the board to a viewer.
3. **Keyboard-reachable or it doesn't ship.** Every gesture has a key; the mouse is never
   load-bearing. *Kills it:* a drag-to-rank or click-only affordance with no keyboard path.
   (Inherited from thought-wright anti-shapes.)
4. **Primitives are harvested by recurrence, never designed top-down.** A primitive enters the set
   only after it has recurred across ≥2 real boards built for real needs. *Kills it:* building the
   full LAYOUT×GESTURE framework from the catalog before use earns it — that yields a bloated
   generic form-library, the exact thing this project exists to resist. (Inherited from
   thought-wright's seed law.)
5. **A board is data + a template on a host-agnostic engine.** Nothing app-specific, corpus-specific,
   or project-specific is baked into the chassis. *Kills it:* coupling the engine to one host app's
   state — that forecloses the "meets other users' future needs" reason the skill is general at all.
6. **Async — the human never returns to the console to keep the loop going.** The board runs
   asynchronously; the human iterates with the agent through the board, and the agent iterates back
   (Monitor listens for board submits / the human's next move) — neither side blocks on the console.
   *Kills it:* a synchronous board that forces the human back to the chat window to continue, or an
   agent that goes dark while the human works. This is what makes "outside the console" true rather
   than decorative.
   **Load-bearing invariant (logic-check verified 2026-07-04):** the async agent *offers* — it never
   *commits*. Strip this and #6 collides with #1 (contradiction, clingo-confirmed): "the agent
   iterates back" must mean it prepares/proposes async, never that it commits on the human's behalf.
   Commit stays an explicit human act (#1); async only frees the *offer* side from the console.
7. **A board's disposition can seed a FRESH session.** From the board the human can trigger
   `/compress` with the new context the disposition produced, emitting a clean seed the next session
   reads cold. *Kills it:* a board whose context dies at the session boundary — trapped in scrollback,
   unable to hand a compressed seed forward. The disposition must be able to escape the session, not
   just the console.

## 3. Anti-shapes

*(Each is a pull felt THIS session, not a generic warning.)*

- **The catalog-as-buildlist.** We wrote an 18-genre catalog; the pull is to go build all the
  boards and all the primitives now. The catalog is a map; treating it as a queue violates #4.
- **Keep-the-winner polarity.** path-board was first built with "keep" as the gesture; the real
  gesture was *strike losers*. The temptation is to model disposition as selection when the human's
  actual act is elimination with territory knowledge. (Felt twice today — built wrong, corrected.)
- **The board that becomes an app.** Adding persistence, routing, a corpus, live state until the
  throwaway context-surface is a webapp with a lifecycle. The board should stay disposable; the
  return is what persists.
- **The generic board in the palette.** Shipping one "board" with every layout and every gesture
  enabled. Like the parent's generic `lens`: a board must be a *specific* layout+gesture
  composition for a specific decision-shape, never a do-everything surface.
- **Escalation-endpoint creep.** Building a server `/escalate` route (or any standing
  infrastructure) upfront before manual orchestration proves it's needed. [EARNED COMPLEXITY], gated.

## Pattern library — the store of encountered solution-shapes

/data-board maintains a **growing registry of proven board-patterns** — each a
`(layout + gesture-set + item-schema)` composition that solved a real problem the skill encountered.
Given a new problem, the skill matches it against the stored patterns and instantiates the fitting
board; when nothing fits, a new composition is built and — only if it recurs — earns a slot.

Two patterns are stored (the two boards built 2026-07-04):
- **Q&A** — multiple-choice cards over a doc; multi-select / skip / customize / escalate. For
  eliciting the human's criteria against a source.
- **path** — N candidate routes as side-by-side columns; strike-losers (path + milestone),
  customize, elevate. For comparing whole plans/options the human narrows by elimination.

The library **IS the enforcement of inviolate #4**: a pattern is not designed into the store from the
catalog — it is *deposited* after it has recurred across real boards. The catalog
(`data-board-seed-packet.md`) is the packet of candidates; the library is only what has been planted
and grown. This is also what serves the *other users / future needs* aim: the store accretes over a
lifetime of use (thought-wright inviolate #5, skill ceiling uncapped), so the skill gets better at
recognizing a decision-shape the more decisions it has boarded.

## First frontier — two valid seeds (architect: both)

The chassis, item-schema, and return-contract are **existing** seeds — already in the ground, proven
by shape-board + path-board. They prove "keyboard disposition beats console." Two *new* seeds each
test an unproven half of the thesis; the architect holds both as valid. Flight-trajectory sequences
which to build first — they are not pre-ordered here.

**Seed α — anchor-scroll (context-follow).** Focus an item (card, column, row) and the associated
context pane scrolls to the section it refers to. The `anchor` field already exists on items
(display-only today); this makes it *drive* the source pane. Tests the OUTPUT-context half: does the
board *actively engineer attention*, or just display? Traces to "engineers what you attend to";
survives all inviolates (keyboard focus #3, no auto-commit #1, host-agnostic #5, single primitive #4).

**Seed β — async loop (board ↔ agent without the console).** The board runs async; the agent
listens (Monitor) for submits and iterates back, the human never returns to the chat window. Tests
the deeper claim of inviolate #6 — that the board is a real bidirectional *channel*, not a one-shot
form. Traces to "outside the console… the loop tightens"; the riskiest-to-fake of the two.

Both are load-bearing: α proves the attention/output-context half, β proves the async/channel half.
The rest of the gesture/layout palette stays a **seed packet** — each earned by a later board built
for a real need, never pre-enumerated here.

## Handoff

Next: interrogate this shape (shape-board loop) → logic-check (Phase 2) → stamp to CLAUDE.md →
hand the first seed (anchor-scroll) to explore-latent as the first frontier. Per the standing
constraint: no BUILD until flight-trajectory.
