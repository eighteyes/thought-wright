<!--
name: path.md
description: Scout path D (STEWARD / durability axis) — the projection grammar charted as a GROWTH RULE first, members second. Optimizes the lifetime integral: a motion-set that accretes for a decade without bloating into a command palette.
responsibilities:
  - Chart ONE whole candidate path from current build to a navigable graph→doc projection grammar
  - Treat the EXTENSION DISCIPLINE (how a motion earns its place / stays composable / stays memorizable) as the durable core, established before members are added
  - Lean on the existing "schema not code" architecture; route every projection motion through the one door's data layer
  - Name per milestone: assumption, cheapest poke, KEEP/CHANGE/DELETE, forks, inviolate leaned vs risked
-->

# Path D — The Steward's Growth Rule for the Projection Grammar

> Archetype: STEWARD. Axis: durability. Stance: **the set will outlive every member — design the rule that admits members, not the members.** A projection grammar that accretes motions for years is how Vim stays powerful AND how a tool rots into an unusable menu. The named kill here is the anti-shape *"don't rebuild the command palette"* (caps the ceiling at reading speed, inviolate #5). My path spends the first three milestones building the **admission discipline** — the test a projection motion must pass to earn a slot, the composition law that keeps motions orthogonal, the memorability budget that keeps the set keyboard-reachable — and only then opens the gate to members. Slower to stand up; cheaper to live with for a decade.

## The one-sentence thesis of this path

`compile` proved that **prose is a READ of the graph, not a write** — a pure DFS tree-walk, zero model, provably the user's own text. The user reframed it: *compile is basically `I`* (Vim insert — "translate everything to the doc"). That reframe is the seed of an entire **motion class**: graph→doc *projections* are to the document what Vim motions are to the buffer — they **PLACE** material; the human **AUTHORS** the claims. The durable question is not *which projections* but *what law lets projections accrue like Vim verbs accreted — orthogonal, composable, memorizable — without ever collapsing into a discoverable menu.* This path charts that law first, then lets members fall out of it.

## The durability problem, stated precisely

Vim's grammar is the proof-of-concept for an uncapped-ceiling motion-set: `d2w`, `ci"`, `>ap` — a handful of orthogonal pieces compose into thousands of meanings, and **nobody reads a menu to use them.** The grammar accreted over decades yet stayed memorizable because each new piece was **a coordinate in an existing space (operator × motion × text-object)**, never a new top-level command. The failure mode — the one The Workshop's anti-shape names — is the opposite: every capability becomes a *named entry* in a flat list, the list grows past working-memory, discovery requires a palette, and the palette caps the user at reading speed forever. **The schema library is already on this knife-edge:** `VERBS` is 26 entries and climbing. The seeds doc itself flags the tension — *"the library may organize on axes (watch, do not enshrine)."* A projection grammar bolted on as more flat entries inherits the rot. The Steward's job is to give projection its **coordinate space** before its first member ships, so growth is "fill a cell," not "append a row."

## What already exists (surveyed — the foundation to steward)

Existing thing   Where   What it is, for projection
`compileSubtree(rootId, {all})` — pure DFS, zero model   `core/corpus.mjs:141`   The FIRST projection motion. depth→heading, leaf→verbatim body, internal→section. Returns `{markdown, fragments}`. Provably substring-composition of the user's text. This is `I` (whole-subtree insert).
`fragments[]` (ordered prose blocks)   return of `compileSubtree`   The projection's *operand inventory* — what a seam-motion (stitch) or a range-motion operates over. Already computed.
`stitch` schema (transitions-only, `arity:nary`)   `verbs.mjs:43`, prompt `:218`   The SEAM motion — operates on a compiled subtree, writes ONLY the joins between fragments, never rewrites. The first motion that *reads the projection's output* rather than the raw graph.
`selection` (the marked set, `m`)   planted seed; `corpus.mjs` set-ops; web `marks`   The projection's *range operand* — "project these nodes" instead of "project this subtree." The text-object analog already exists.
DFS sort of marked operands by spatial position   web `:1311`   Projection already enforces **reading order = spatial order**. The ordering law a doc needs is live.
DOCUMENT pane (CodeMirror) — HUMAN-register output buffer   web `:562`, carved out of #3 (2026-06-22)   The *target surface* projections place into. Explicitly NOT a chat seam; the human's pen lives here.
The one door `structure(verb, inputs, note)` + `VERBS` mnemonic table   `verbs.mjs`   New capability = new SCHEMA row, instantly across cli/tui/web. The growth mechanism projection MUST reuse — but a flat row is exactly what rots.
`arity` field (`unary`/`nary`/`any`)   every `VERBS` entry   A *typed* dimension already exists on every verb — proof the library can carry coordinates, not just names. The germ of a coordinate space.

> **The asymmetry to steward:** `compile` and `stitch` are model-asymmetric. `compile` is **pure read, zero model** (placement). `stitch` calls the model but only for **connective tissue between the user's own blocks** (placement-with-glue), never claims. The projection grammar's defining property — *motions PLACE, humans AUTHOR* — is already physically true in the two motions that exist. The discipline's job is to make that property a **law every future motion must satisfy**, not an accident of the first two.

---

## Milestone 0 — Name the projection class and freeze its admission test (no build)

**Assumption to validate:** the existing two motions (`compile`, `stitch`) share a definable property sharp enough to be a *membership test* — i.e., "projection motion" is a real category with a falsifiable boundary, not a vibe. If we cannot write the test, every later milestone is decoration on a flat list.

**Cheapest poke:** one short spec doc (`.ai/latent/explore/projection-grammar/projection-law.md`) stating the **three admission gates** a candidate motion must pass to enter the projection class. Drafted here, validated against the two existing motions:

1. **Placement, not authorship (the #1 gate).** The motion may *position, order, select, join, or format* the user's existing node-bodies; it may NOT mint a claim. Model use is permitted ONLY for connective tissue (stitch's seams) or pure structure (headings, ordering) — never for a sentence the user must defend as their own thought. *Test against existing:* `compile` passes (zero model, verbatim). `stitch` passes (seams only, hard-ruled against rewrite). A hypothetical `summarize-section` motion FAILS — it authors. That's the boundary working.
2. **Idempotent re-read (the #4 gate).** The motion is a *function of the graph*, re-runnable, never a mutation of the corpus. Running it twice on an unchanged graph yields the same projection. The doc is an *output you ask for*, never a *second source of truth* that drifts from the graph. *Test:* `compile` is a pure function. `stitch` lands as a proposal/ephemeral, graph unchanged.
3. **Coordinate, not command (the #5 gate — the Steward's gate).** The motion must be expressible as a **point in the projection coordinate space** (defined M1), not a new top-level name. If a candidate can only be described as "a new verb that does X," it has failed admission and must either decompose into existing coordinates or justify a new *axis* (a rare, deliberate act — M1's escape hatch).

**Fork that matters:** `S`trict-three-gates vs `L`oose-single-gate (just "placement not authorship"). ● Choose **strict-three** — the single-gate version re-admits the palette by the back door (every placement motion becomes a named row again). Gate 3 is the whole point of the Steward path; dropping it collapses this path into the writing-synthesis sibling.

**KEEP:** `compile`, `stitch`, the door, the DOC pane — untouched. **CHANGE:** nothing in code. **DELETE:** nothing. (Milestone 0 is pure discipline; it writes a law, not code.)

**Inviolate leaned on:** #5 (the coordinate gate IS the uncapped-ceiling defense). **At risk:** none — no code moves. The risk is *skipping this* and accreting members onto a flat list, which is the rot itself.

---

## Milestone 1 — Establish the projection coordinate space (the durable core)

**Assumption to validate:** projection motions decompose into a small orthogonal basis — **`scope × order × form`** — such that naming the three coordinates *is* naming the motion, the way `operator × motion × text-object` names a Vim edit. If they do, the set grows by filling cells (memorizable forever); if they don't, projection is irreducibly a list and this path should fork to the sibling.

**The candidate basis (harvested from the two existing motions, not designed top-down):**

Axis   What it ranges over   Witnessed in code   Vim analog
`scope`   *which* nodes project: whole-subtree · marked-`selection` · single-node · committed-only-vs-all   `compileSubtree({all})`; web `marks`/DFS-sort   the text-object (`ap`, `i"`, `iw`)
`order`   *the sequence* they project in: DFS sibling-order · time-axis · marked-order · reverse   `siblingOrder`; web sorts marks by DFS pos   the motion (`w`, `}`, `G`)
`form`   *how* a node renders: heading-by-depth · verbatim-leaf · seam-joined (stitch) · bare-concat   `compileSubtree` depth→`#`; `stitch` joins   the operator (`d`, `y`, `>`, `gq`)

> **The load-bearing claim:** `compile` = `{scope: subtree, order: DFS, form: heading+verbatim}`. `stitch` = `{scope: selection, order: DFS, form: seam-joined}`. **The two existing motions are two POINTS in one three-axis space.** If that holds under adversarial poke, the grammar's growth rule is *"fill an empty cell,"* and the set stays memorizable because you compose a motion from three small remembered alphabets, never recall a name from a flat 30-entry list.

**Cheapest poke — prove the basis decomposes the existing motions, on paper, before any code:** a one-page table that re-expresses `compile`, `stitch`, and 3–4 *obvious next* projections (e.g. "project marked nodes in time-order, bare-concat"; "project subtree, DFS, headings-only outline") purely as `{scope, order, form}` triples — **with no new prose-name**. The proof is that each desired projection is a *coordinate*, and that two different desires never collide on the same coordinate (orthogonality). If a desired projection needs a fourth axis, that is the real finding — surfaced here for one page, not after building a motion engine.

**Forks:**
- `T`hree-axis (`scope × order × form`) vs `F`our-axis (split `form` into `structure` heading-mapping + `glue` seam-treatment). ● Start **three**; promote to four ONLY if a real desired motion can't be placed (the basis-audit discipline already used on the verb library at `verb-basis-audit.md` — *plant nothing beyond the kernel; harvest the rest by use*). Borrow that exact precedent.
- `E`numerated cells (each axis a closed small set) vs `O`pen axes (axis values accrete too). ● **Enumerated per axis, open across axes** — each axis stays a short memorizable alphabet; new *power* comes from new combinations, not new axis-values. This is precisely how Vim stayed memorizable while gaining power: few operators, few motions, many products.

**KEEP:** `compileSubtree`, `stitch`, `arity` (the precedent that a typed dimension can live on a verb). **CHANGE:** nothing yet — M1 is the basis on paper. **DELETE:** nothing.

**Inviolate leaned on:** #5 (a coordinate space is the structural opposite of a command palette — power grows multiplicatively while names stay constant). **At risk:** the temptation to *enshrine* the basis (the seeds doc's own warning: "watch, do not enshrine"). Mitigation: the basis is a WATCH artifact until a third independent motion confirms it, exactly as `verb-basis-audit.md` ruled for the verb library.

---

## Milestone 2 — Make the coordinate the data, not the code (one schema field)

**Assumption to validate:** the projection coordinate can live as **data on a `VERBS`-style row** — the way `arity` already does — so a new projection is *a triple of field-values*, not a new function. This is the milestone that fuses the durable basis (M1) to the existing "schema not code" architecture (#5's mechanism). If it fits, projection inherits the door's three-front-end reach for free; if it doesn't, the basis was too abstract to operationalize.

**Cheapest poke — extend the existing pattern minimally:** give projection motions a single new field shape on their library row — `project: {scope, order, form}` — and write ONE pure dispatcher in `core/corpus.mjs` (sibling to `compileSubtree`) that reads the triple and walks the graph accordingly. `compileSubtree` is **refactored, not replaced**, to become the `{subtree, DFS, heading+verbatim}` *default* of that dispatcher. `stitch` stays its own schema (it needs the model for seams) but declares the same `project` triple so it's discoverable as a coordinate, not a special case. **No new subsystem; one dispatcher + one field.** The non-model projections (every cell except `form: seam-joined`) stay zero-model, preserving compile's "provably the user's text" property by construction.

**Forks:**
- `P`roject-as-field-on-existing-VERBS vs `S`eparate `PROJECTIONS` table. ● **Field on the same library** — a separate table re-creates the two-namespaces problem and tempts a second palette. One library, one door, projection motions distinguished by *having* a `project` triple. [BORING AND CORRECT]
- `R`efactor `compileSubtree` into the dispatcher vs `W`rap it. ● **Refactor** — wrapping leaves two code paths that drift; the Steward pays the slightly-higher now-cost of one unified walker to avoid a decade of two-path divergence. [EARNED COMPLEXITY — the named problem it solves: dispatcher + special-case compile rot into conflicting projection logic.]

**KEEP:** the one door, `writeProposal`/`strike` (projections that touch the model still land as proposals), the DOC pane. **CHANGE:** `compileSubtree` → the default cell of a coordinate dispatcher; `stitch`/`compile` rows gain a `project` triple. **DELETE:** any latent assumption that compile is a one-off — it becomes one coordinate among many.

**Inviolate leaned on:** #5 via its actual mechanism (new capability = new data). #4 (idempotent re-read: the dispatcher is a pure function of the graph). **At risk:** #1 — the moment a `form` value authors instead of places, the gate (M0) is breached. The dispatcher must *refuse* to host a `form` that mints claims; that refusal is the M0 law made executable.

---

## Milestone 3 — Keyboard-reach the coordinate without a menu (the anti-palette milestone)

**Assumption to validate:** a user can *invoke* a projection coordinate by composing keystrokes from three small remembered alphabets — the way they type `d2w` — so the grammar is **keyboard-reachable and memorizable at the fingers**, never read off a list. This is the milestone where the anti-shape is most live: the easy build is a projection menu; the durable build is a compositional keystroke.

**Cheapest poke — borrow the existing AUGMENT-line gesture, add a third sub-key:** projection is invoked HUMAN-side (it's a read, not an augment) but reuses the **modal discipline** already built (`Space` crosses into AUGMENT; the op-prefix `opPrefix` flow). A projection keystroke is `<project-leader><form><scope>` over the marked set / focused subtree — three keys, each from a short alphabet, composing a coordinate. The **HUD that names the alphabets is allowed to exist but must fade** (the anti-shape's own carve-out: *"a heads-up display that fades; never the load-bearing interface"*). The fluency gradient: novice reads the fading HUD; expert types the triple blind. **Same skill-ceiling shape as Vim's `:help` vs muscle memory.**

**Forks — the decisive one for the whole path:**
- `M`enu-of-projections vs `C`omposed-keystroke. ● **Composed-keystroke, HUD-as-fading-scaffold.** A menu IS the anti-shape; it caps every user at reading speed forever (#5). The composed keystroke is slower to learn and uncapped at the ceiling — the exact lifetime-integral trade the Steward exists to make. **Pick wrong here and the projection grammar works but the thesis dies** (same structural fork the sibling path flagged at stitch, here re-fought at the invocation layer).
- `D`edicated projection-leader key vs `O`verload the existing op-prefix. ● **Dedicated leader** — projection is a distinct register (HUMAN read) from AUGMENT (model offer); collapsing them muddies the augmentation line (#1). One extra leader key buys a clean lifelong mental model.

**KEEP:** the modal HUMAN/AUGMENT discipline, the fading-HUD pattern, keyboard-only reach (#'s anti-mouse shape). **CHANGE:** add a projection leader + the three-alphabet composition to the keymap; the DOC pane receives the projected output on invocation. **DELETE:** any projection-as-list-entry UI the prototype might grow — forbidden by admission gate 3.

**Inviolate leaned on:** #5 (the composed keystroke is the uncapped surface a practitioner gets good at). The anti-mouse shape (keyboard-reachable or it doesn't ship — projection must work in the CLI half too). **MOST AT RISK:** the command-palette anti-shape. Every milestone before this one exists to earn the right to make *this* fork correctly — to have a coordinate space worth composing keystrokes over, instead of a flat list that *forces* a menu.

---

## Milestone 4 — Open the gate: harvest members by use, not by design

**Assumption to validate:** with the law (M0), the space (M1), the data-shape (M2), and the invocation (M3) standing, **new projection motions cost a triple of field-values and earn their slot by recurrence** — the exact harvest rule the seeds doc already mandates (*"reached for in two or more real decisions; irreducible"*). The discipline holds: the set grows for years and never needs a menu.

**Cheapest poke:** use the tool to write something real, and let *desired* projections surface. Each desire is admitted ONLY if it (a) passes the three gates (M0), (b) lands as a coordinate in the space (M1), (c) needs no new code, only a `project` triple (M2), (d) is keyboard-composable (M3). Candidate members that fall out naturally — *outline-only* (`form: headings`), *time-ordered reading* (`order: time`), *committed-only manuscript* (`scope: committed`), *reverse-chron log* (`order: reverse`) — each is a *cell*, shipped by adding data. The first member that **can't** be placed is the most valuable event in the path: it either decomposes (basis confirmed) or justifies a fourth axis (basis evolved, deliberately, per the audit precedent).

**Fork:** `G`ate every new member through the three tests vs `T`rust the basis and admit freely. ● **Gate every one** — the gate is the durable asset; an ungated grammar is a flat list wearing a coordinate costume. The slight friction per member is the whole point: it is what keeps the set memorizable for a decade.

**KEEP:** everything. **CHANGE:** add `project` triples as members are harvested — data, never code. **DELETE:** nothing; the discipline forbids dead members (an unused coordinate was never minted — recurrence is required to enter).

**Inviolate leaned on:** #5 (members accrete without capping the ceiling), #1 (every model-touching member still offers, never commits), #2 (projection reads whatever state the graph is in — no tidy gate). **At risk:** discipline erosion under shipping pressure — the temptation to admit a useful-but-authoring member and breach gate 1. Mitigation: the dispatcher (M2) *structurally cannot* host an authoring `form`; the law is executable, not just documented.

---

## The whole route, in one line

Name the projection class + freeze its three-gate admission test (paper) → prove the `scope × order × form` coordinate space decomposes the two existing motions (paper) → make the coordinate a `project` data-triple on one dispatcher (refactor `compileSubtree`, reuse the door) → invoke it by composed keystroke over a fading HUD, never a menu → **open the gate and harvest members by recurrence, each a triple, none a code change.** Three milestones build the growth rule; the gate opens fourth.

## Why the slow setup is the cheap-for-a-decade choice (the Steward's case)

The sibling paths can ship a working projection in one milestone by adding `compile`-as-a-row and `stitch`-as-a-row and calling it a grammar. That grammar works on day one and **rots by year two** — every new projection is another flat row, the list outgrows working memory, a palette appears to tame it, and the ceiling caps at reading speed: the exact anti-shape, arrived at by accretion rather than by decision. This path spends three milestones up front so that by year ten the set has thirty projection motions and **still no menu** — because each motion is a remembered triple, not a recalled name, and admission was gated every time. That is the lifetime integral (#5) over the median interaction: a worse day one, a far better decade.

## The single most important fork in the path

**Milestone 3: composed-keystroke vs projection-menu.** Every prior milestone is the price of making this fork correctly. A menu is the fastest invocation to build and the precise betrayal — it is the command-palette anti-shape, capping every user at reading speed for the life of the tool (#5). The composed keystroke over a coordinate space is slower to learn, uncapped at the ceiling, and only *possible* because M0–M2 built a space worth composing over. Pick the menu and projection works but the grammar is dead the day the list outgrows memory.

## The deepest tension this path must hold

A growth rule is itself a structure imposed top-down — and the seeds doc is emphatic that primitives are **harvested, not designed** (*"Vim's grammar accreted; it was never authored top-down"*). The Steward risks violating that by *designing* a coordinate space before motions have accreted. This path resolves it the only honest way: **the basis is reverse-engineered from the two motions that already exist and earned their place** (`compile`, `stitch`), held as a **WATCH artifact** (the `verb-basis-audit.md` precedent), and **confirmed or evolved by the third real motion**, not asserted for all time. The law admits members; it does not invent them. If the third harvested projection refuses the three axes, the basis bends — that is the audit discipline, not a failure. The Steward builds the *bed* the grammar grows in, never the plants.

## Plan grade: A-

Establishes the durable discipline (admission test + coordinate space + anti-menu invocation) before any member ships — directly serving the brief's STEWARD mandate and inviolate #5's lifetime integral. Reuses the existing architecture at every turn: `compileSubtree` becomes the default coordinate, `project` rides the proven `arity`-style data pattern, invocation reuses the modal HUMAN/AUGMENT gesture and the fading-HUD carve-out. Validates the load-bearing assumption (motions decompose into an orthogonal basis) on paper for one page before any code, and names the basis a WATCH artifact per the repo's own audit precedent rather than enshrining it. Risk concentrated and flagged at M3 (the anti-palette fork) with three milestones explicitly earning the right to resolve it. Half-grade off A for the irreducible Steward risk: three milestones of discipline before a single new visible member is a real bet that the basis holds — if the third motion shatters it, M1–M2 partially rework. The bet is hedged (WATCH not enshrined) but it is the bet.
