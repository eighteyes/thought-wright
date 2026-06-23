import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
async function settle(d, ms = 80000) {
  const t0 = Date.now(); let last = ''
  while (Date.now() - t0 < ms) {
    const pending = await d.pg.evaluate(() => document.querySelectorAll('.pending').length)
    const txt = await d.text()
    if (pending === 0 && txt === last) return txt
    last = txt; await d.pg.waitForTimeout(700)
  }
  return await d.text()
}
const flash = d => d.pg.evaluate(() => (document.getElementById('msg')||{}).textContent)
const region = async d => (await d.text()).split('\n').filter(l=>/^(HUMAN|AUGMENT|TREE|BENCH|DOC|PROSE|DOCUMENT)$/.test(l.trim())).join('/')
const curKind = d => d.pg.evaluate(() => (document.querySelector('.node.current .kind')||{}).innerText)
const chips = d => d.pg.evaluate(() => ({ all: document.querySelectorAll('.dbody .chip').length, ref: document.querySelectorAll('.dbody .chip.ref').length, atcaret: document.querySelectorAll('.dbody .chip.atcaret').length, send: document.querySelectorAll('.dbody .chip.send').length }))
const docBody = d => d.pg.evaluate(() => (document.querySelector('.doccol.active .dbody, .dbody')||{}).innerText?.slice(0,260))

const d = await drive('http://localhost:8811/')
await d.press('a'); await d.type('Should remote work be the default for our team?'); await d.press('Enter', 700); await settle(d, 8000)
await d.press('Space', 400); await d.press('f'); await settle(d, 90000)
await d.press('ArrowRight', 300); await d.press('m', 300); await d.press('ArrowDown', 300); await d.press('m', 300)
await d.press('Space', 400); await d.press('j'); await settle(d, 90000)
await d.press('p', 600); await settle(d, 8000)  // crux promoted, current is committed MERGE on TREE
console.log('setup done | region:', await region(d), '| curKind:', await curKind(d), '| flash:', await flash(d))

// We are focused on the just-promoted committed crux node (TREE). Mint ONE doc.
await d.press('D', 400); await d.type('Remote Work Decision'); await d.press('Enter', 700); await settle(d, 5000)
console.log('S6 doc | region:', await region(d), '| flash:', await flash(d))

// After D, current became the doc. Navigate back to the committed crux (TREE) to use as ref source.
await d.press('ArrowLeft', 350)
console.log('after ← | region:', await region(d), '| curKind:', await curKind(d))
let r = await region(d)
// keep moving left/up until on a committed TREE node
for (let i=0;i<3 && !/TREE/.test(await region(d)); i++){ await d.press('ArrowLeft',300) }
console.log('positioned | region:', await region(d), '| curKind:', await curKind(d))

// STEP 6 — insert ref
await d.press('I', 600)
console.log('S6 insertRef | flash:', await flash(d), '| chips:', JSON.stringify(await chips(d)), '| region:', await region(d))
console.log('   docBody:', await docBody(d))
await d.shot(`${SHOTS}/mk-A-verify-6b-insertref.png`)

// STEP 7 — prose: w, type, Tab to chip, Alt+s send
await d.press('w', 500)
console.log('S7 prose mode | region:', await region(d), '| flash:', await flash(d))
await d.type('Informal coordination is the crux. ')
await d.press('Tab', 600)
console.log('S7 after Tab | flash:', await flash(d), '| chips:', JSON.stringify(await chips(d)))
await d.shot(`${SHOTS}/mk-A-verify-7a-prose-chip.png`)
await d.press('Alt+s', 800)
let t = await settle(d, 50000)
console.log('S7 after Alt+s (send block) | flash:', await flash(d), '| chips:', JSON.stringify(await chips(d)))
console.log('   docBody after send:', await docBody(d))
await d.shot(`${SHOTS}/mk-A-verify-7-prose.png`)

console.log('\nERRS:', JSON.stringify(d.errs))
await d.close()
