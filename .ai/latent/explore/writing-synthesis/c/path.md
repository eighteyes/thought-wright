<!--
name: path.md
description: SABOTEUR scout path C through the latent option-space of The Workshop toward "demonstrably useful for real writing and synthesis." A premortem worn as a scout — charts how the target DIES, then hands back the inverse as a route that routes around each assassin.
responsibilities:
  - Enumerate the top failure modes of "useful for real writing and synthesis"
  - Propose ONE whole candidate path from here → target that averts each death
  - Per milestone: the failure averted, the cheapest poke to confirm, fork points, keep/change/delete
  - Name the inviolate leaned on / most at risk, including where honoring an inviolate itself kills writing-usefulness
-->

# Path C — The Saboteur's Route to "Useful for Real Writing & Synthesis"

> Archetype: SABOTEUR · axis: failure. I assume the goal is right. I hunt the ways it dies.
> Scope: brownfield. Survey done — the failure modes below are read against the *actual* code (`src/core/{verbs,corpus}.mjs`, `src/server.mjs`, `src/web/option-c-operator-buffer.html`) and the prior art in `.ai/proto-stabs/` (esp. **stab-C / projection-cockpit**, which already attacked most of these structurally).
> Target: the Workshop produces **shareable written prose a practitioner could not have produced otherwise**. Vision line: "output artifact should be written prose."

---

## The standing position (what already exists)

The substrate is built and inviolate-clean (stab-C self-audit, all 5 honored on disk):
- One door: `structure(verb, inputs) → proposal` (Sonnet/Haiku), proposals land `status:proposal`, only an affirmative `strike` commits. Inviolate #1 is enforced in `corpus.mjs::strike` — **nothing commits through inaction.** KEEP, untouched.
- Corpus = one node / one `.md`, user-owned, bare orphan auto-mints (no tidy-gate). Inviolate #2/#4 honored. KEEP.
- A rich schema library (adjudicate, distill, fork, cast, synthesize, lens, inquiry chains…). KEEP.
- **A prose surface already exists in the substrate and was prototyped:** `corpus.mjs` has `newDocument`, `insertRef`, `getActiveDoc`; stab-C built the **projection-cockpit** — DOC pane (linear deliverable) + BENCH pane (addressable supply), the `[^id]` guidepost protocol, and the "strip the marker → zero markers = done" completion signal.

So the target is **not** greenfield. The question the saboteur asks is sharper: *given this substrate, where does "useful for real writing" still die — and does stab-C's projection-cockpit actually survive each death, or does it only look like it does?*

---

## Top failure modes — how "useful for real writing & synthesis" DIES

**F1 — Merge yields reasoning, not prose.** `adjudicate`/`distill` return `{short, sections, suggest}` — analytic structure (a named crux, a reconciliation, bullet-shaped sections). That is *thinking*, not a *paragraph a reader reads for pleasure or persuasion*. The thesis proved merge produces reasoning-you-couldn't-get; it never proved that reasoning becomes prose. **The verb library has no prose-output verb at all** (`grep` confirms: every schema returns claims/sections/questions). The gap between "good reasoning structure" and "shareable written prose" is the whole target, and nothing in the verb table crosses it.

**F2 — Output trapped as graph structure, never linear-shareable.** A corpus of nodes + edges is not a thing you paste into Substack. If the artifact stays a graph, "writing" never happened — the practitioner still has to leave the tool and rewrite it by hand in a linear editor, which means the tool was *not* useful for writing; it was useful for pre-writing, and a notebook does that.

**F3 — The no-linear-scroll inviolate (#3) forbids the very surface prose needs.** Prose IS linear. A document is a scroll. Inviolate #3 ("the verb lives in the graph; you never drop out to a linear scroll to act") reads, on its face, as a *ban on the exact surface writing requires.* **This is the saboteur's sharpest finding: honoring #3 literally appears to kill writing-usefulness.** If you obey #3 naively you can never give the user a place to write the prose, and the target is unreachable by construction.

**F4 — Prose generation slides into "write my email" generality.** The instant you add a "generate prose" verb, the gravity is to make it general — drafting, summarizing, emailing. That trips the **"don't go wide" anti-shape** ("a loom to thread a button") and dilutes the ceiling back to chat. A prose verb is the single most dangerous thing to add because it's the most reusable-as-chat.

**F5 — The corpus is markdown already, so "writing" is trivially fake.** Nodes are `.md` files with prose bodies. `cat *.md > out.md` is a "document." If the demo is "concatenate the nodes," writing-usefulness is faked: no synthesis happened, the practitioner could trivially have done it, and the target's defining clause ("couldn't have produced otherwise") is unmet. **Concatenation is the fake-merge anti-shape wearing a writing costume.**

**F6 — AI words survive the artifact (the silent kill).** If the model writes the prose and the human keeps it, the artifact is the *model's* writing, not the practitioner's. The vision's whole profession-claim ("it's still me doing the thinking") collapses: the practitioner becomes an editor of AI text, the skill ceiling caps at prompt-craft, and the output is not "prose they produced." This is the death that *looks like success* — fluent output ships, but it's the machine's, not theirs.

**F7 — The disposition loop never closes into writing (skill-ceiling death).** Even with a prose surface, if there's no gradient — no way a practiced writer moves faster/deeper than a novice through the same corpus — then inviolate #5 is unmet and the "profession" claim is theater. A single "compose my essay" button (F1's tempting fix) is the exact ease-optimization #5 forbids.

