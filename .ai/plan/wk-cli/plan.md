<!--
name: plan.md
description: Accepted plan for wk — the Workshop's stdout CLI front-end over a shared model+corpus core.
responsibilities:
  - Record the accepted design (the 4 locked decisions + staged predictions) and what shipped
  - Map the build to the inviolates it serves
  - Name the next rungs (TUI, predict(node), harvest tail)
-->

# Plan — wk (Workshop stdout CLI on a shared core)

Status: built · iteration 1 · 2026-06-05 · no git (repo not initialized)

**Decision.** End state is BOTH a full-screen TUI AND composable commands over ONE core (`core/verbs.mjs`); the web app is a third front-end. Start on stdout (`wk`) — it IS the shared core, so it is the cheapest path that also produces the substrate every later front-end reuses, with zero layout tax. TUI north-star is the operator-grammar buffer (panel score 4), not the spatial plane in a terminal (score 3, cathedral-first risk) — deferred, core stays archetype-agnostic.

**Locked choices.**
- Siblings: unified — forked and authored siblings are one group under a shared parent, navigated one way (`siblingOrder` in frontmatter).
- Persistence: one file per node — `<slug>.md` with frontmatter edges; greppable, per-node git diffs, owned (inviolate #4).
- Verb set: proven + harvest — adjudicate, distill, fork ship as first-class; the tail (lens, premortem, steelman, decompose, meta4, drill-down) is reachable by name and suggestable, bound to keys only when earned by use.
- Tidy-gate: auto-mint — a bare frontmatter-less `.md` is a valid orphan node; a verb never refuses to run (inviolate #2).
- Predictions: both, staged — `suggest[]` ships now (offers after each verb, free from the transform); `predict(node)` is built and wired as `wk moves` on the fast model (haiku), the on-any-node fingertip bridge. Offers only; the strike is the human's (inviolate #1).

**Architecture (shared core, three front-ends).**
- `core/verbs.mjs` — the one door. `VERBS` (with the shared mnemonic table), `structure(verb, inputs, note)` on sonnet (transforms → {result, results, suggest}), `predict(text)` on haiku (the prediction bridge). No HTTP/DOM/fs.
- `core/corpus.mjs` — the file layer. File-per-node markdown+frontmatter; auto-mint; relations (kids/parentsOf/siblings/near); `writeProposal` (always a new proposal file, never mutates), `strike` (the only path to committed), `discard` (trash, never rm); marks; `.wk/` machine-only sidecar.
- `bin/wk.mjs` — the CLI front-end. argv → core; stdout discipline (verb prints id + one-line digest + offers, not the reasoning; content is a separate `wk show`).
- `server.mjs` — the web front-end, now importing `structure` + `VERBS` from the core (convergence done; web + cli share one door).

**Shipped + validated (live model).** adjudicate (n-ary crux over the marked set), fork (3 framings as proposal siblings, two-parent DAG), distill; nav (ls/show/kids/parents/sibs/near); dispose (accept/rm/inbox); author (add); compose (mark/@); predictions (suggest[] + `wk moves`). Corpus persists as 7 owned `.md` files.

**Inviolate map.** #1 every verb writes `status:proposal`; only `accept` strikes; predictions offer-only. #2 auto-mint, no schema gate. #3 the verb lands a file INTO the graph (addressable node with parent edges), stdout carries the address not the reasoning. #4 plain markdown the user owns, no session to evaporate. #5 verbs are stable names (no contextual-number cap); fluency runs along composition (marks, @, pipes) — no reading-speed ceiling.

**Next rungs.** (1) Operator-grammar TUI over the same core. (2) Promote `predict(node)` from on-demand to a sweep that precomputes offers into `.wk/` (the async-jobs shape, metadata-only). (3) Harvest the verb tail by use; bind tui keys as earned. (4) `wk show --group` side-by-side sibling view (the held-open field in a serial medium). (5) Migrate the web prototype's keybind/edit bugs (see gap report) onto the core's mnemonic table.
