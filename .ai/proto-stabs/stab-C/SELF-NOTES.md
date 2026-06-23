<!--
name: SELF-NOTES.md
description: Stab C (projection-cockpit) build notes — spine status, honest stub list, inviolate + graveyard self-audit, run command, keyboard map.
responsibilities:
  - Recap the thesis the front-end implements
  - Report per-spine-step status, truthfully (working / partial / stubbed)
  - Give the exact run command and the inviolate-by-inviolate + graveyard self-audit
  - Carry the full keyboard map
-->

# Stab C — Projection-Cockpit · Self-Notes

## Thesis recap

Two panes from the first frame: **DOC** (left, the linear deliverable) · **BENCH** (right, a flat addressable supply of nodes). The spatial graph is demoted to a secondary bench; the document is primary. The marker protocol is the centerpiece — model outputs land as ephemeral nodes on the bench; `insert` projects a node into the document's linear path as a `[^id]` **reference** (never the model's content); the finished artifact contains zero `[^...]` tokens, the structural completion signal that proves no AI words survived. The document is itself a first-class graph node (`kind:document`), which defends it from being a stapled-on chat box. The virtuous loop is optimized above all: explore → model OFFERS → human DISPOSES (insert what earns a place, discard the rest) → the document thickens → write prose against the guideposts and strip them.

## How to run

```
cd /Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-C
PORT=8790 WK_CORPUS=/Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-C/corpus node server.mjs
```

Open `http://localhost:8790/` (NOT `file://` — the page calls same-origin corpus routes). Empty first run: the status bar says "no workspace yet — press g then w". Boot-verified: GET / = 200, GET /nodes = 200, GET /verbs lists `fork`.

## Per-spine-step status (all 8 verified end-to-end through real corpus routes)

The spine was driven through the exact corpus-HTTP routes the keydown handlers call, and persistence was confirmed by reading the raw `<id>.md` files on disk (the kill-condition guards).

| # | Step | Status | Route exercised | Persistence proof |
|---|---|---|---|---|
| 1 | new workspace (clean slate) | **working** | `POST /nodes {kind:workspace}` (+ auto default `kind:document`) | workspace + default doc are `<id>.md` files |
| 2 | note → seed/root (unmarked) | **working** | `POST /nodes {label, parent:wsRoot}` | committed node file, parent chain to ws |
| 3 | cast OR fork → N ephemeral angles | **working (fork)** / **partial (cast/synth)** | `POST /structure {verb:fork}` → `results[]` → N× `POST /proposals` | 3 proposal files parented to the seed |
| 4 | ephemerals carry full verb grammar | **working** | `POST /marks/:id`, `POST /structure {verb:distill}` on a proposal | proposal was markable + distillable; result a further proposal |
| 5 | promote → committed subnode | **working** | `POST /nodes/:id/promote` | raw file flips `status: proposal → committed` ON DISK |
| 6 | a document exists in the workspace | **working** | `POST /nodes {kind:document, parent:wsRoot}` | document `<id>.md` file (default doc auto-created in step 1; `D` makes more) |
| 7 | insert node into doc as `[^id]` | **working** | `POST /nodes/:id/label` writes `[^id]` ref into the doc body | doc body file holds `[^id]` — a REFERENCE, never the node's content |
| 8 | write prose + strip the marker | **working** | `POST /nodes/:id/label` with the human's prose; chip-strip = token deletion | doc body file holds human prose; `guideposts remaining: 0` ON DISK |

> Verification note: browser-mcp could not attach in this headless run (needs a manual extension "Connect"), so the keyboard layer was verified by code inspection of the single keydown router + a full route-level drive of all 8 steps with on-disk persistence checks. Every key in the map below maps to exactly one handler branch in `onKey()`.

## Working / partial / stubbed