---

## The route — ONE path that routes around each death

The spine: **revive stab-C's projection-cockpit as the prose surface, and resolve F3 by reframing inviolate #3** — then add exactly ONE prose-shaped move under tight guards, and prove F6/F5 with a structural invariant (the marker-strip) rather than a promise.

The reframe that unlocks everything (resolves F3): **inviolate #3 forbids the verb dropping to a scroll, not the human writing in one.** The document is a `kind:document` *node in the graph* (already in `corpus.mjs`); its body is `[^id]` references to real nodes + the human's prose. The *operation* still lives in the graph (verbs fire on bench nodes and on guideposts-that-point-at-nodes); only the human's typing is linear. #3 is satisfied because the prose surface *is a graph node*, not a sidebar bolted on. Stab-C already made and on-disk-verified this argument (self-audit #3: HONORED). **The lean is on #3; the risk is also #3** — if the reviewer rejects the reframe, the whole path falls.

### Milestone 1 — Revive the projection-cockpit as the canonical prose surface
- **(a) Averts:** F2 (output trapped as graph) and F3 (no place to write). Gives a linear deliverable pane that is itself a node.
- **(b) Cheapest poke:** boot stab-C (`PORT=8790 WK_CORPUS=… node server.mjs`), run the 8-step spine: `g w` → seed note → `cast`/`fork` → bench fills → `i` projects a `[^id]` guidepost → write prose → `Backspace` strips the marker → status reads `guideposts: 0 — metabolized`. Confirm on disk: doc body holds human prose, zero `[^...]` tokens. (Stab-C reports this already passes end-to-end.)
- **(c) Forks:** *(i)* port stab-C's DOC/BENCH into the live `src/web/option-c-operator-buffer.html`, vs *(ii)* keep stab-C as a separate front-end over the shared core. **Fork that matters most → §"The one fork".**
- **(d) keep/change/delete:** KEEP `corpus.mjs` document primitives (`newDocument`, `insertRef`, `getActiveDoc`) — they already exist, untouched. KEEP stab-C's keyboard router + WRITE/OUTLINE split as the design. CHANGE: promote the marker-strip into the live front-end. DELETE nothing in core.

### Milestone 2 — Add ONE prose move: `weave` (selection → drafted paragraph), guarded
- **(a) Averts:** F1 (reasoning ≠ prose). Adds the single verb that crosses analytic-structure → readable paragraph. Crucially it is **n-ary over a `selection`** (the marked set), so it can only fire on *synthesized material*, never on a blank prompt → this is the structural guard against F4 (can't degrade to "write my email" — there's no email node to mark) and F5 (it must *synthesize* the marked nodes, not concatenate; the prompt forbids restatement, mirroring the `adjudicate` "concatenation is failure" guard already in `verbs.mjs`).
- **(b) Cheapest poke:** add one schema to the `VERBS` table + one `structPrompt` branch (the file is built for exactly this — each verb is a prompt branch). Mark 2–3 contradictory nodes, fire `weave`, confirm output is *one prose paragraph that names and resolves the tension*, not a bulleted reconciliation. Falsifiable bar (inherited from the merge thesis): the paragraph must read as something the practitioner couldn't have gotten by pasting the nodes together. If `weave` only concatenates, **let it fail** (fake-merge anti-shape: don't shield it).
- **(c) Forks:** `weave` as a **new schema** (one paragraph, prose mood) vs `weave` as a `note:true` brevity-mode of `distill`. Prefer new schema — distill compresses to a *core*, weave expands to *prose*; different telos.
- **(d) keep/change/delete:** ADD one entry to `VERBS` + one branch in `structPrompt`. CHANGE nothing else. The one-door architecture absorbs it for free.

