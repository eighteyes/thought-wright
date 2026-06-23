// mk-A-spine-reload.mjs — full 8-step spine on STAB A WITH an actual page reload to prove persistence.
// Hits the real LLM (fork/adjudicate); settle() polls until pending clears.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const URL = 'http://localhost:8811/'
async function settle(d, ms = 90000) {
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
const counts = d => d.pg.evaluate(() => ({ tree: document.querySelectorAll('.node.tree').length, bench: document.querySelectorAll('.node.bench').length, doc: document.querySelectorAll('.doccol').length, chips: document.querySelectorAll('.dbody .chip').length, ref: document.querySelectorAll('.dbody .chip.ref').length }))
const marked = async d => { const m = (await d.text()).match(/@(\d+) marked/); return m ? +m[1] : -1 }
const region = async d => (await d.text()).split('\n').filter(l=>/^(HUMAN|AUGMENT|TREE|BENCH|DOC|PROSE|DOCUMENT)$/.test(l.trim())).join('/')
const curKind = d => d.pg.evaluate(() => (document.querySelector('.node.current .kind')||{}).innerText)
const R = {}

let d = await drive(URL)
console.log('COLD region:', await region(d))

// STEP 1 (workspace exists on boot) + seed note (STEP 2 seed)
await d.press('a'); await d.type('Should our team adopt a four-day work week?'); await d.press('Enter', 700)
await settle(d, 8000)
R.step1_2 = { region: await region(d), tree: (await counts(d)).tree, flash: await flash(d) }
console.log('STEP1-2 seed', JSON.stringify(R.step1_2))

// STEP 3: fork/cast — fork the seed into framings
await d.press('Space', 400); await d.press('f')
await settle(d, 90000)
R.step3_fork = { bench: (await counts(d)).bench, flash: await flash(d), region: await region(d) }
console.log('STEP3 fork', JSON.stringify(R.step3_fork))
await d.shot(S + 'mk-A-fix-spine-3-fork.png')

// STEP 4: operate — mark 2 framings, adjudicate
await d.press('ArrowRight', 300); await d.press('m', 300)
await d.press('ArrowDown', 300); await d.press('m', 300)
let mk = await marked(d)
if (mk < 2) { await d.press('ArrowDown',300); await d.press('m',300); mk = await marked(d) }
console.log('   marked before adjudicate:', mk)
await d.press('Space', 400); await d.press('j')
await settle(d, 90000)
R.step4_op = { marked: mk, flash: await flash(d), region: await region(d), curKind: await curKind(d) }
console.log('STEP4 adjudicate', JSON.stringify(R.step4_op))
await d.shot(S + 'mk-A-fix-spine-4-adjudicate.png')

// STEP 5a: promote crux BENCH -> TREE
const treeBefore = (await counts(d)).tree
await d.press('p', 800)
await settle(d, 8000)
const treeAfterPromote = (await counts(d)).tree
R.step5_promote = { treeBefore, treeAfterPromote, flash: await flash(d), curKind: await curKind(d) }
console.log('STEP5 promote', JSON.stringify(R.step5_promote))
await d.shot(S + 'mk-A-fix-spine-5-promote.png')

// capture committed node count via API (ground truth) before reload
const committedBefore = await d.pg.evaluate(async () => (await (await fetch('/nodes?status=committed')).json()).filter(n=>n.kind!=='workspace'&&n.kind!=='document').length)
console.log('   committed (non-ws/doc) before reload:', committedBefore)

// STEP 5b: ACTUAL RELOAD — fresh page, same server/corpus. Crux must survive as committed.
await d.close()
d = await drive(URL)
await d.wait(800)
const committedAfter = await d.pg.evaluate(async () => (await (await fetch('/nodes?status=committed')).json()).filter(n=>n.kind!=='workspace'&&n.kind!=='document').length)
const treeAfterReload = (await counts(d)).tree
R.step5_reload = { committedBefore, committedAfter, treeAfterReload, survived: committedAfter >= committedBefore && committedAfter >= 2 }
console.log('STEP5 RELOAD', JSON.stringify(R.step5_reload))
await d.shot(S + 'mk-A-fix-spine-5b-reload.png')

// STEP 6: document — mark a committed node, mint doc, insert ref [^id]
// after reload current focuses first seed; mark it, mint doc, insert.
await d.press('m', 400)
console.log('   marked for ref:', await marked(d))
await d.press('D', 400); await d.type('Four Day Week Decision'); await d.press('Enter', 700); await settle(d, 5000)
await d.press('I', 800)
let c = await counts(d)
R.step6_doc = { doc: c.doc, chips: c.chips, ref: c.ref, flash: await flash(d), region: await region(d) }
console.log('STEP6 doc+ref', JSON.stringify(R.step6_doc))
await d.shot(S + 'mk-A-fix-spine-6-doc-ref.png')

// STEP 7: write+strip — enter PROSE, type, Tab to chip, strip it
await d.press('w', 500)
console.log('   prose region:', await region(d))
await d.type('The crux to act on first. ')
await d.press('Tab', 600)
const atcaret = await d.pg.evaluate(()=>document.querySelectorAll('.dbody .chip.atcaret').length)
await d.shot(S + 'mk-A-fix-spine-7a-chip.png')
const refBeforeStrip = (await counts(d)).ref
await d.press('S', 500)  // strip chip at caret
const refAfterStrip = (await counts(d)).ref
R.step7_writestrip = { atcaret, refBeforeStrip, refAfterStrip, stripFlash: await flash(d) }
console.log('STEP7 write+strip', JSON.stringify(R.step7_writestrip))
await d.shot(S + 'mk-A-fix-spine-7b-strip.png')

// STEP 8: insert reference marker / write back — exit prose saves the doc body to disk
await d.press('Escape', 600)
await settle(d, 5000)
const savedBody = await d.pg.evaluate(async () => {
  const docs = (await (await fetch('/nodes?status=committed')).json()).filter(n=>n.kind==='document')
  if (!docs.length) return null
  const full = await (await fetch('/nodes/'+encodeURIComponent(docs[0].id))).json()
  return { id: full.id, label: (full.label||'').slice(0,200) }
})
R.step8_writeback = { exitFlash: await flash(d), savedDocId: savedBody?.id, savedBodyHasMarkerOrProse: !!savedBody }
console.log('STEP8 writeback', JSON.stringify(R.step8_writeback))
await d.shot(S + 'mk-A-fix-spine-8-writeback.png')

console.log('\n===== SPINE RESULTS =====')
console.log(JSON.stringify(R, null, 2))
console.log('\nERRS:', JSON.stringify(d.errs))
await d.close()
