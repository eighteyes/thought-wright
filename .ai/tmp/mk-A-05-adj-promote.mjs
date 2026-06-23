import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
async function settle(d, ms = 70000) {
  const t0 = Date.now(); let last = ''
  while (Date.now() - t0 < ms) {
    const pending = await d.pg.evaluate(() => document.querySelectorAll('.pending').length)
    const txt = await d.text()
    if (pending === 0 && txt === last) return txt
    last = txt; await d.pg.waitForTimeout(700)
  }
  return await d.text()
}
const flash = d => d.pg.evaluate(() => { const f = document.querySelector('#flash,.flash'); return f ? f.innerText : null })
const marked = async d => { const m = (await d.text()).match(/@(\d+) marked/); return m ? +m[1] : -1 }
const counts = d => d.pg.evaluate(() => ({ tree: document.querySelectorAll('.node.tree').length, bench: document.querySelectorAll('.node.bench').length, marked: document.querySelectorAll('.node.marked').length, cur: (document.querySelector('.node.current .label')||{}).innerText?.slice(0,50) }))
const trim = t => t.split('\n').filter(l => l.trim()).slice(-8).join('\n')

const d = await drive('http://localhost:8811/')
await d.press('a'); await d.type('Should remote work be the default for our team?'); await d.press('Enter', 700); await settle(d, 8000)
await d.press('Space', 400); await d.press('f'); await settle(d, 90000)
console.log('after fork counts:', JSON.stringify(await counts(d)))

// Now in BENCH region focused on a framing. Navigate siblings with arrows; mark two distinct ones.
// Esc back to HUMAN first (mark is a HUMAN key); fork left us in HUMAN already per prior run.
console.log('mode line:', (await d.text()).split('\n').filter(l=>/HUMAN|AUGMENT/.test(l)).join(' '))
// move into bench / among siblings
await d.press('ArrowRight', 300); console.log('cur after →:', (await counts(d)).cur)
await d.press('m', 300); console.log('marked after m:', await marked(d), '| flash:', await flash(d))
await d.press('ArrowDown', 300); console.log('cur after ↓:', (await counts(d)).cur)
await d.press('m', 300); console.log('marked after 2nd m:', await marked(d), '| flash:', await flash(d))
// if still <2, try ArrowRight/ArrowUp to find another sibling
let mk = await marked(d)
if (mk < 2) { await d.press('ArrowRight',300); await d.press('m',300); mk = await marked(d); console.log('retry → marked:', mk) }
if (mk < 2) { await d.press('ArrowUp',300); await d.press('m',300); mk = await marked(d); console.log('retry ↑ marked:', mk) }
console.log('FINAL marked before adjudicate:', await marked(d))
await d.shot(`${SHOTS}/mk-A-verify-4a-marked.png`)

// STEP 4: adjudicate — cross to AUGMENT then j
await d.press('Space', 400)
await d.press('j')
console.log('adjudicate flash:', await flash(d))
let t = await settle(d, 90000)
console.log('S4 adjudicate | counts:', JSON.stringify(await counts(d)), '| flash:', await flash(d))
console.log('S4 tail:\n' + trim(t))
await d.shot(`${SHOTS}/mk-A-verify-4-adjudicate.png`)

console.log('\nERRS:', JSON.stringify(d.errs))
await d.close()
