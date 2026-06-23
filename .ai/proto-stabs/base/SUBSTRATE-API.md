# SUBSTRATE-API.md — the one contract all three stabs code against

This server (`server.mjs`) is the **shared substrate**. It is built once and is identical across all
three stabs; only the front-end interface diverges. Every route below is real and backed by the actual
functions in `core/verbs.mjs` (the model door) and `core/corpus.mjs` (the file layer). Do not reinvent
the model path or the persistence path — call these routes.

## Running it

```
cd .ai/proto-stabs/base
PORT=8787 WK_CORPUS=/abs/path/to/corpus node server.mjs
```

- `PORT` — listen port (default `8787`).
- `WK_CORPUS` — corpus directory. Read **live** by `corpus.mjs` on every call (via `process.env.WK_CORPUS`),
  defaults to `./corpus`. A missing dir is fine: list routes return `[]` until a node is created.
- Model auth is local (`~/.local/bin/claude`, Agent SDK, no API key). `node_modules` is symlinked to proto's.
- One node = one `<id>.md` file in the corpus dir (frontmatter edges + body). Machine metadata (marks, trash)
  lives in the `.wk/` sidecar inside the corpus dir.

---

## Model routes (the one door + the prediction bridge)

### POST /structure
The single model verb. New capability = a new schema in the `VERBS` array in `core/verbs.mjs`, **not** new code here.

Request:
```json
{ "verb": "adjudicate", "inputs": ["branch text 1", "branch text 2"], "note": false }
```
- `verb` — a name/mnemonic/key from `VERBS` (default `"distill"`). `inputs` — array of node label strings
  (a bare string is wrapped to a 1-element array).
- `note` — **accepted but currently a NO-OP.** The real `structure()` signature in `core/verbs.mjs` is
  `(verb, inputs)` — only two params; the third arg is silently dropped. The contract preamble's
  "`note:true` → 2-3 sentences" is **not yet implemented in core.** Send it for forward-compat; expect no effect.

Response (this is the REAL shape — the old proto route documented `{result,...}`, which was drift):
```json
{
  "short":   "one-line gist",
  "sections":[ { "label": "The crux", "content": "..." }, { "label": "Reconciliation", "content": "..." } ],
  "results": [ "framing 1", "framing 2" ],
  "suggest": [ { "verb": "premortem", "why": "...", "mnemonic": "pre" } ]
}
```
- `sections[]` — the model-decided named parts (for adjudicate/lens/decompose/meta4/generic verbs).
- `results[]` — **only populated for `verb:"fork"`** (N divergent framings). Empty `[]` otherwise.
- `suggest[]` — 2-4 next-move offers, specific to what the result opened (OFFERS only; the human strikes).
- NOTE: there is no top-level `result` field. Reconcile any front-end still reading `.result` (proto's
  `workshop-00.html` and the stale `wk.mjs` line still do — those are front-ends the stabs replace).

