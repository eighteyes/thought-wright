import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.wait(150); await d.press('1'); await d.wait(400)

const rows = () => d.pg.evaluate(() => [...document.querySelectorAll('.bench-row')].map(r => ({
  cls: r.className.trim(), txt: r.innerText.replace(/\n/g,' ').slice(0,45)
})))

console.log('=== rows before promote ===')
console.table(await rows())

// select the distill proposal node (it's a ◦). ArrowDown to first proposal.
await d.press('ArrowDown'); await d.press('ArrowDown'); await d.wait(300)
const sel = await d.pg.evaluate(()=>(document.querySelector('.bench-row.sel')||{}).innerText?.slice(0,50))
console.log('selected to promote:', sel)
await d.shot(SHOTS + 'mk-C-before-promote.png')

console.log('\n### PROMOTE: p')
await d.press('p'); await d.wait(800)
console.log('footer after p:', (await d.text()).split('\n').slice(0,2).join(' '))
console.log('=== rows after promote ===')
console.table(await rows())
await d.shot(SHOTS + 'mk-C-after-promote.png')

console.log('\n### RELOAD (page reload — same server/corpus) ===')
await d.pg.reload({ waitUntil:'load' }); await d.wait(800)
await d.press('g'); await d.wait(150); await d.press('1'); await d.wait(500)
console.log('=== rows after reload ===')
console.table(await rows())
console.log('FULL TEXT after reload:')
console.log(await d.text())
await d.shot(SHOTS + 'mk-C-after-reload.png')
console.log('CONSOLE ERRORS:', d.errs)
await d.close()
