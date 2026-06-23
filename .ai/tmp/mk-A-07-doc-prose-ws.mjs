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
const counts = d => d.pg.evaluate(() => ({ tree: document.querySelectorAll('.node.tree').length, bench: document.querySelectorAll('.node.bench').length, doc: document.querySelectorAll('.doccol').length, chips: document.querySelectorAll('.chip,[class*=chip],.guidepost,[class*=guide]').length, prose: !!document.querySelector('.dbody.prose') }))
const region = async d => (await d.text()).split('\n').filter(l=>/^(HUMAN|AUGMENT|TREE|BENCH|DOC)$/.test(l.trim())).join('/')
const wsLine = async d => ((await d.text()).match(/ws \d+\/\d+[^\n]*/)||[''])[0]

const d = await drive('http://localhost:8811/')
await d.press('a'); await d.type('Should remote work be the default for our team?'); await d.press('Enter', 700); await settle(d, 8000)
await d.press('Space', 400); await d.press('f'); await settle(d, 90000)
await d.press('ArrowRight', 300); await d.press('m', 300); await d.press('ArrowDown', 300); await d.press('m', 300)
await d.press('Space', 400); await d.press('j'); await settle(d, 90000)
await d.press('p', 600); await settle(d, 8000)  // promote crux to TREE
console.log('start doc step | counts:', JSON.stringify(await counts(d)))

// STEP 6: create a DOCUMENT (D -> type title -> Enter)
await d.press('D', 400)
console.log('after D active:', JSON.stringify(await d.active()))
await d.type('Remote Work Decision'); await d.press('Enter', 600)
await settle(d, 6000)
console.log('S6 doc | counts:', JSON.stringify(await counts(d)), '| region:', await region(d), '| flash:', await flash(d))
await d.shot(`${SHOTS}/mk-A-verify-6-doc.png`)

// Insert a ref (I) to mint a [^id] chip/guidepost into the doc. Need a node focused as source.
// Navigate to TREE crux node, then I to insert ref into active doc.
await d.press('I', 400)
console.log('after I active:', JSON.stringify(await d.active()), '| flash:', await flash(d))
let t = await settle(d, 6000)
console.log('S6 insert-ref | counts:', JSON.stringify(await counts(d)), '| flash:', await flash(d))
await d.shot(`${SHOTS}/mk-A-verify-6b-insertref.png`)

// STEP 7: prose (w) — write into the doc; type freely; Tab to chip; Alt+s send block
await d.press('w', 400)
console.log('after w | region:', await region(d), '| active:', JSON.stringify(await d.active()), '| prose:', (await counts(d)).prose)
await d.type('The crux is whether informal coordination can be rebuilt. ')
await d.shot(`${SHOTS}/mk-A-verify-7a-prose-typing.png`)
await d.press('Tab', 400)
console.log('after Tab | active:', JSON.stringify(await d.active()), '| flash:', await flash(d))
await d.press('Alt+s', 600)
t = await settle(d, 40000)
console.log('S7 prose | flash:', await flash(d), '| counts:', JSON.stringify(await counts(d)))
await d.shot(`${SHOTS}/mk-A-verify-7-prose.png`)
console.log('S7 doc tail:\n' + (await d.text()).split('\n').filter(l=>l.trim()).slice(-10).join('\n'))

// STEP 8: workspace — Esc out of prose, Ctrl+n new workspace
await d.press('Escape', 300)
console.log('ws before:', await wsLine(d))
await d.press('Control+n', 500)
console.log('S8 ws after Ctrl+n:', await wsLine(d), '| region:', await region(d))
await d.shot(`${SHOTS}/mk-A-verify-8-workspace.png`)
// switch back to ws1
await d.press('Control+1', 400)
console.log('S8 after Ctrl+1:', await wsLine(d))

console.log('\nERRS:', JSON.stringify(d.errs))
await d.close()
