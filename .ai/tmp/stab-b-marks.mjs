// stab-b-marks.mjs — verify marks register on workbench nodes and adjudicate consumes exactly 2.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const URL = 'http://localhost:8812/'
const log = (...a)=>console.log(...a)
const d = await drive(URL)

// fresh marks
await d.press('C', 400)
// two notes
await d.press('n', 300); await d.type('claim X strong', 200); await d.press('Enter', 700)
await d.press('n', 300); await d.type('claim Y strong', 200); await d.press('Enter', 700)
// mark focused (Y), up, mark (X)
await d.press('m', 500)
let marks = await d.pg.evaluate(()=>fetch('/marks').then(r=>r.json()))
log('after 1st mark, server marks:', marks.marks.length)
await d.press('ArrowUp', 300)
await d.press('m', 500)
marks = await d.pg.evaluate(()=>fetch('/marks').then(r=>r.json()))
log('after 2nd mark, server marks:', marks.marks.length)
let t = await d.text()
log('mark strip text:', (t.match(/@[^\n]*/)||['?'])[0].slice(0,100))
// front-end S.marks
const sm = await d.pg.evaluate(()=>window.__S? window.__S.marks.length : 'no-window-S')
log('front-end marks (if exposed):', sm)
log('ERRS', d.errs)
await d.close()
