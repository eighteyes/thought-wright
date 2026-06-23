<!--
name: workshop-interface-design.md
description: The gelled interface model for The Workshop — a structured-thinking instrument upstream of writing. Three distinct kinds (workspace/node/document) under a uniform action grammar, hoist, projection, the $EDITOR marker protocol. Synthesized + refined from the 2026-06-06 riff.
responsibilities:
  - Fix the telos and the corrected principle (AI informs; the human writes — never a ghostwriter)
  - Define the three kinds (the landmarks) and the rule: actions uniform, kinds distinct
  - Define node creation (note makes a child; in a workspace that child is a seed/root), hoist, and projection (document = big note = a linear path through nodes)
  - Pin the $EDITOR boundary, the footnote marker protocol, and the two-way-structure / one-way-prose rule
  - Record what was explicitly killed (the graveyard) so it is not re-litigated
-->

# The Workshop — Interface Design

> *Status: explore — gelled + refined model from the 2026-06-06 riff. Decided vs Open marked throughout. Not all built (see Build status).*

**Telos.** The Workshop is a structured-thinking instrument that sits *upstream of writing*. Good writing *is* structured thinking; structured thinking is the faculty the hyperdriven/ADHD world most erodes. The tool holds the structure your attention cannot — externalizes the diverge/converge a fractured mind can't sustain in working memory — so you can then write. It is not a writing app and not a prose generator; it perfects *thinking → outline*, and the writing is downstream.

**Core principle (load-bearing).** **AI informs; the human writes.** The model is a thinking instrument, never a ghostwriter. Its outputs — cruxes, framings, angles, reconciliations — are material the human *metabolizes*; **none of its words survive into the finished artifact.** The thesis was always "adjudication yields reasoning you couldn't reach by reading both" — informing your thinking, not authoring your prose. This is what keeps it from going wide: it can't become a prose-vendor if it never writes prose you keep.

**Relation to scribe-parrot.** *Re-converges* with scribe-parrot's sacred line — AI never touches the manuscript. The difference is upstream value: scribe-parrot's panels are light (questions, tangents); the Workshop brings a full exploration engine (the verb grammar + cross-space synthesis) feeding a far richer outline. For the writing itself it **shells out to $EDITOR** — it never reinvents vim.

## Three kinds (the landmarks)

The design rule: **actions are uniform; kinds are distinct.** Every gesture works on every node at any depth (one action grammar — fluency). But the *kinds* are distinct, because distinct kinds are how you know where you are — landmarks. (We rejected "everything is a fractal": uniform sameness erases the landmarks and kills navigability. See Graveyard.)

	kind	what it is	role
	workspace	a top-level **clean slate** you start fresh	a bounded topical surface; switch with `Ctrl-1..9`; holds a graph of nodes (its bench)
	node	the unit of thought	the atom of the graph; uniform action surface; `note` makes children
	document	a **big note** that projects a linear path through nodes	the deliverable you write; lives in a workspace, projects references from across spaces

## Making things — note, hoist

**`note` makes a child wherever you're focused** (one gesture, position gives meaning):
- focused on a **workspace** → the child is a **seed / root node** (and you can make another root — multiple roots per workspace).
- focused on a **node** → the child is a **subnode**.