**Working**
- Two-pane cockpit (DOC left, BENCH right); `Tab` toggles focus; the document is primary.
- Workspaces as `kind:workspace` roots; create via `g w`; switch via `g 1..9` (and `Ctrl-1..9` where the browser allows). Membership = parent-chain root.
- Bench: `n` note (seed on ws, `N` = subnode on selection), `↑/↓` select, `m`/`M` mark/clear (global set), `p` promote, `x` discard, `h` hoist (view-only into a subtree, `Esc`/`↑` pops out).
- The one model door via `augment()`: `Space` then `f` fork, `a` adjudicate (marked set), `d` distill, `c` cast (routed to fork schema), `y` synthesize (routed to adjudicate over the global mark set, records source spaces in `schema`). Library verbs by mnemonic (`p`/`s`/`l`/`e`/`m`/`r`). Nothing locks the UI; outputs land as `status:proposal` on the bench.
- Marker protocol, web-native: `insert` (`i` sibling / `I` child / `j` by-id) writes a `[^id]` ref into the doc body; OUTLINE state renders refs/sends/backlinks as inline chips with the node label; `s` sends the enclosing paragraph block to a workspace (lands a proposal on its bench, flips the block to `[<N]`); `<`/`>` adjust guidepost depth in place.
- WRITE/OUTLINE state split (`\` toggles) as the command boundary — model verbs cannot fire in WRITE (the textarea owns typing). `Backspace` over a `[^id]`/`[>N]`/`[<N]` token strips it. Live `guideposts: N` counter → `✓ no guideposts — metabolized` at zero.
- Documents are nodes: `D` new doc, `d` doc-switcher (ace-jump numbers), default doc auto-created with each workspace. Doc body persisted via `POST /nodes/:id/label` (debounced + on state-leave); reload re-parses the same body to identical state.
- Cross-space provenance badge: a marked node from another workspace renders a leading `[<N]` chip on the bench (computed from its parent-chain root, display-only).
- HUD (`?`): fading offer strip showing `suggest[]` from the last transform + live `POST /predict` offers; offer-only, never fires.

**Partial**
- `cast` and `synthesize` are NOT core `VERBS` schemas (core is untouched per the "diverge only on interface" rule). `cast` is routed to the `fork` schema (N→N divergent angles, correct shape) with `schema:cast` recorded. `synthesize` is routed to `adjudicate` over the global mark set with `schema:synthesize<spaces>` recorded — the converge is real (adjudicate names a crux), but it is not a bespoke multi-space synthesis prompt. Both produce real proposals; the divergence from the named verb is honest metadata, not a fake.
- In-document augment (`Space` then `c`/`f`/`y` on a selected guidepost in OUTLINE) runs the verb on the referenced node and lands angles on the bench (not as a visually-inlined sub-queue under the guidepost — the disposition is on the bench, then `i` projects the keeper back). The resolution's "inlined pending sub-queue" rendering is the deferred polish; the loop is complete via the bench.
- Note child-vs-seed: `n` = seed (workspace root), `N` = subnode of the selected bench node. The richer "ask each time" parent picker is collapsed to the two keys.

**Stubbed**
- The atomic-chip synthetic-caret editor. WRITE state is a real focused `<textarea>` showing **raw `[^id]` tokens** (keyboard-pure, native marker-strip by token deletion). Inline pill rendering with an atomic caret over a synthetic buffer is the deferred polish layer; OUTLINE state already renders the chips for the projection view. RESOLUTION §8 explicitly grants this floor; the spine (7–8) works on raw tokens.
- The `.wk/` disposition record (insert-vs-discard log as Engelbart C-loop fuel) is not written — marks and trash use the sidecar, but the insert/discard ledger is not yet persisted.

## Inviolate self-audit

1. **Machine offers; human disposes.** HONORED. Every model output lands `status:proposal` via `POST /proposals`; only `p` (`strike`) commits. `Space` arms AUGMENT only on BENCH or DOC-OUTLINE — never DOC-WRITE (the textarea owns those keys), so a mistyped key in prose cannot fire a verb. No timeout, no auto-apply, no default-on-idle. The HUD and `predict` are offer-only.
2. **No tidy-gate.** HONORED. You start by `g w` then `n` — a note with zero required schema/template/tag. Any verb runs on a bare node immediately.
3. **The operation lives in the graph.** HONORED. The document is a `kind:document` NODE in the same flat corpus, persisted as one `<id>.md`. Its body is `[^id]` refs + prose. Verbs act on bench nodes and on guideposts-in-the-document (which point at real nodes). No chat sidebar, no scrollback, no paste-into-a-box — the prose surface IS a graph node.
4. **Corpus persists outside the session.** HONORED. Verified on disk: promoted node `status: committed`, doc body with the human's prose and zero markers, parent chains intact, all as real markdown files. Reload re-derives all state from `/nodes`.
5. **Skill ceiling uncapped.** HONORED. No single think-for-me button; the loop rewards fluency in the marker protocol + verb grammar (the WRITE/OUTLINE split, depth control, send/backlink, mark-across-spaces synthesis). The command palette / HUD is a fading offer strip, never load-bearing.

## Graveyard self-audit (none reintroduced)

- **Everything-is-a-fractal** — NOT reintroduced. The bench is a flat list with a uniform action grammar; `hoist` is a bounded view op (shows a subtree, `Esc` pops), it mints nothing. Three distinct kinds (workspace / node / document) keep the landmarks; structure is not self-similar.
- **Node-as-workspace** — NOT reintroduced. A workspace is a distinct `kind:workspace` clean-slate act (`g w`), never a hoisted node. `hoist` focuses within a subtree and never creates a workspace.
- **Detached document** — NOT reintroduced. A document is a `kind:document` node attached to a workspace root (`parent:wsRoot`), addressable and markable like any node; it is not a free-floating surface.
- **AI-fills-the-flesh** — NOT reintroduced, structurally guarded. `insert` writes a `[^id]` **reference** only; the document body NEVER receives node content by any path. The completion signal (zero `[^...]` tokens) is a parseable invariant — proof no AI sentence survived.

## Keyboard map

Global / panes
    Tab          toggle focus DOC ↔ BENCH (the only thing Tab does)
    Space        cross into AUGMENT (model verbs armed) — BENCH or DOC-OUTLINE only, never DOC-WRITE
    Esc          return to HUMAN; also pops a hoist; cancels a chord/switcher
    g w          new workspace (clean slate) — spine step 1
    g 1..9       switch workspace (Ctrl-1..9 also, where the browser does not hijack)
    g d          open doc-switcher
    ?            toggle the fading HUD (offers: suggest[] + predict; never fires)

BENCH (right) — material & disposition
    ↑ / ↓        move selection
    n            note — seed on workspace root (lands unmarked, it is yours)
    N            note — subnode of the selected node
    m / M        mark selected (toggle, global set) / clear all marks
    p            promote selected proposal → committed subnode (survives reload)
    x            discard selected (proposal evaporates)
    i / I        insert selected into DOC as [^id] sibling / child
    h            hoist into selected node's subtree (Esc/↑ pops out)
    Space then f         fork selection → N framings as N proposals
    Space then a         adjudicate the marked set (2+) → proposal
    Space then d         distill selection / marked set → proposal
    Space then c         cast (routed to fork schema) → N proposals
    Space then y         synthesize the global mark set (records source spaces) → proposal
    Space then p/s/l/e/m/r   premortem / steelman / lens / decompose / meta4 / drill-down

DOC (left) — projection & writing  (\ toggles WRITE ↔ OUTLINE)
  WRITE state (textarea owns typing):
    any printable key    write prose (no verb fires)
    arrows / Backspace   native caret / delete prose
    Backspace over a [^id]/[>N]/[<N] token   strip that marker (metabolize-then-strip)
    \                    → OUTLINE state
    Tab                  commit + focus BENCH
  OUTLINE state (bare-mnemonic commands):
    ↑ / ↓        move the selected projection row
    Enter        jump caret to that row and drop to WRITE
    s            send the enclosing paragraph block to workspace N → flips to [<N]
    < / >        outdent / indent the selected guidepost (depth = child vs sibling)
    D            new document (make active) — spine step 6
    d            doc-switcher (ace-jump numbers + ids)
    j            insert by id (type a 3-char id/slug — cross-workspace projection)
    Space then c/f/y     run cast/fork/synthesize on the selected guidepost → angles on bench
    \            → WRITE state

## Uncertainties / next

- Headless verification could not drive the actual keyboard (browser-mcp needs a manual Connect); a human re-run should confirm the keydown router behaves identically to the route-level drive (it calls the same routes).
- The chip-editor (atomic caret) and the inlined in-document sub-queue are the two largest deferred polish items; both have working floors (raw tokens / bench disposition) that satisfy the spine.
