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
const flash = d => d.pg.evaluate(() => { const f = document.querySelector('#flash,.flash'); return f ? f.innerText : null })
const counts = d => d.pg.evaluate(() => ({ tree: document.querySelectorAll('.node.tree').length, bench: document.querySelectorAll('.node.bench').length, doc: document.querySelectorAll('.doccol').length, chips: document.querySelectorAll('.dbody .chip, .dbody [class*=chip], .doccol [class*=chip]').length, prose: !!document.querySelector('.dbody.prose'), curKind: (document.querySelector('.node.current .kind')||{}).innerText }))
const active = d => d.active()
const region = async d => (await d.text()).split('\n').filter(l=>/^(HUMAN|AUGMENT|TREE|BENCH|DOC|PROSE|DOCUMENT)$/.test(l.trim())).join('/')
const wsLine = async d => ((await d.text()).match(/ws \d+\/\d+[^\n]*/)||[''])[0]
const docBody = d => d.pg.evaluate(() => (document.querySelector('.dbody')||{}).innerText?.slice(0,200))

const d = await drive('http://localhost:8811/')
await d.press('a'); await d.type('Should remote work be the default for our team?'); await d.press('Enter', 700); await settle(d, 8000)
await d.press('Space', 400); await d.press('f'); await settle(d, 90000)
await d.press('ArrowRight', 300); await d.press('m', 300); await d.press('ArrowDown', 300); await d.press('m', 300)
await d.press('Space', 400); await d.press('j'); await settle(d, 90000)
await d.press('p', 600); await settle(d, 8000)
console.log('=== setup done. counts:', JSON.stringify(await counts(d)))

// Create doc
await d.press('D', 400); await d.type('Remote Work Decision'); await d.press('Enter', 700); await settle(d, 6000)
console.log('S6 doc made | counts:', JSON.stringify(await counts(d)), '| region:', await region(d))
await d.shot(`${SHOTS}/mk-A-verify-6-doc.png`)

// Navigate to a committed TREE node, then I to insert ref (mint chip)
// After doc creation region=doc; move Left back to tree
await d.press('ArrowLeft', 300); await d.press('ArrowLeft', 300)
console.log('after ←← | region:', await region(d), '| curKind:', (await counts(d)).curKind)
// ensure we are on a committed tree node (not a bench proposal). If region not tree, try ArrowUp
let r = await region(d)
if (!/TREE/.test(r)) { await d.press('ArrowUp', 300); console.log('nudge up region:', await region(d)) }
await d.press('I', 500)
console.log('S6 insert-ref | flash:', await flash(d), '| chips:', (await counts(d)).chips, '| docBody:', await docBody(d))
await d.shot(`${SHOTS}/mk-A-verify-6b-insertref.png`)

// STEP 7 prose: w to write, type, Tab to chip, Alt+s send
await d.press('w', 400)
console.log('S7 prose region:', await region(d), '| prose:', (await counts(d)).prose)
await d.type('The crux is whether informal coordination can be rebuilt remotely. ')
await d.press('Tab', 500)
console.log('S7 after Tab | flash:', await flash(d))
await d.shot(`${SHOTS}/mk-A-verify-7a-prose-chip.png`)
await d.press('Alt+s', 600)
let t = await settle(d, 50000)
console.log('S7 after Alt+s | flash:', await flash(d), '| docBody:', await docBody(d))
await d.shot(`${SHOTS}/mk-A-verify-7-prose.png`)

// STEP 8 workspace: Esc out, Ctrl+n -> prompt -> name -> Enter
await d.press('Escape', 400)
console.log('S8 ws before:', await wsLine(d), '| region:', await region(d))
await d.press('Control+n', 500)
console.log('S8 after Ctrl+n active:', JSON.stringify(await active(d)), '| flash:', await flash(d))
const promptShown = await d.pg.evaluate(() => { const p = document.querySelector('#prompt'); return p ? getComputedStyle(p).display + ' q=' + (document.querySelector('#promptq')||{}).innerText : 'no #prompt' })
console.log('S8 prompt state:', promptShown)
await d.type('Counterpoint'); await d.press('Enter', 700)
await settle(d, 6000)
console.log('S8 ws after new:', await wsLine(d), '| flash:', await flash(d))
await d.shot(`${SHOTS}/mk-A-verify-8-workspace.png`)
await d.press('Control+1', 500)
console.log('S8 after Ctrl+1 switch back:', await wsLine(d), '| flash:', await flash(d))

console.log('\nERRS:', JSON.stringify(d.errs))
await d.close()
