# user-monkey — The Workshop (web prototype, iteration 0)

Date: 2026-06-05 · Session: 9aed95a3 · Subject: .ai/proto/workshop-00.html + server.mjs
Method: drove real Chrome keystrokes via playwright-core → system Chrome (browser-mcp was disconnected; same input path). Two passes: full 46-step walk, then a flash-channel verify pass. Source read only after the walk. Backend isolated with direct curl to /structure.

Re-run:
```
cd .ai/proto && node server.mjs            # one server on :8787
node .ai/mk-walk.mjs                        # 46-step walk, screenshots → .ai/tests/um-*.png
node .ai/mk-verify.mjs                      # captures #msg + #palette the walk truncated
```

---

## Headline — the thesis path

The instrument exists to prove one claim: model-mediated adjudication of conflicting branches yields reasoning you can't reach by reading both sides. **The mechanism works.** Direct call, adjudicate over the two opposed framings (curl, HTTP 200, 30.8s):

> "The surface fight is about a number. The buried crux is: does acquiring marginal customers compound your position, or corrode it? … These strategies are not symmetric bets on the same market: they assume different demand structures."

That is a real crux-naming reconciliation, not concatenation — anti-shape E held, the falsifiable experiment passes its bar.

**But the fresh-user path to it is broken.** Two independent walls between a cold user and the one capability the tool is for:

1. The on-screen tutorial points at a dead key. The seed instruction (workshop-00.html:331) says "m to mark one · move to the other · **M to adjudicate for real**." Pressing M never adjudicates — it flashes a generic "press Space to enter AUGMENT, then pick a verb" (workshop-00.html:313). The real path is: mark 2+ with m → Space → palette → 1. The headline op's only documented route is wrong.

2. Invocation of ~9 of 11 verbs is gated behind a contextual numbered palette — which is inviolate #5's named kill. See SHAPE-1 below; this is the load-bearing finding.

For a high-skill-ceiling tool the headline is: the core capability is genuine, but reachable only by reading a menu, and the one printed instruction for it is a no-op.

---

## Bugs to fix (mechanical — no shape debate)

	ID	Severity	What I pressed	Expected	Happened	Cause
	BUG-1	HIGH	i (edit any node)	Editor opens with the node's text to revise	Editor opens, the node's full text is selected, and the trigger key 'i' types over it → buffer = "i"; on Enter the node's content is destroyed	openEdit does editBox.value=label; editBox.select() (workshop-00.html:275); the keydown handler never preventDefaults i/a (workshop-00.html:302-303), so the trigger char lands in the now-focused textarea and replaces the selection. Same for a. Live-confirmed: editVal="i" with no other input.
	BUG-2	HIGH	M	Adjudicate the marked branches (per the seed text)	Generic flash, no adjudication	workshop-00.html:313 maps M to a generic hint; adjudicate is only reachable as a corpus-op. Fix copy AND/OR bind M. (See Headline.)
	BUG-3	MED	1 (adjudicate) in browser	A proposal, or an honest error	"⚠ proxy unreachable — run: node server.mjs" — while the server was up and serving 200	Single catch-all maps every failure to one message (workshop-00.html:154 and :182). Server + verb + exact 3-input payload proven healthy via curl (HTTP 200, 30.8s). The message misdiagnoses: it cannot distinguish server-down from server-errored from model-timeout from verb-unsupported, and its advice ("run the server") is wrong when the server is running. (Root cause of the one rejection not determined; not claimed.)
	BUG-4	LOW	1-9 in AUGMENT	Status legend matches the palette	Legend says "1-4 verb" (workshop-00.html:86); default unary palette renders 7 (1-7) verbs (workshop-00.html:104)	Legend undercounts; the count is also contextual (4 corpus-ops when 2+ marked, 7 unary otherwise).
	BUG-5	LOW	e ; x	Legend tells me what they do	e is an unlabeled shortcut for drill-down (workshop-00.html:318); x (delete, destructive) is listed glossless beside "y accept" (workshop-00.html:86)	Asymmetric/absent labels on real, some destructive, keys.

---

## Shape questions (intent-shape riffs — each needs a decision)

