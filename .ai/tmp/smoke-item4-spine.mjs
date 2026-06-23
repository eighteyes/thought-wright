// smoke-item4-spine.mjs — item 4 cold hint wording + spine step 5 (promote survives reload).
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const out = {}
const d = await drive('http://localhost:8813/')

// ---- item 4: COLD no-document state — title/foot must point at backslash, not D ----
out.coldTitle = await d.pg.evaluate(() => document.querySelector('#doc-title')?.textContent)
out.coldFootHint = await d.pg.evaluate(() => document.querySelector('#doc-hint')?.textContent)
// Tab into the empty DOC pane (still no workspace -> no doc) and re-read title
await d.press('Tab', 300)
out.coldTitleDocFocus = await d.pg.evaluate(() => document.querySelector('#doc-title')?.textContent)
out.coldFootHintDocFocus = await d.pg.evaluate(() => document.querySelector('#doc-hint')?.textContent)
await d.press('Tab', 300) // back to bench

// ---- spine step 5: seed -> promote survives reload ----
await d.press('g'); await d.type('w', 100); await d.wait(400)
await d.type('persist'); await d.press('Enter', 600)
await d.press('n', 300); await d.type('survive me'); await d.press('Enter', 600)
// the note is committed already (●). Check bench, then reload and confirm it survives.
out.benchBeforeReload = await d.pg.evaluate(() => document.querySelector('#bench-count')?.textContent)
await d.pg.reload({ waitUntil:'load' }); await d.wait(600)
// after reload, switch to ws 1 (g 1) to land on the workspace
await d.press('g'); await d.press('1', 600)
out.benchAfterReload = await d.pg.evaluate(() => document.querySelector('#bench-count')?.textContent)

console.log(JSON.stringify(out, null, 2))
console.log('ERRS', JSON.stringify(d.errs))
await d.close()
