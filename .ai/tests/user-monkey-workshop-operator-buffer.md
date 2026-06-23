# user-monkey — workshop operator buffer (localhost:3334)
Subject: option-c-operator-buffer.html served at http://localhost:3334
Tested: 2026-06-11

---

## Gap 1 — `w` is a dead key

**Tried:** press `w` in HUMAN mode  
**Expected:** "write doc" — whatever that means, something happens  
**Happened:** nothing. No flash, no feedback, no state change.  
**Contract violated:** help advertises a key that has no handler  
**Code:** grep for `e.key === 'w'` — absent. Help row at line ~567 says `w — write doc`.

---

## Gap 2 — Arrow direction is backwards relative to pane layout

**Tried:** press `←` to go to the bench (left pane visually)  
**Expected:** focus moves to the left pane (bench)  
**Happened:** focus moves to the DOC pane (the RIGHT pane)  
**Contract violated:** spatial mapping. Left arrow → left pane is the baseline assumption.  
**Code:** line 1290–1294: `ArrowLeft → activePan = 'doc'`, `ArrowRight → activePan = 'bench'`. Inverted.

---

## Gap 3 — `lastSuggest` is captured, never shown

**Tried:** fire any verb (e.g. `gap` on a node), then press Space to enter AUGMENT again  
**Expected:** the "predicted" section updates to reflect what the model actually suggested  
**Happened:** "predicted" shows the same static VERB_DESC list regardless of what the model returned  
**Contract violated:** "predicted" label implies it changes with context. It doesn't.  
**Code:** `lastSuggest` is populated at line 1121 but `renderModal()` (line 893) builds the predicted panel from `contextualVerbs()` — it never reads `lastSuggest`.

---

## Gap 4 — Model-suggested verbs can't be typed (not in VERB_DESC)

**Tried:** after a `gap` verb fires, model suggests `temporal`, `antagonist`, `first-principles`; user enters AUGMENT and types `temporal`  
**Expected:** verb fires  
**Happened:** `flash('no verb: temporal')` — these verbs don't exist in VERB_DESC  
**Contract violated:** the model suggests verbs that the tool cannot execute  
**Code:** `VERB_DESC` (line 806) has no `temporal`/`antagonist`/`first-principles`. The match loop at line 1234 flashes "no verb" for unknown prefixes.

---

## Gap 5 — `n` with no node focused fails silently

**Tried:** press `n` when bench is empty or nothing is focused  
**Expected:** either a new root node appears, or a flash says "focus a node first"  
**Happened:** nothing visible — `noteMode` is set then immediately unset, overlay stays hidden  
**Contract violated:** silent failure with no feedback  
**Code:** line 965–966: `if (!n) { noteMode = false; overlay.classList.add('hidden'); }` — no flash.

---

## Gap 6 — `z` / `Z` undo/redo work but aren't in help

**Tried:** press `z` to undo  
**Expected:** undo fires (it does), but a new user would never discover this  
**Happened:** undo works; help says nothing about it  
**Contract violated:** help is incomplete — a non-obvious power feature is invisible  
**Code:** lines 1443–1444 wire `z`/`Z`; help rows at line ~555 have no entry for them.

---

## Gap 7 — Committed nodes have no delete path

**Tried:** navigate to any committed node, look for a way to remove it  
**Expected:** some key deletes it (backspace, d, x — anything)  
**Happened:** `x` only works on `◇ ephemeral` nodes. Committed nodes are permanent. No flash to explain this.  
**Contract violated:** delete symmetry — you can create committed nodes (via promote or note), but you cannot remove them  
**Code:** `x` handler (line ~1393) checks `n.status === 'ephemeral'` and flashes `x: focus an ephemeral (◇) to discard` for anything else. No general delete path exists.

---

## Gap 8 — "5 nodes · 2 eph" — "eph" undefined on cold load

**Tried:** read the bench stats on first open  
**Expected:** understand what I'm looking at  
**Happened:** "eph" is unexplained — it's the first text a user reads, and it requires prior knowledge that eph = ephemeral = model output awaiting promotion  
**Contract violated:** terminology not defined at point of use  
**Code:** line 760 renders `${eph} eph` with no expansion.

---

## Repeat test commands

```bash
# Verify server up
curl -s http://localhost:3334 | grep -o '<title>[^<]*</title>'

# Verify LLM path
curl -s -X POST http://localhost:3334/structure \
  -H 'content-type: application/json' \
  -d '{"verb":"gap","inputs":["test"]}' | python3 -c "import sys,json; d=json.load(sys.stdin); print('ok:', bool(d.get('short')))"

# Verify w has no handler
grep "e\.key === 'w'" .ai/brainstorm/option-c-operator-buffer.html || echo "GAP: no w handler"

# Verify lastSuggest unused in renderModal
grep "lastSuggest" .ai/brainstorm/option-c-operator-buffer.html
```

---

## Fix priority

1. Arrow direction inversion (Gap 2) — 1 line, high confusion
2. `w` dead key (Gap 1) — either implement or remove from help
3. `z`/`Z` missing from help (Gap 6) — 2 help rows
4. `n` silent fail (Gap 5) — add flash
5. No delete for committed nodes (Gap 7) — add Backspace handler
6. `lastSuggest` unused (Gap 3) — wire into renderModal predicted section
7. Model verbs not in VERB_DESC (Gap 4) — depends on Gap 3 fix
8. "eph" unexplained (Gap 8) — expand abbreviation in stats line
