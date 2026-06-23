# Writing-synthesis frontier — cut & findings

*explore-latent cycle, 2026-06-22. Frontier: "Is the Workshop useful for actual writing and synthesis work — does it produce shareable written prose, not just better thinking?"*
*Fan: 4 scouts — risk-first (a), contrarian (b), saboteur (c), bricoleur (d). Brownfield.*

## Headline

**Yes — and much closer than the shape doc implies.** The prose seam is already half-built (`corpus.mjs`: `kind:"document"`, `insertRef`, `harvest`; stab-C's two-pane cockpit). The corpus is already ordered markdown with parent/child/sibling edges, so a document is a depth-first concatenation of existing files. Synthesis→prose is largely a **render**, not a build.

## Divergence — PASS

	Scout	Core bet	Riskiest assumption	Key fork
	a risk-first	add ONE verb `draft` (structure→prose proposal); seam is half-built	`draft` beats concat AND stays a pure offer (#1)	where draft lands: bench-proposal vs into-document
	b contrarian	prose is a LATE PROJECTION of a resolved graph region; DELETE the document surface	writing == synthesis, prose is byproduct (vs irreducible craft)	is model-rendered prose shareable, or does writing need a human-authored surface
	c saboteur	revive stab-C cockpit; guarded `weave`; "zero markers = no AI sentence survived"	inviolate #3 literally bans the prose surface (F3)	port cockpit into live frontend vs parallel app
	d bricoleur	Compile = tree-walk DFS of existing markdown (Scrivener's proven Compile); prose = read, not generation	outline order == manuscript order	`stitch` transitions-only vs model rewrite

Genuinely divergent core bets (add-a-verb / delete-the-surface / revive-cockpit / pure-render). Cut is non-arbitrary.

## The crux (blade 1 — inviolates, appealable kill)

**Inviolate #3 (operation has the same shape as the substrate — never drop to a linear scroll to act) is the suspect.** Three scouts strain or die on it. Per the skill's H2 rule, run its reality test before arming any path. Two readings:

- **Strict:** any prose-authoring surface is a linear scroll → forbidden. Then only Bricoleur/Contrarian survive: prose is a pure projection/render of the graph; no surface to type prose into.
- **Reframed (stab-C):** "the document is a graph node, so the verb still lives in the graph; only the human's typing is linear." Then a guarded prose surface is legal.

This is a warm-mode intent-shape adjudication. It gates the whole downstream path.

## The cut (merged working path)

1. **Adjudicate #3** (architect, warm-mode) — does prose-as-projection honor #3, or is a prose surface legal under the stab-C reframe? Cheap; decides which scout family wins.
2. **Then poke (all four converge here):** add ONE prose schema — `draft`/`render-prose`/`weave`/`stitch` — that turns a resolved/marked region into a prose **proposal**, run it against the already-populated stab corpus, and judge: (a) beats concatenation? (b) stays a pure offer (#1)? (c) reads as shareable? (d) the words are the practitioner's, not the model's?
3. Bias from Contrarian+Bricoleur: prefer **prose as render/projection with the model only smoothing seams** (transitions-only), NOT a generative "write my deliverable" verb — keeps it inside #1, #3, #5 and the don't-go-wide anti-shape.

## Open

- The #3 adjudication (the gate).
- Riskiest assumption to poke next: model-mediated prose beats concat + stays an offer (the writing twin of merge's falsifiable bet).
- Contrarian's deeper doubt: is sentence-authorship an irreducible craft no `structure→propose` chain can hold? (If yes, the document-surface path wins.)

---

## Verdict — prose poke executed (2026-06-22)

Built the cheapest cut: `compile` (pure projection, no model) + `stitch` (transitions-only, offers). Run against stab-A.

**What shipped**
- `core/corpus.mjs::compileSubtree(rootId,{all})` — DFS over `kids()`/`siblingOrder`; depth → heading level; internal node = section heading (first line), leaf = fragment verbatim. Returns `{markdown, fragments}`. No model, no new file.
- `core/verbs.mjs` — one `stitch` row + transitions-only schema (N fragments → exactly N-1 transition sentences; never rewrites a fragment) + mock.
- `bin/wk.mjs` — `wk compile <id> [--all]` (markdown to stdout) and `stitch` wired into the existing results-lander (each transition lands as a separate bench offer).

**Acceptance — both horns tested**
- **Purity PROVEN (the inviolate-#3 reality test).** Forward: compiled doc contains zero transition (model) bytes — grep of both transition fingerprints returns 0. Converse: all 3 prose lines are verbatim substrings of committed node bodies. No AI sentence survives uninvited; every model byte sits on the bench as an undisposed offer (◇) the human must `promote`.
- **Shareability — qualified yes.** Pure projection alone yields a clean, honest *comparison memo* (question heading → three parallel framings) but the seams are HARD: blocks read as a list, not flowing prose. The live `stitch` transitions are substantive connective tissue ("Bottom-up viral spread does the land-grab that infrastructure capture requires…"), not filler — promoting them closes the gap to ship-quality prose.

**Resolution of the #3 gate.** Inviolate #3 HOLDS. The writing path is **compile (pure projection) + stitch (offered seam-smoothing the human disposes of)** — no free authoring surface needed. "Prose" = projection + struck transitions. The Bricoleur/Contrarian family wins; the document-surface path (Saboteur/Risk-first) is NOT earned.

**Honest limits / findings**
- Pure projection is a shareable *skeleton*, not shippable prose on its own — model seam-smoothing is load-bearing, not optional polish.
- Leaf bodies carrying their own markdown headings (e.g. the memo's `# …`) render at their own level, not depth-normalized — purity forbids rewriting, so this is light-edit territory.
- Doc is only as shareable as the corpus is complete; thin stub nodes render thin (faithful, not a defect).
- Contrarian's deeper doubt stands UNRESOLVED: stitch smooths seams but does not *compose argument* — sentence-authorship of the fragments themselves remains the human's irreducible craft. The instrument writes the *joins*, not the *claims*.

## CORRECTION (2026-06-22, post-verdict)

The whole #3 crux was a **mis-read of the inviolate's wording, not a real violation.** Architect clarified: inviolate #3 was always meant to prevent a **chat interface** (the machine's conversational seam), NOT a human prose-authoring surface. The live DOCUMENT pane (editable markdown buffer, no model in it) is pure HUMAN register (#1) — legal. The contrarian scout, the strict reading, and this verdict all reasoned from the literal text ("never drop to a linear scroll to act") and missed the intent.

- **The DOCUMENT pane stays.** It was never a violation.
- `compile` + `stitch` remain useful (projection + offered seam-smoothing) but were NOT required to "save" #3 — they solved a non-problem framed by the mis-wording.
- Inviolate #3 reworded in the shape doc to name the chat-interface intent + carve out the human output buffer.
- **Skill lesson for explore-latent:** when reality-testing an inviolate, probe its **intent**, not literal compliance. A real inviolate can be mis-worded; literal checking both false-positives (kills legal paths) and misses the true target. A scout's confident, well-argued critique can be wrong at the root if it trusts the letter over the purpose.
