// smoke-stab-C-fixes.mjs — verify all 6 fixes + spine steps 7-8 still work after edits.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const out = {}
const d = await drive('http://localhost:8813/')

// ---- item 1: favicon 204 (no 404 in console) ----
out.faviconStatus = await d.pg.evaluate(async () => (await fetch('/favicon.ico')).status)

// ---- build a workspace named "ideas" (doc auto-created "# ideas\n") ----
await d.press('g'); await d.type('w', 100); await d.wait(400)
await d.type('ideas'); await d.press('Enter', 600)

// ---- item 3: enter write at header row, type prose -> must NOT jam ----
await d.press('Tab', 300)        // focus DOC, outline, header row selected
await d.press('Enter', 300)      // enter WRITE at row
await d.type('hello doc', 400); await d.wait(500)
out.docBodyAfterType = await d.pg.evaluate(() => document.querySelector('#doc-textarea')?.value)

// ---- item 2: Esc exits WRITE -> docState OUTLINE, textarea blurred ----
await d.press('Escape', 400)
out.docStateAfterEsc = await d.pg.evaluate(() => document.querySelector('#docstate-pill')?.textContent)
out.activeAfterEsc = await d.pg.evaluate(() => document.activeElement?.id || document.activeElement?.tagName)

// verbs act again after Esc: Tab to BENCH and seed a note
await d.press('Tab', 300)        // back to BENCH
await d.press('n', 300)
await d.type('caching seed'); await d.press('Enter', 600)
out.benchAfterNote = await d.pg.evaluate(() => document.querySelector('#bench-count')?.textContent)

// ---- spine step 7: insert node into doc as [^id] guidepost ----
await d.press('i', 600)
out.guidepostsAfterInsert = await d.pg.evaluate(() => document.querySelector('#guide-count')?.textContent)

// ---- item 6 (already-done): f without Space flashes nudge ----
await d.press('f', 300)
out.flashAfterF = await d.pg.evaluate(() => document.querySelector('#flash')?.textContent)

// ---- item 5: prose letter on bench nudges instead of silence ----
await d.press('z', 300)
out.flashAfterZ = await d.pg.evaluate(() => document.querySelector('#flash')?.textContent)

// ---- spine step 8: write prose over a ref line + Backspace-strip the [^id] ----
await d.press('Tab', 300)        // focus DOC, outline
// the [^id] ref line is the last row; move down to it and enter write
await d.press('ArrowDown', 150); await d.press('ArrowDown', 150); await d.press('ArrowDown', 150)
await d.press('\\', 300)          // toggle WRITE (caret at end)
out.docStateWrite = await d.pg.evaluate(() => document.querySelector('#docstate-pill')?.textContent)
// place caret just after the [^id] token and Backspace to strip
const stripped = await d.pg.evaluate(() => {
  const ta = document.querySelector('#doc-textarea')
  const m = ta.value.match(/\[\^[a-zA-Z0-9_-]+\]/)
  if (!m) return { ok:false, reason:'no ref token', val: ta.value }
  const pos = m.index + m[0].length
  ta.focus(); ta.setSelectionRange(pos, pos)
  return { ok:true, before: ta.value }
})
if (stripped.ok) {
  await d.press('Backspace', 400)
  out.docBodyAfterStrip = await d.pg.evaluate(() => document.querySelector('#doc-textarea')?.value)
  out.flashAfterStrip = await d.pg.evaluate(() => document.querySelector('#flash')?.textContent)
} else {
  out.stripFail = stripped
}

console.log(JSON.stringify(out, null, 2))
console.log('ERRS', JSON.stringify(d.errs))
await d.close()
