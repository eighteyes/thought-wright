import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8814/')
const rows = () => d.pg.evaluate(()=>[...document.querySelectorAll('.bench-row')].map(r=>({cls:r.className.replace('bench-row','').trim(), t:r.innerText.replace(/\n/g,' ').slice(0,30)})))

// fresh ws + 3 plain notes (no fork, no hoist — clean)
await d.press('g'); await d.press('w'); await d.wait(300)
await d.type('discard test'); await d.press('Enter'); await d.wait(400)
for (const txt of ['alpha note','beta note','gamma note']) {
  await d.press('n'); await d.wait(200); await d.type(txt); await d.press('Enter'); await d.wait(300)
}
console.log('=== 3 notes, no hoist, no fork ===')
console.table(await rows())
const before = (await rows()).length

// select middle node and discard ONE
await d.press('ArrowDown'); await d.wait(150)
const sel = await d.pg.evaluate(()=>(document.querySelector('.bench-row.sel')||{}).innerText?.replace(/\n/g,' ').slice(0,30))
console.log('selected to discard:', sel)
await d.press('x'); await d.wait(500)
const after = await rows()
console.log('=== after single x ===')
console.table(after)
console.log(`COUNT: ${before} -> ${after.length}  (expect -1 = ${before-1})`)
console.log('discard removed exactly 1?', after.length === before-1)
console.log('CONSOLE ERRORS:', d.errs)
await d.close()