### Milestone 3 — Enforce "the prose is theirs" as a structural invariant (not a promise)
- **(a) Averts:** F6 (AI words survive — the silent kill) and re-confirms F5. This is the inviolate-#1-and-#5 defense made *mechanical*.
- **(b) The mechanism (stab-C's, kept):** `weave`'s output lands as an **ephemeral bench node**, projected into the doc only as a `[^id]` **guidepost** — never as pasted content (`insert` = ref, never paste; the rule is already inviolable in stab-C). The human reads the guidepost, **writes their own prose**, and **strips the marker**. The completion signal — *zero `[^...]` tokens in the finished file* — is a parseable invariant that **proves no AI sentence survived.** The artifact is provably the practitioner's writing, scaffolded by but not composed of model output.
- **(b) Cheapest poke:** finish the spine on a real corpus; `grep -c '\[\^' finished.md` → must be `0`. That single command is the proof of F6-averted.
- **(c) Forks:** strict (zero markers required to "ship") vs soft (markers allowed, flagged). Strict is the load-bearing one — it's what makes the claim falsifiable.
- **(d) keep/change/delete:** KEEP stab-C's `insert`=ref rule and the strip-counter. CHANGE: the live front-end must render a live `guideposts: N → 0` counter. The `.wk/` disposition ledger (insert-vs-discard) is currently NOT written (stab-C honest stub) — ADD it; it is the F7 fuel.

### Milestone 4 — Close the skill gradient (the disposition ledger → the profession proof)
- **(a) Averts:** F7 (no gradient = no profession; #5 unmet). Without this the tool "writes" but isn't a *craft*.
- **(b) Mechanism:** persist the strike/discard/insert record to `.wk/` (the `corpus↔metadata` boundary — offers only, #1-safe). A novice keeps the model's first weave; an expert marks the *right* contradictory set, fires `adjudicate` before `weave`, discards more, and writes more of their own prose between guideposts. The ledger makes the gradient *measurable* (recurrence → a count) and feeds prediction.
- **(b) Cheapest poke:** two-user demo (or one user, two modes) over the same corpus → visibly different finished essays + different ledger shapes (keep-rate, ops-before-weave). If they're indistinguishable, #5 is unmet → the profession claim is false; report it.
- **(c) Forks:** ledger as private metadata only vs ledger surfaced as a "your craft over time" view. Private-first (cheaper, #1-safe).
- **(d) keep/change/delete:** ADD `.wk/` ledger writes (the named stab-C stub). CHANGE prediction to read it. DELETE nothing.

---

## The one fork that matters most

**M1 fork (i) vs (ii): port the projection-cockpit INTO the live front-end, or keep it as a parallel front-end over the shared core.**

This is load-bearing because it decides whether "writing" is a *first-class mode of the one Workshop* or a *separate app that happens to share a substrate*.
- **Port-in (i):** the same instance the user already explores in becomes the place they write — explore → synthesize → weave → write → strip is one continuous keyboard session. Honors the vision's "operation has the same shape as the substrate" most fully. Cost: merging stab-C's WRITE/OUTLINE state machine into the live page is the real engineering, and risks regressing the live exploration UX.
- **Parallel (ii):** cheaper, lower-risk, reversible — stab-C already runs. But it re-opens **F2 by the back door**: two surfaces means the user crosses a seam from "thinking app" to "writing app," which is the exact Obsidian-AI seam (substrate here, operation there) the vision exists to close. The seam would be *between two of our own tools* instead of between graph and chat-box — same disease.

**Saboteur's call:** (ii) as the *poke* (prove the loop cheaply, this week), but the target demands (i) — the seam in (ii) is itself a failure mode (F2-by-seam). Ship (ii) to validate `weave` + the strip-invariant, then pay the (i) merge cost before claiming the target. **Do not let (ii) calcify into the answer** — that's "don't wait for the cathedral" misread as "two half-cathedrals are fine."

---

## Inviolate ledger for this path

- **Leaned on hardest:** #3 (operation = substrate shape) — the reframe "document is a graph node, the verb still lives in the graph" is what makes a prose surface legal at all.
- **Most at risk:** also **#3** — this path's entire legality rests on the reframe surviving review. If "you never drop to a linear scroll" is read strictly as "no linear text surface exists," the path is dead and writing-usefulness is *unreachable while honoring the inviolates as literally worded.* **Recommend: the explore-latent main loop must adjudicate the #3 wording before this path is armed** — promote stab-C's reframe into the intent-shape as the canonical reading, or the target and inviolate #3 are in standing contradiction.
- **#1 (offer/dispose):** preserved structurally — `weave` lands a proposal, `insert` lands a ref, only strike/keystrokes touch the doc. F6 averted by the same invariant.
- **#5 (uncapped ceiling):** the live danger is M2's `weave` becoming a "compose my essay" button. Guard: weave fires only on a `selection` and outputs *one paragraph the human metabolizes and rewrites*, never a finished essay. M4's ledger is the proof #5 holds.

## Plan grade: B+
Routes around all 7 named deaths with mostly-existing parts (the substrate and the prose surface already exist; the net-new is one verb + one invariant + one ledger). Held back from A by the unresolved #3-wording risk, which is a *precondition*, not a step — it must be adjudicated upstream before this path is safe to arm.