So the base node is made by `note` in a workspace. Cold-start has no ceremony: new workspace (clean slate) → `note` (seed) → `note` (subnode) → … you start by creating, never by "setting up" (inviolate #2). Workspaces themselves are made by a distinct **new-workspace** act (a fresh clean slate) — *not* by `note`; a workspace is its own kind, not a node you fell into.

**`hoist`** focuses into a node's subtree — that node's children become your working view, the rest recedes; UP/Esc pops back out. It is a **view op**, bounded — not a new kind and not infinite nesting. (Zooming your attention ≠ stacking containers forever.)

## The ephemeral layer — queue, bench, promote

Every node has an **incoming queue**: items arriving from the model (verb outputs) and from the document (`[>N]` sends). A queued item is an **ephemeral node** — `status: ephemeral` — not a special kind, so the **full verb grammar applies**: `mark` / `cast` / `fork` / `merge` queued items *before* you resolve them (e.g. adjudicate two queued items into a new ephemeral node, then promote that).

Two dispositions resolve ephemerality:
- **promote** → it becomes a committed **subnode** (persisted into the graph).
- **discard** → it **evaporates** — never hits disk, so discards leave no trace and the corpus stays clean.

**Bench and queue are two views of one ephemeral layer:** the bench is every ephemeral node in the workspace; a node's queue is the ones attached to *it*. Same data, two zooms. The committed **tree** is the persisted part. One status axis — *ephemeral → committed, via promote.*

Combining is not a disposition — it's the `merge` verb (select a node + its subnode → a new node). Converge lives in the verbs; the queue only places (promote) or drops (discard).

## The verb grammar

A verb generalizes past the model: **verb = operand (× target) → engine.** The augmentation line (inviolate #1) is which engine runs it:

- **model-engine** (AUGMENT) — `structure(verb, inputs) → proposal`. Produces *thinking material* on the bench. The machine offers.
- **hand-engine** (HUMAN) — pure manipulation, no model: note, mark, insert, strike, hoist, navigate. The small orthogonal *structuring* grammar — the genuinely new thing worth building.
- **$EDITOR-engine** (PROSE) — writing/editing text. Never rebuilt; shelled to the user's own editor.

Same grammar across engines, so hand verbs inherit the model verbs' fluency — counts, marked-set operands (`@`), mnemonics.

### Gesture set

	gesture	engine	operand	target	does	status
	note	hand / $EDITOR	current focus	child	author a node — seed/root in a workspace, subnode on a node; lands unmarked (it's yours)	new
	hoist	hand	current node	—	focus into the node's subtree (view op); UP/Esc pops out	new
	mark	hand	current node	the global set	add to the next-augment context set; transient; spans workspaces	built (per-session)
	promote	hand	ephemeral node	—	promote a queued/ephemeral node to a committed **subnode** (persists into the graph)	new
	insert	hand	node / `@`	document slot	**project** a node into the document as a `[^id]` reference — the affirmative "this earns a place" (#1)	new (was: stamp)
	discard	hand	node	—	**ephemeral** → evaporate (no file); **committed** → trash to `.wk/trash`; blocked while a document references it	built (`rm`)
	edit	$EDITOR	current node	—	open the node's markdown in $EDITOR; save+close → committed	new (shell-out)
	write	$EDITOR	the document	—	open the document (a big note); write prose against `[^id]` guideposts, restructure freely	new (shell-out)
	cast	model	`@`	bench	N divergent **angles to think against** (N→N) — material, not prose to keep	new
	adjudicate	model	`@` (2+)	bench / workspace	name the crux, reconcile (N→1)	built
	distill / fork / lens / …	model	set / node	bench / workspace	the rest of the schema library	built/partial

**One node type (no second-class notes).** A note, an AI chunk, a fork-framing, a guidepost are all just **nodes** — provenance (human vs model) and role are metadata; every gesture applies uniformly. You can `cast` / `fork` / `adjudicate` your *own* note exactly as you would AI material — your thinking is first-class material (the parti). Running a verb on your note is the model *informing your own seed*; the results land as `[^id]` material, your note stays unmarked.

**Naming reconciliation:** the intent-shape's affirmative `strike` splits into two keeps — **promote** (ephemeral → committed node, into the graph) and **insert** (project a committed node into a document) — with the ultimate keep being *the human writing the prose*. `discard` removes (evaporate or trash). Inviolate #1 unchanged; only words moved.

## Projection — the connection layer

The spatial graph and a linear document are different shapes, so the connective layer between them is **projection**: a **document is a curated linear path through the spatial nodes.** It is a big note whose content is an ordered run of `[^id]` references (nodes projected in) + your connecting prose. `insert` projects a node into the document at a position. The document lives *in* a workspace (attached, not detached) but its references can project from across workspaces — that is how a piece pulls many topics into one line.

## The marker protocol (the $EDITOR seam)

A thin plaintext vocabulary at the writing surface — **footnote-style** so it never collides with markdown links, and vim-native (`/\[^` jumps marker to marker). Delineation collapses to one bit: **bracketed = a Workshop token; unmarked = your prose.**

	marker	direction	meaning	lifecycle
	`[^abc]`	AI → buffer	guidepost: referenced node `abc` (thinking material)	metabolize into your words, then strip; section done when none remain
	`[>1]`	buffer → space 1	send this line/block back to a workspace to explore	fires on save, then clears (or flips to `[<1]`)
	`[<1]`	provenance	came from space 1 (backlink)	stays as a link

The finished artifact contains **no markers** — scaffolding only; the no-`[^]`-left state is a free completion signal. Grow the vocabulary by use (harvest, don't design).

## $EDITOR — build the new, shell the solved

The Workshop builds the genuinely-new structuring grammar; it shells to $EDITOR for the long-solved problem of writing prose. Two plug points:

- **node bodies** — `edit` suspends and opens $EDITOR on the node's markdown; save+close commits.
- **the document** — the document IS a markdown file; opening it shows headings (structure), `[^id]` guideposts, and your prose, all delineated. Write against the guideposts and strip them; restructure and author in place too.

One source of truth: the document is **one file**, edited by both the TUI and $EDITOR — never copied, so never drifts. Editing is **two-way for structure + markers, one-way for prose** — on return the Workshop re-parses headings / `[^id]` / `[>N]` syntactically, but never comprehends your sentences. The TUI is a **structuring shell that suspends to $EDITOR** (lazygit pops $EDITOR for a commit message — same move); its keys are the verb grammar, not a text editor. Price of editable-back, named: the Workshop must parse a human-mangled markdown file robustly — payable.

## Addressing — numbers AND ids

Both keyboard (no mouse — anti-shape):

- **numbers** — transient, in-view, regenerated each time a sidebar opens (ace-jump / vim-relative). For "the slot I can see now." `i 34 ⏎`.
- **ids** — stable short handles (the 3-char nonce, e.g. `abc`; the slug is a readable alias). For "the node I know by name," cross-workspace, and the in-document `[^id]` markers. `i abc ⏎`.

An inserted slot carries its **depth**. Make the mechanics instant; the *decision of where it goes* is the structured-thinking act — the good friction.

## Workspaces — and cross-space synthesis

Workspaces are clean-slate topical surfaces (`Ctrl-1..9` jump / `--space N`), each with its own bench. The payoff is **cross-space synthesis**: `mark` across spaces 1 + 2, then `synthesize` → material on the bench (then `insert` what earns a place into a document). Adjudicating branches that share no context is the highest-ceiling move (#5). Guard: **spaces are synthesis surfaces, not a filing cabinet** — they earn their keep through mark-across → synthesize, not organizing. (UX: the global mark set stays *visible* across a switch.)

## The virtuous loop

explore (workspaces) → the model **offers** thinking material → you **dispose** (`insert`/project what earns a place; `strike` the rest) → the document thickens → you **write** the prose against the guideposts, stripping them. The dispose stays honest because the human's judgment is the signal (#1 keeps it in the path). The disposition record (insert vs strike, on which node-shape) is the bootstrap fuel — it sharpens what the model offers next (Engelbart's C-loop), all as offers, never auto-applied.

## Inviolate / anti-shape alignment

	rule	how this honors it
	#1 machine offers, human disposes	offers land as ephemeral nodes in the queue; `promote`/`insert`/`discard` are deliberate hand acts; AI words never survive into the artifact; nothing commits by inaction
	#2 no tidy-gate	you start by creating (note), never by setting up; chunks land in any state
	#3 operation lives in the graph	thinking/structuring stays in the graph; prose is linear in $EDITOR (its right home); structure + markers round-trip syntactically, prose never comprehended
	#4 corpus persists, user owns	nodes and documents are owned markdown files; workspaces are partitions
	#5 uncapped ceiling	cross-space synthesis + uniform composable grammar; fluency via mnemonics/counts/ids/hoist
	don't go wide	AI never writes prose you keep
	don't rebuild the palette / the editor	verbs are stable mnemonics; sidebar numbers are a fading HUD; prose handed to $EDITOR
	navigability needs landmarks	three distinct kinds (workspace/node/document) instead of one fractal sameness

## Build status

	piece	status
	the one door (`structure`, `predict`)	built (core/verbs.mjs)
	corpus file layer, `mark`, augment verbs, accept/inbox	built (core/corpus.mjs, bin/wk.mjs)
	`note` makes a child (seed in a workspace, subnode on a node)	partial (`add` exists; seed-in-workspace + recursion new)
	new-workspace (clean slate) + `Ctrl-1..9` switch	new
	`hoist` (focus into a subtree, view op)	new
	ephemeral layer — per-node queue; bench = workspace view; verbs apply	new
	`promote` (ephemeral → committed subnode) · `discard` (evaporate / trash)	new (replaces clear-from-bench)
	`insert` = project a node into a document (`[^id]`, by number|id)	new
	document = a big note; projection = linear path of refs + prose	new
	`edit` / `write` via $EDITOR; marker protocol; structure re-parse	new
	`cast` (N→N divergent angles)	new
	two-pane TUI (document left, bench right) that suspends to $EDITOR	new — the north-star front-end

## Graveyard (decided against — do not re-litigate)

- **Everything-is-a-fractal** — rejected as design: infinite container nesting erases the landmarks navigability needs. Kept only the *uniform action grammar* (same gestures at every depth); killed self-similar *structure*.
- **Node-as-workspace** — rejected: a workspace is a distinct clean-slate kind, not a node you hoisted into. (`hoist` covers focusing within; it does not make a workspace.)
- **Detached document** — rejected: a document is a big note attached to a workspace (projecting across), not a separate floating surface.
- **AI fills the flesh** — rejected: AI informs; the human writes. No AI words in the artifact.

## Open questions (continue the riff)

- `synthesize` output: lands on the target space's bench (then `insert`), or can it project straight into a document?
- Cross-space marks: how shown on a bench they didn't originate in?
- `insert` / heading granularity: number = flattened slot — how is "child vs sibling" expressed?
- `[>N]` granularity: send the marked line, or the block to the next blank line?
- Multiple documents per workspace: how do you switch the active document in the left pane?
