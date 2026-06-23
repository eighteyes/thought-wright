# User-Monkey — Workshop web UI (option-c-operator-buffer.html)

Naive-user walk driving REAL browser keystrokes via playwright-core (chromium) against http://localhost:3334.
Repeatable scripts: `.ai/tmp/user-monkey.cjs` (full walk) and `.ai/tmp/user-monkey-2.cjs` (recent features).
Run: `cd .ai/proto && PLAYWRIGHT_BROWSERS_PATH=$HOME/Library/Caches/ms-playwright node ../tmp/user-monkey.cjs`

Date: 2026-06-16. Server must be running on 3334.

## Worked as labeled (verified live, zero console errors)
- Idle hint, `?` help toggle (open/close), ↑↓ nav, `m` mark + `m` unmark (toggle holds).
- `,` collapse (shows `▸N` + flash) / `.` expand (`▾`).
- `Space` → AUGMENT palette lists all verbs incl. `inv`; typing `inv` narrows; `Esc` exits.
- `e` edit panel has the tags field; typing `#monkey-test #zeta` + ⌘Enter persists to node.tags (detail shows them).
- `Tab` pane switch; `p` promote ◇→●, `P` demote ●→◇, `x` remove ◇ — full cycle.
- `:` add verb `reframe, rfr, recast in a new frame` → saved, appears as `rfr` in palette.
- `:` the broken way (`invert, turn this phrase around`) → correctly rejected: "shorthand too long — keep it ≤8 chars".
- `t` collect by tag (bench filters to matching nodes, trail names the tag), `t` again clears; `T` picker narrows + collects; `Esc` clears.
- Doc harvest (⌘Enter in doc) → new bench node + `[^` marker in the doc.

## Gaps found

### GAP 1 — firing a verb does not move focus to the result  [OPEN — design call]
- **Tried:** focus a node, `Space`, type `dst`, `Enter`; wait for result.
- **Expected:** to see / land on what I just made.
- **Happened:** bench grew by one, but focus stayed on the source node. The result is buried among siblings with no cue. Navigating down landed me on a *pre-existing* ephemeral, which I then promoted/removed by mistake — I acted on the wrong node because I couldn't tell which was new.
- **Contract violated:** feedback / discoverability. Tension with the inviolate "machine doesn't move focus / human navigates freely" — but the user *deliberately* fired the verb, so landing on the result is arguably expected feedback, not an interruption. **Needs your decision.**
- **Cause:** `execVerb` pushes the result node(s) but never sets `focusIdx` to the first result.

### GAP 2 — tag-filter trail leaked hoist labels  [FIXED]
- **Tried:** tag two nodes, press `t`.
- **Happened:** trail read `#alpha · 2 nodes · t/T cycle · Esc clear /subtree u = exit hoist` — the hoist-only `/subtree` and `u = exit hoist` bled into the tag view.
- **Contract violated:** labeling.
- **Cause:** the hoist-trail bar had static `/subtree` + `u = exit hoist` spans; tag mode only overwrote the crumb.
- **Fix:** gave the spans IDs (`trailIcon/trailSuffix/trailHint`); `renderBench` now sets ALL labels per-mode. Verified: trail reads `# beta · 1 node · t / T cycle · Esc clear`.

### GAP 3 — flash lingers after an unrelated keypress  [MINOR / OPEN]
- **Tried:** press `q` (unbound) shortly after an edit-save.
- **Happened:** the `q` was correctly silent, but the previous "saved" flash was still on screen, reading as if `q` did something.
- **Contract:** feedback freshness. Low severity (timing); flashes clear on their own timer. Optional: clear/replace flash on any handled keypress.
