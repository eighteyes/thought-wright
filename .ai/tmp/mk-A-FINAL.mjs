import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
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
const marked = async d => { const m = (await d.text()).match(/@(\d+) marked/); return m ? +m[1] : -1 }
const region = async d => (await d.text()).split('\n').filter(l=>/^(HUMAN|AUGMENT|TREE|BENCH|DOC|PROSE|DOCUMENT)$/.test(l.trim())).join('/')
const counts = d => d.pg.evaluate(() => ({ tree: document.querySelectorAll('.node.tree').length, bench: document.querySelectorAll('.node.bench').length, doc: document.querySelectorAll('.doccol').length, chips: document.querySelectorAll('.dbody .chip').length, ref: document.querySelectorAll('.dbody .chip.ref').length }))
const curKind = d => d.pg.evaluate(() => (document.querySelector('.node.current .kind')||{}).innerText)
const wsLine = async d => ((await d.text()).match(/ws \d+\/\d+[^\n]*/)||[''])[0]
const docBody = d => d.pg.evaluate(() => (document.querySelector('.doccol.active .dbody, .dbody')||{}).innerText?.slice(0,240))
const R = {}

const d = await drive('http://localhost:8811/')
console.log('COLD region:', await region(d))

// ===== STEP 1: add note =====
await d.press('a'); await d.type('Should remote work be the default for our team?'); await d.press('Enter', 700)
await settle(d, 8000)
R.s1 = { region: await region(d), curKind: await curKind(d), flash: await flash(d) }
console.log('S1', JSON.stringify(R.s1))
await d.shot(`${SHOTS}/mk-A-verify-1-note.png`)

// ===== STEP 2: cross to AUGMENT, run suggested verb 1 (on the note) =====
await d.press('Space', 400); await d.press('1')
let t = await settle(d, 60000)
R.s2 = { flash: await flash(d), bench: (await counts(d)).bench, region: await region(d) }
console.log('S2', JSON.stringify(R.s2))
await d.shot(`${SHOTS}/mk-A-verify-2-verb.png`)

// ===== STEP 3: fork the note into conflicting framings =====
// navigate back to the note (TREE) so fork yields genuine branches; after augment we are HUMAN focused on bench result.
// Move up/left to the original note on the tree:
await d.press('ArrowUp', 300)
console.log('   pre-fork region:', await region(d), 'curKind:', await curKind(d))
await d.press('Space', 400); await d.press('f')
t = await settle(d, 90000)
R.s3 = { flash: await flash(d), bench: (await counts(d)).bench, region: await region(d) }
console.log('S3', JSON.stringify(R.s3))
await d.shot(`${SHOTS}/mk-A-verify-3-fork.png`)

// ===== STEP 4: mark 2 distinct framings, adjudicate =====
await d.press('ArrowRight', 300); await d.press('m', 300)
await d.press('ArrowDown', 300); await d.press('m', 300)
let mk = await marked(d)
if (mk < 2) { await d.press('ArrowDown',300); await d.press('m',300); mk = await marked(d) }
console.log('   marked before adjudicate:', mk)
await d.shot(`${SHOTS}/mk-A-verify-4a-marked.png`)
await d.press('Space', 400); await d.press('j')
t = await settle(d, 90000)
R.s4 = { flash: await flash(d), marked: mk, region: await region(d), curKind: await curKind(d) }
console.log('S4', JSON.stringify(R.s4))
console.log('   crux tail:', t.split('\n').filter(l=>l.trim())[0]?.slice(0,120))
await d.shot(`${SHOTS}/mk-A-verify-4-adjudicate.png`)

// ===== STEP 5: promote the crux BENCH -> TREE =====
const treeBefore = (await counts(d)).tree
await d.press('p', 700)
await settle(d, 8000)
R.s5 = { flash: await flash(d), treeBefore, treeAfter: (await counts(d)).tree, curKind: await curKind(d), region: await region(d) }
console.log('S5', JSON.stringify(R.s5))
await d.shot(`${SHOTS}/mk-A-verify-5-promote.png`)

// ===== STEP 6: MARK the crux (current), mint doc, insert ref -> mints [^id] chip =====
await d.press('m', 400)  // mark the just-promoted crux while it is current
console.log('   marked crux for ref:', await marked(d), 'flash:', await flash(d))
await d.press('D', 400); await d.type('Remote Work Decision'); await d.press('Enter', 700); await settle(d, 5000)
console.log('   doc minted flash:', await flash(d), 'region:', await region(d))
await d.press('I', 700)  // insert ref uses marks set
let c = await counts(d)
R.s6 = { flash: await flash(d), doc: c.doc, chips: c.chips, ref: c.ref, region: await region(d), docBody: await docBody(d) }
console.log('S6', JSON.stringify(R.s6))
await d.shot(`${SHOTS}/mk-A-verify-6-doc-ref.png`)

// ===== STEP 7: prose (w), Tab to chip, Alt+s send block =====
await d.press('w', 500)
console.log('   prose region:', await region(d), 'flash:', await flash(d))
await d.type('Informal coordination is the crux to rebuild. ')
await d.press('Tab', 600)
const atTab = { flash: await flash(d), atcaret: await d.pg.evaluate(()=>document.querySelectorAll('.dbody .chip.atcaret').length) }
console.log('   after Tab:', JSON.stringify(atTab))
await d.shot(`${SHOTS}/mk-A-verify-7a-prose-chip.png`)
await d.press('Alt+s', 800)
t = await settle(d, 60000)
c = await counts(d)
R.s7 = { tabFlash: atTab.flash, atcaret: atTab.atcaret, sendFlash: await flash(d), chips: c.chips, send: await d.pg.evaluate(()=>document.querySelectorAll('.dbody .chip.send').length), docBody: await docBody(d) }
console.log('S7', JSON.stringify(R.s7))
await d.shot(`${SHOTS}/mk-A-verify-7-prose.png`)

// ===== STEP 8: workspace create + switch =====
await d.press('Escape', 400)
R.s8 = { wsBefore: await wsLine(d) }
await d.press('Control+n', 500)
const promptShown = await d.pg.evaluate(() => { const p=document.querySelector('#prompt'); return p?getComputedStyle(p).display:'none' })
await d.type('Counterpoint'); await d.press('Enter', 700); await settle(d, 6000)
R.s8.promptShown = promptShown
R.s8.wsAfterNew = await wsLine(d)
await d.press('Control+1', 600)
R.s8.wsAfterSwitch = await wsLine(d)
R.s8.flash = await flash(d)
console.log('S8', JSON.stringify(R.s8))
await d.shot(`${SHOTS}/mk-A-verify-8-workspace.png`)

console.log('\n===== RESULTS =====')
console.log(JSON.stringify(R, null, 2))
console.log('\nERRS:', JSON.stringify(d.errs))
await d.close()
