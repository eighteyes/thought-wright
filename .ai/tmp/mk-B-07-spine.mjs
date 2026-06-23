import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const log = (lbl) => d.text().then(t => console.log(`\n=== ${lbl} ===\n` + t))
async function settle(maxMs = 70000) {
  const start = Date.now(); let prev=''; let stable=0
  while (Date.now() - start < maxMs) {
    const t = await d.text()
    if (t === prev) { stable++; if (stable >= 2 && !/pending|…|fork…|cast…|distill…/i.test(t)) return t }
    else stable = 0
    prev = t; await d.wait(2000)
  }
  return await d.text()
}
// read cursor row text from .row.cur
async function curRow(){ return await d.pg.evaluate(()=>{ const e=document.querySelector('.row.cur'); return e?e.innerText.replace(/\s+/g,' ').slice(0,80):null }) }

// STEP 2 seed
await d.press('n'); await d.type('birds are dinosaurs'); await d.press('Enter')
console.log('SEEDED. cur:', await curRow())

// STEP 3 fork
await d.press('Space'); await d.press('f'); await settle()
console.log('FORKED. bench head:\n' + (await d.text()).split('\n').slice(6,12).join('\n'))
console.log('cur after fork:', await curRow())
await d.shot(SH+'mk-B-spine-forked.png')

// STEP 4 navigate to an angle (down past seed into a child) and operate (distill)
await d.press('ArrowDown'); console.log('cur +1:', await curRow())
await d.press('ArrowDown'); console.log('cur +2:', await curRow())
// operate: distill the selected angle
await d.press('Space'); await d.press('t'); await settle()
console.log('\n=== AFTER DISTILL ===\n' + (await d.text()).split('\n').slice(6,20).join('\n'))
console.log('cur after distill:', await curRow())
await d.shot(SH+'mk-B-spine-distilled.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