**SHAPE-1 — The verb palette is the load-bearing interface for ~9 of 11 verbs, and its contextual numbering defeats the fluency gradient.** (Anti-shape "don't rebuild the command palette"; inviolate #5.)
Observed: only e (drill-down) and f (fork) have stable direct keys. Every other verb — lens, premortem, steelman, distill, decompose, meta4, and corpus-ops adjudicate/distill/braid/contrast — is invoked by entering AUGMENT, reading the numbered list, and pressing the matching number (workshop-00.html:100-106, :317, :260-267). The number→verb binding is contextual: "1" is adjudicate when 2+ are marked, lens otherwise. So you cannot build muscle memory on the numbers — an expert is capped at the novice's read-the-list speed. That is inviolate #5's exact kill ("a menu/command-palette that caps power at the speed of reading") and the anti-shape's exact temptation. The palette should be a HUD that fades, not the only door.
Riff (informs the shared core): give each verb a stable mnemonic independent of context (s=steelman, p=premortem, l=lens, j=adjudicate…), so fingers learn the verb not its slot; demote the palette to a fading reference. The CLI form does this for free — `workshop adjudicate a.md b.md` names the verb; the TUI should match, not re-derive a number grid.

**SHAPE-2 — The spatial model is under-specified: two sibling idioms and an overloaded x-axis.** (Inviolate #3; "navigability is shape".)
Two different "sibling" experiences exist. The seeded framings sit at depth 1, time 0/1/2 (workshop-00.html:327-329) and are navigated with ←/→ (h/l, by time — workshop-00.html:214-215). Fork siblings are created at the *same* time, stacked with a visual offset (workshop-00.html:174-175, pos() :122-123) and navigated with Tab/cycle (workshop-00.html:218-224). Same concept ("alternative framings of one parent"), two incompatible motions. Meanwhile the x-axis is labelled "← earlier · TIME · later / derived →" (workshop-00.html:77) but holds parallel *alternatives* at time 0/1/2 — conflating "another option" with "later in time / derived from." Question to settle before the CLI: what does a coordinate mean? Is left/right time, derivation, or alternative-slot — and are forked and authored siblings the same thing navigated one way?

**SHAPE-3 — Nothing persists; the corpus is not owned or durable.** (Inviolate #4, direct.)
All state lives in in-memory Maps (workshop-00.html:93); reload re-seeds from scratch (workshop-00.html:326-332). Confirmed: after building proposals, accepting a fork, and editing the root, a reload reset everything to the 4 seed nodes. Inviolate #4 ("the shape and the corpus persist outside any session, in a form the user owns") is not yet built. The scaffolding register notes the *format* is replaceable but *that it persists* is inviolate. The CLI direction (thought-as-files) satisfies this natively.

**SHAPE-4 — Is disposal reversible?** (Inviolate #1 — "the human disposes.")
del (workshop-00.html:199-207) and edit-overwrite (closeEdit, workshop-00.html:276-279) are irreversible; the only "undo" is reload, which destroys all work. "Machine offers; human disposes" is honored on the commit side, but human disposal mistakes have no inverse. Decide whether the disposal register owes an undo.

**SHAPE-5 — The operand set has no review, and node role is ignored.** (selection Seed.)
m toggles membership and the only feedback is a count — "3 selected" (workshop-00.html:304). You can't see *which* nodes are the operands before firing an n-ary op. In the walk, marking the ROOT question plus two framings adjudicated across all three; the question node is a different role than the answer framings, but marking treats them alike. Decide whether selection needs a visible operand list and/or role-awareness.

---

## Honored contracts (be fair — these are right)

- Inviolate #1 operational face: HUMAN/AUGMENT are real modes with a visible indicator (#modeind), Space is a deliberate crossing, every model output is a dashed, pulsing `· proposal` node, y is the affirmative strike, nothing commits by inaction. Verified end-to-end.
- Inviolate #2: no tidy gate — the tool operates on the seeded pile immediately; no template, no required tagging.
- Inviolate #3 / anti-shape B: verb output lands as a node in the graph, not a chat scroll. checkSecondMove (workshop-00.html:131-134) even flashes the proof — "operating on a derived node. chat cannot do this." — when you act on a derived node.
- Anti-shape E: adjudicate is genuine reconciliation, not concatenation (Headline evidence).
- Anti-shape H: fully keyboard-driven; the mouse does nothing.
- flash() gives feedback on nearly every no-op (corrected several first-pass "silent" reads): M, y-with-nothing, z-on-non-group, Tab-on-single-group all explain themselves. The feedback channel is good; it's the legend/onboarding copy that misleads.

---

## Note on method

First-pass "silent no-op" findings (M / y / z / Tab) were wrong: my state fingerprint truncated body text before the #status flash channel. The verify pass (mk-verify.mjs) captured #msg and reversed them. The surviving findings above are each either code-provable (file:line) or live-confirmed in the verify run.