### POST /predict
The prediction bridge. Fast model (haiku). OFFERS fitting next-moves; **never acts** (inviolate #1 / anti-shape #3).

Request: `{ "text": "the thought to predict moves for" }`
Response: `{ "moves": [ { "verb": "distill", "why": "one clause", "mnemonic": "dst" } ] }`
(0-4 moves; only verbs that resolve to a known mnemonic survive.)

### GET /verbs
The shared mnemonic table, so front-ends don't hardcode the verb list.
Response: `{ "verbs": [ { "name":"adjudicate", "mnemonic":"adj", "key":"a", "arity":"nary", "proven":true, "desc":"..." }, ... ] }`

---

## Corpus routes (the persistence layer — backed by real `corpus.mjs` functions)

A **node view** returned by these routes:
```json
{ "id":"slug-ab12", "label":"body text", "kind":"note", "status":"committed",
  "schema":null, "parent":"root-xx", "parents":["root-xx"], "siblingOrder":0,
  "created":"2026-06-07", "bare":false }
```
- `status` is `"committed"` or `"proposal"`. **`proposal` IS the ephemeral/bench layer** — there is no
  separate `ephemeral` status in `corpus.mjs`. (Terminology map below.)
- IDs accept a prefix/substring: routes resolve via `corpus.resolveNode` (exact → startsWith → includes).

### Read / list
Method  Path                       → backed by                Notes
GET     /nodes                     allNodes()                 all nodes
GET     /nodes?status=proposal     allNodes()+filter          filter by status (the bench = proposal nodes)
GET     /nodes?near=text           near(text)                 label substring search (empty `near=` returns all)
GET     /inbox                     inbox()                    all status:proposal nodes awaiting disposition
GET     /nodes/:id                 resolveNode(id)            one node; 404 if absent
GET     /nodes/:id/kids            kids(id)                   children (anything whose parent/parents includes id), in siblingOrder
GET     /nodes/:id/parents         parentsOf(id)              parent nodes
GET     /nodes/:id/siblings        siblings(id)               nodes sharing this node's parent (in siblingOrder)

### Write / dispose
Method  Path                       → backed by                Body / notes
POST    /nodes                     addNode(...)               `{label, parent?, kind?, status?}` → a COMMITTED node (hand-engine note). `label` required.
POST    /proposals                 writeProposal(...)         `{label, parents?[], kind?, schema?}` → ALWAYS a NEW proposal file (create-ephemeral). Never mutates. `label` required.
POST    /nodes/:id/promote         strike(id)                 proposal → committed. The ONLY promotion path. Errors (500) if node is not a proposal.
POST    /nodes/:id/label           editLabel(id,label)        `{label}` → mutate a node's body in place (hand-engine edit).
POST    /nodes/:id/discard         discard(id)                trash to `.wk/trash` (recoverable, never rm). → `{discarded:id}`
DELETE  /nodes/:id                 discard(id)                alias of /discard.

### Marks (the working set / n-ary composition operand; lives in `.wk/marks.json`)
Method  Path        → backed by      Notes
GET     /marks      marks()          `{marks:[id,...]}`
POST    /marks/:id  mark(id)         TOGGLE a node in the set → `{marks:[...]}` (add if absent, remove if present)
DELETE  /marks      clearMarks()     → `{marks:[]}`

---

## Terminology map (contract preamble vocabulary → what corpus.mjs actually calls it)

Contract word            corpus.mjs reality
ephemeral node           a node with `status:"proposal"`  (NOT a distinct kind — full verb grammar applies)
create-ephemeral         `writeProposal()`  →  POST /proposals
promote                  `strike()`         →  POST /nodes/:id/promote
discard                  `discard()`        →  POST /nodes/:id/discard
bench / node queue       `inbox()` (= all proposals); per-node queue ≈ filter kids by status:proposal
marked set (@ operand)   `marks()` / `mark()` in `.wk/marks.json`
note (committed)         `addNode()`        →  POST /nodes
kind                     free-form metadata field on a node ("note", "root", "fork", "merge", "detail"…)
schema                   free-form metadata recording which verb produced a proposal

---

## NOT SUPPORTED by the current corpus layer (do NOT assume these exist)

`core/corpus.mjs` is a flat node graph. The following contract concepts have **no backing function** and
therefore **no route**. Builders implement these in their own front-end state (and may persist them as
ordinary nodes with convention-based `kind`/`schema`/metadata), but the substrate does NOT provide them:

- **Workspaces.** No workspace entity, no `Ctrl-1..9` switching, no per-workspace node scoping. Every node
  lives in the single flat corpus dir. There is no `workspace` field on a node and no route to list/create
  workspaces. (A stab may simulate one with a metadata convention, but that is the stab's invention.)
- **Documents / projection.** No document entity, no `[^id]` reference list, no ordered projection path, no
  document read/write route. `corpus.mjs` has no document storage. A document = "a big note attached to a
  workspace" in the design; the substrate offers no primitive for it.
- **The marker protocol** (`[^id]`, `[>N]`, `[<N]`). Purely a front-end writing-surface concern; the
  substrate stores raw node bodies and does not parse or act on markers.
- **`hoist`** (bounded view op) — a pure front-end view operation; no corpus support and none needed.
- **`merge` as a converge verb** — there is no merge function in corpus. Converge happens via the model
  door (`POST /structure` with an adjudicate/merge schema over marked inputs), then land the result with
  `POST /proposals` and promote it. No dedicated merge route.
- **`note:true` short-output mode on /structure** — accepted in the body but dropped by core (see above).

The single thing that would break the contract is inventing backing logic for any of the above inside the
shared substrate. They are documented gaps, owned by each front-end.
