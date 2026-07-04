# Seed inventory — The Workshop (thought-wright)
> walked 2026-06-22 · living — re-walk appends, never resets

Asset inventory of every primitive (verb / unit / capability) the artifact already composes from. Inventory only — what EXISTS and works. Maturity is honest: working = built + exercised, partial = built but lightly tested or seam-disconnected, stub = mock/placeholder only.

## Existing seeds (already in the ground)

seed	where (file:line)	signature (in → out)	composes-with	state
structure → propose (THE ONE DOOR)	src/core/verbs.mjs:355	(verb, inputs[], note?, knownTags[], steer) → {short, sections[], results[], tags[], suggest[]}	every schema below; runVerb, execVerb, server /structure	working
structureStream (streaming door)	src/core/verbs.mjs:363	(verb, inputs[], note?, onDelta, knownTags[], steer) → same proposal + live text deltas	web execVerb, server /structure/stream	working
predict (prediction bridge)	src/core/verbs.mjs:381	(text) → [{verb, why, mnemonic}] (≤4, fast haiku model; offers only, never acts)	wk moves, web palette (paletteOrder)	working
VERBS library (schema registry)	src/core/verbs.mjs:13	[{name, mnemonic, key, arity, proven, desc}] — 30 schemas; one source of truth for cli/tui/web	verbByToken, structPrompt dispatch	working
schema dispatch (structPrompt)	src/core/verbs.mjs:89	(verb, inputs[]) → per-verb prompt string; generic fallback for any unlisted/custom verb	structure, structureStream	working
CHAINS (named lines of inquiry)	src/core/verbs.mjs:57	{elenchus, laddering, genealogy, five-whys} → ordered verb sequences; bias suggest[] via nextInquiry	INQUIRY verbs, suggest[]	partial (auto-queue exists; UI surfacing light)
proven verb — adjudicate	src/core/verbs.mjs:14,105	(2+ node bodies) → {short, sections:[crux, reconciliation]}	corpus set-ops, marks (@)	working
proven verb — distill	src/core/verbs.mjs:15	(1+ node bodies) → {short, sections} compress to load-bearing core	marks, any node	working
proven verb — fork	src/core/verbs.mjs:16,94	(1 node) → {short, results[2-3 framings]}	writeEphemeral as kind:fork	working
merge sub-gestures (sections shape)	src/core/verbs.mjs:113,183,240	verbs returning sections[] (adjudicate/synthesize/invert/elaborate/lens/decompose/meta4) → land as kind:'merge' ephemeral	runVerb merge branch (wk.mjs:53)	working
inquiry verbs (interrogative mood)	src/core/verbs.mjs:66,186	clarify/ground/test/trace/stake/follow → {results:[questions]} you answer by authoring a child	CHAINS, nextInquiry, suggest[]	working
corpus set-ops (n-ary over a selection)	src/core/verbs.mjs:14,25,26 + wk.mjs:43	adjudicate/synthesize/contrast/stitch require 2+ nodes (arity nary, enforced)	marks (@), kids	working
tree traversal — kids	src/core/corpus.mjs:121	(id) → child nodes sorted by siblingOrder (parent OR parents[] match)	subtreeIds, compileSubtree, siblings	working
tree traversal — parentsOf	src/core/corpus.mjs:122	(id) → parent node(s) resolved	wk parents	working
tree traversal — siblings	src/core/corpus.mjs:123	(id) → kids(node.parent)	wk sibs	working
tree traversal — subtreeIds	src/core/corpus.mjs:128	(rootId) → Set of all descendant ids (BFS)	hoist filter (lsNodes), compileSubtree	working
node atom (read/serialize)	src/core/corpus.mjs:71,60	file ↔ {id,label,kind,status,schema,parent,parents[],siblingOrder} via minimal frontmatter	everything	working
auto-mint orphan	src/core/corpus.mjs:45	bare frontmatter-less .md → valid orphan node (no tidy-gate, inviolate #2)	allNodes, addNode	working
HUMAN add (author root/subnode)	src/core/corpus.mjs:170 · wk.mjs:157 · web:1176	{label,parent,kind} → committed node (CLI add; web 'a'-equiv via note/edit input)	focus, kids	working
HUMAN note (focus-aware child)	src/bin/wk.mjs:145	(text) → child of focus node else root; sets focus	getFocus, addNode	working
HUMAN edit (edit body)	src/core/corpus.mjs:188 · wk.mjs:271 · web:1190 ('e')	(id, label) → persisted; CLI opens $EDITOR + marker re-parse	reparseMarkers	working
HUMAN insert-into-doc (web 'i')	src/web/option-c-operator-buffer.html:1818	(focused committed node) → splices label+body into doc editor at cursor; marks inDoc	docEditor, harvest	working
HUMAN discard / evaporate (web 'x')	src/web/option-c-operator-buffer.html:1963	ephemeral → spliced out (no trace, children lifted); pending → abort job	reportUsage(discarded)	working
HUMAN delete subtree (web Backspace)	src/web/option-c-operator-buffer.html:1946	(focused node) → remove node + all descendants	descendantIds, pushUndo	working
HUMAN nest (web '>')	src/web/option-c-operator-buffer.html:1834	(focused) → become child of DFS-above node (cycle-guarded)	extractSubtree, insertAfterSubtree	working
HUMAN unnest (web '<')	src/web/option-c-operator-buffer.html:1850	(focused) → become sibling of parent	extractSubtree	working
HUMAN reorder siblings (web Shift+↑/↓)	src/web/option-c-operator-buffer.html:1865,1881	(focused) → move within sibling order, subtree rides along	extractSubtree, insertBefore/AfterSubtree	working
HUMAN explode list ('o')	src/web/option-c-operator-buffer.html:1409	(node w/ sections[] or list body) → ephemeral item-handles per item (dup-guarded)	promote (p), discard (x)	working
promote ephemeral → committed	src/core/corpus.mjs:209 · wk.mjs:208 · web:1914 ('p')	(ephemeral id) → committed subnode; web keeps originating kind visible	writeEphemeral, addNode	working
demote committed → ephemeral (web 'P')	src/web/option-c-operator-buffer.html:1927	(committed) → ephemeral (inverse of p; lets x remove)	x	working
strike / accept (proposal → committed)	src/core/corpus.mjs:183 · wk.mjs:216	(proposal id) → committed; the ONLY path to commit (inviolate #1)	writeProposal	working
discard committed → trash	src/core/corpus.mjs:189 · wk.mjs:217	(id) → renamed into .wk/trash (recoverable, never rm)	—	working
ephemeral bench layer	src/core/corpus.mjs:194,200	writeEphemeral/allEphemerals/ephemeralsFor → per-space .wk/bench-N.json; verb output never touches disk as .md	runVerb, bench/inbox views	working
marks (working set / operand)	src/core/corpus.mjs:276 · wk.mjs:225 · web:1747 ('m')	toggle-set of ids; @ expands to the set as n-ary operand	corpus set-ops, sweep-select (Ctrl+↑/↓)	working
sweep-select (web Ctrl+↑/↓)	src/web/option-c-operator-buffer.html:1710	navigate + mark origin & destination → contiguous run of marks	marks	working
hoist (focus stack / subtree view)	src/core/corpus.mjs:226 · wk.mjs:170 · web:1762 ('h')	push id → ls/list filtered to subtree; up/pop restores (CLI stack; web single root)	subtreeIds, lsNodes	working
focus (current pointed node)	src/core/corpus.mjs:233 · wk.mjs:165	get/set/clear focus.json → note parents children under it	note, addNode	working
DOC pane (human prose surface)	src/web/option-c-operator-buffer.html:2018	CodeMirror markdown editor; Tab/Esc return to bench; Cmd-Enter = harvest	harvest, insert, marks	partial (disconnected fixture — inits DOC_INITIAL, never calls compileSubtree)
harvest (doc → bench)	src/web/option-c-operator-buffer.html:2054	(doc selection or paragraph-at-cursor) → committed root node {label=first sentence, body=rest}; leaves [^id] marker in prose (copy, not move)	DOC pane, bench, AUGMENT	working
insertRef ([^id] guidepost)	src/core/corpus.mjs:249 · wk.mjs:263	(docId, nodeId) → append [^id] to active document body (one-way projection)	newDocument, getActiveDoc	working (CLI); web doc disconnected
document node (kind:document)	src/core/corpus.mjs:243 · wk.mjs:245	newDocument(title) → addNode kind:document, set active; doc ls / doc <id>	insertRef, setActiveDoc	working
marker re-parse ([>N] → ephemeral in space N)	src/core/corpus.mjs:256	(nodeId) scan body for [>N] → writeEphemeral in space N, flip to [<N]	writeEphemeral, spaces, edit/write	working
spaces (partitioned corpora)	src/core/corpus.mjs:21-33 · wk.mjs:230	space 1=root, N=root/sN/; setSpace/listSpaces/nextSpace; --space flag	marks (global), resolveAny cross-space	working
AUGMENT mode (web operator buffer)	src/web/option-c-operator-buffer.html:1567	Space → verb-select phase (prefix-narrow, ↑/↓, Tab-to-steer) → autoFire or operand-lock → execVerb	VERB_DESC, paletteOrder, execVerb	working
execVerb (web verb runner)	src/web/option-c-operator-buffer.html:1298	(verb, operand, steer, refNodes) → inserts pending node, streams, fills sections/body	streamStructure, explodeList	working
Tab-to-steer / ^ref operands	src/web/option-c-operator-buffer.html:1596,1639	free-text steer appended separately; ^ref targets footnote nodes; cast/examples read tail as N	execVerb, parseTail	working
custom verb registry	src/core/custom-verbs.mjs:12,26 · custom-verbs.json	load/addCustomVerb({name, shorthand, action}) → fires by name through generic fallback; no behavior code	structure generic fallback, ':' cmd line (web:1473)	working (mechanism; registry currently empty [])
usage / harvest signal	src/core/usage.mjs:11,15	recordUsage({verb,event}) append-only jsonl; usageTally → {verb:{fired,kept,discarded}}	reportUsage (web), server /usage	working
collect-by-tag	src/web/option-c-operator-buffer.html:1791 ('t'), 1806 ('T')	tags[] on nodes → filter outline to a tag; 'T' opens cross-workspace tag picker	tagDirective (verbs.mjs:311), tagFilter	working
WK_MOCK deterministic path	src/core/verbs.mjs:289,356	mockStructure(verb, inputs) → instant shape-matched proposal (test harness, no model)	structure, structureStream	working

## Discovered seeds (surfaced by exploration)

seed	where (file:line)	signature (in → out)	composes-with	found-on	verdict
compileSubtree / wk compile	src/core/corpus.mjs:141 · wk.mjs:130	(rootId, {all?}) → {markdown, fragments[]}; PURE READ depth-first tree-walk → markdown prose; internal node = heading, leaf = verbatim fragment; output is provably substring-composition of node bodies	stitch (fragments→transitions), DOC pane (intended), kids	writing-synthesis run 2026-06-22	proven
stitch (seam-smoothing)	src/core/verbs.mjs:43,218 · wk.mjs:47 (results→transitions)	(N ordered fragments) → {results:[exactly N-1 transitions]}; writes ONLY connective tissue between fragments, never rewrites them	compileSubtree (fragments source), marks/@, promote	writing-synthesis run 2026-06-22	proven
predict→suggest auto-queue (nextInquiry)	src/core/verbs.mjs:76	(verb) → next links derived from CHAINS, deduped by verb+line; injected into inquiry prompts	CHAINS, inquiry verbs, suggest[]	chain trace	candidate (built; depends on model honoring suggest)
resolveAny (cross-space + bench resolve)	src/core/corpus.mjs:105	(id) → node from current corpus, else bench ephemeral, else other spaces (marks survive space switches)	marks, spaces, wk show	cross-space mark trace	proven
explodeList sections-aware	src/web/option-c-operator-buffer.html:1409	a proposal's sections[] (not just markdown lists) explode into item-handles — turns any structured result into operable atoms	sections[] from structure, promote	web 'o' trace	proven

## Compose-ready clusters

- **Write-synthesis pipeline (CHEAPEST PATH — fully built)** → compileSubtree → stitch → promote. Walk a subtree to markdown (corpus.mjs:141), feed its ordered fragments to stitch (verbs.mjs:218) for N-1 seam transitions, promote the kept transitions. Every link exists and is proven; this is the strongest standing chain.
- **n-ary reconciliation over a selection (CHEAP)** → marks/sweep-select (@) → adjudicate / synthesize / contrast → promote. Build a set with m or Ctrl+↑/↓, fire any nary verb via @, dispose. The arity guard (wk.mjs:43) enforces 2+; proven verbs adjudicate+distill anchor it.
- **divergence → operate → converge (CHEAP)** → fork/cast (1→N or N→N framings) → explodeList ('o') → operate per-handle → adjudicate back. fork/cast land results[] as ephemeral handles; explodeList makes sections operable; the loop closes by reconciling. All links built; cast is operandHint-gated (N).
- **doc ⇄ bench loop (PARTIAL — one seam missing)** → harvest (doc→bench) → AUGMENT → insert/insertRef (bench→doc). Harvest and AUGMENT are working; the writeback is one-way (insertRef only places, web doc is a disconnected fixture). Cheapest unlock in the codebase but NOT yet a closed loop.
- **prediction-led operation (CHEAP)** → predict/moves → AUGMENT palette (paletteOrder seeds predicted verbs first) → execVerb. The bridge offers, the palette surfaces, the human strikes. Built end-to-end.
- **harvest-signal feedback (CHEAP, latent)** → recordUsage(fire) + reportUsage(kept/discarded) → usageTally. The measurement substrate for the harvest rule is built and recording; nothing yet reads the tally to drive promotion (by design — promotion is a human decision).

## Re-walk 2026-07-04 — boards-for-explore-latent frontier (append)

New seeds built this session (the shape-board skill):

  seed                where (file:line)                signature (in → out)                                     composes-with           found-on                     verdict
  serve engine        skills/shape-board/serve.mjs:19-60  reads payload → injects into any board.html → GET / serves → POST /submit → stdout JSON → exit 0  ANY board.html render  boards-for-explore-latent  proven (GENERIC — payload-shape-blind)
  board render        skills/shape-board/board.html      keyboard disposition (1-5 toggle / s skip / c custom / e escalate / ↑↓ / ⏎) → {dispositions[], escalated[]}  serve engine  boards-for-explore-latent  proven (Q&A-shaped; render is caller-specific)

Compose-ready cluster (NEW):
- **Generic keyboard-disposition surface (CHEAP — engine is free)** → serve.mjs (GENERIC) + any board.html.
  The serve→block→return flow is payload-shape-BLIND (`JSON.stringify(payload)` into an inert sentinel; /submit
  echoes `{dispositions,escalated}` to stdout as-is). A path-board reuses serve.mjs with ZERO changes; only the
  render loop + keybindings are caller-specific. This is the cheapest path for ANY new HITL board.

Reuse seams answered by the walk (load-bearing for this frontier):
1. serve.mjs GENERIC — reuse unchanged; the /submit `{dispositions,escalated}` contract is the only seam.
2. board.html render must be REWRITTEN for paths (current loop assumes q/choices Q&A schema). Cost = render + keyboard only.
3. board→Workshop escalation seam does NOT exist (○) — canvas has no "receive escalate" hook. Bridge = agent-manual OR a NEW server-side `/escalate` endpoint (fires a verb, returns result; no UI loop). **THE REAL GAP.**
4. corpus can persist narrowed paths via explicit writeProposal() only — no auto-bridge from explore-latent (○).
