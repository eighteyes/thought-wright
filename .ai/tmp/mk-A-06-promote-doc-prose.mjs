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
const counts = d => d.pg.evaluate(() => ({ tree: document.querySelectorAll('.node.tree').length, bench: document.querySelectorAll('.node.bench').length, doc: document.querySelectorAll('.doccol').length, curCls: (document.querySelector('.node.current')||{}).className, curLbl: (document.querySelector('.node.current .label')||{}).innerText?.slice(0,40) }))
const regionLine = async d => (await d.text()).split('\n').filter(l=>/^(HUMAN|AUGMENT|TREE|BENCH|DOC)$/.test(l.trim())).join('/')

const d = await drive('http://localhost:8811/')
await d.press('a'); await d.type('Should remote work be the default for our team?'); await d.press('Enter', 700); await settle(d, 8000)
await d.press('Space', 400); await d.press('f'); await settle(d, 90000)
await d.press('ArrowRight', 300); await d.press('m', 300); await d.press('ArrowDown', 300); await d.press('m', 300)
await d.press('Space', 400); await d.press('j'); await settle(d, 90000)
console.log('pre-promote:', JSON.stringify(await counts(d)), 'region:', await regionLine(d))

// STEP 5: promote (p) — BENCH proposal -> TREE committed
const treeBefore = (await counts(d)).tree
await d.press('p', 600)
let t = await settle(d, 8000)
console.log('S5 promote | counts:', JSON.stringify(await counts(d)), '| treeBefore=', treeBefore, '| flash:', await flash(d))
await d.shot(`${SHOTS}/mk-A-verify-5-promote.png`)

// STEP 6: doc (D) — create/move to DOCUMENT column; then hoist a node onto plane
const docBefore = (await counts(d)).doc
await d.press('D', 600)
t = await settle(d, 8000)
console.log('S6a after D | counts:', JSON.stringify(await counts(d)), '| docBefore=', docBefore, '| flash:', await flash(d), '| region:', await regionLine(d))
await d.shot(`${SHOTS}/mk-A-verify-6a-doc.png`)
// hoist a node onto the plane
await d.press('o', 600)
t = await settle(d, 8000)
console.log('S6b after o (hoist) | counts:', JSON.stringify(await counts(d)), '| flash:', await flash(d), '| region:', await regionLine(d))
await d.shot(`${SHOTS}/mk-A-verify-6-hoist.png`)

console.log('\nERRS:', JSON.stringify(d.errs))
console.log('\nFULL TAIL:\n' + (await d.text()).split('\n').filter(l=>l.trim()).slice(-12).join('\n'))
await d.close()
