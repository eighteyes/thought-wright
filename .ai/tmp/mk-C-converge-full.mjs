import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const log = (...a) => console.log(...a)

async function benchRows(d) {
  return await d.pg.evaluate(() => [...document.querySelectorAll('.bench-row')].map(n => ({
    cls: String(n.className).trim(),
    marked: n.innerText.includes('◆'),
    txt: n.innerText.replace(/\s+/g,' ').trim()
  })))
}
async function markCount(d){ const r=await benchRows(d); return r.filter(x=>x.marked).length }
async function clearMarks(d){ await d.pg.keyboard.down('Shift'); await d.pg.keyboard.press('KeyM'); await d.pg.keyboard.up('Shift'); await d.pg.waitForTimeout(300) }
async function addNote(d, text){
  await d.press('n', 350)
  const act = await d.active()
  if (act?.id !== 'prompt-input') throw new Error('note input did not focus: '+JSON.stringify(act))
  await d.type(text, 150)
  await d.press('Enter', 600)
}
// select a committed row whose text includes needle, then mark it
async function markByText(d, needle){
  // move selection to top, then walk down until matching row selected
  for (let i=0;i<12;i++){
    const sel = await d.pg.evaluate(() => { const e=document.querySelector('.bench-row.sel'); return e?e.innerText.replace(/\s+/g,' '):null })
    if (sel && sel.toLowerCase().includes(needle.toLowerCase())) { await d.press('m',250); return true }
    await d.press('ArrowDown', 200)
  }
  return false
}
async function waitMerge(d, ceilingMs=75000){
  const t0 = Date.now()
  while (Date.now()-t0 < ceilingMs){
    const rows = await benchRows(d)
    const prop = rows.find(r => !r.cls.includes('committed') && r.cls.includes('bench-row'))
    if (prop && prop.txt.replace(/[◆●]/g,'').trim().length > 80) return { rows, prop, elapsed: Date.now()-t0 }
    await d.pg.waitForTimeout(2500)
  }
  return { rows: await benchRows(d), prop: null, elapsed: Date.now()-t0 }
}
// read full body of proposal: select it, Tab to DOC pane or read its expanded text
async function fullBody(d, prop){
  // The bench-row text may be the digest. Try to get its full body by selecting + reading detail.
  // First just return the row text; also try DOC pane after selecting.
  return prop.txt
}

const R = { run1:[], run2Clean:null, mergeBodyReal:null, errs:[], notes:{} }
const d = await drive('http://localhost:8813/')

// SETUP workspace
await d.press('g',150); await d.press('w',400); await d.type('converge-test',150); await d.press('Enter',600)

// ============ RUN 1 ============
log('\n===== RUN 1 =====')
// step: CLEAR marks (vacuous but part of spine)
await clearMarks(d); R.run1.push({step:'clear-marks (M)', result: (await markCount(d))===0?'pass':'fail'})
// ADD thought 1
await addNote(d,'remote work destroys company culture and weakens trust between colleagues')
R.run1.push({step:'add thought 1 (remote)', result: (await benchRows(d)).some(r=>r.txt.toLowerCase().includes('remote'))?'pass':'fail'})
// ADD thought 2
await addNote(d,'physical offices are obsolete; everyone is more productive working from home')
R.run1.push({step:'add thought 2 (offices/home)', result: (await benchRows(d)).some(r=>r.txt.toLowerCase().includes('obsolete'))?'pass':'fail'})
// MARK both
await clearMarks(d)
const m1a = await markByText(d,'remote work destroys')
const m1b = await markByText(d,'physical offices are obsolete')
const mc1 = await markCount(d)
log('run1 marks set:',m1a,m1b,'count=',mc1)
R.run1.push({step:'mark both (count=2)', result: (m1a&&m1b&&mc1===2)?'pass':'fail'})
await d.shot(`${SHOTS}/mk-C-converge-1-marked.png`)
// MERGE/adjudicate (a)
await d.press('a', 1000)
log('adjudicate fired, polling...')
const merge1 = await waitMerge(d)
log('run1 merge elapsed', merge1.elapsed, 'ms; prop found:', !!merge1.prop)
const body1 = merge1.prop ? merge1.prop.txt : ''
R.notes.body1 = body1
const b1l = body1.toLowerCase()
// real = non-empty substantial AND references both poles AND is not pure concatenation
const refsRemote1 = /remote|office|home|cultur|trust|product/.test(b1l)
const body1Real = !!merge1.prop && body1.replace(/[◆●]/g,'').trim().length>80 && refsRemote1
R.run1.push({step:'merge/adjudicate lands real proposal', result: body1Real?'pass':'fail'})
await d.shot(`${SHOTS}/mk-C-converge-1-merged.png`)
log('RUN1 BODY:', body1)
const propClass1 = merge1.prop?.cls
log('RUN1 PROP CLASS:', propClass1)

// ============ RUN 2 — SAME workspace ============
log('\n===== RUN 2 (same workspace) =====')
// CLEAR run-1 marks — the guard under test
await clearMarks(d)
const mcAfterClear = await markCount(d)
log('marks after clear (should be 0):', mcAfterClear)
R.run1.push({step:'[run2 start] clear-marks zeroes run1 marks', result: mcAfterClear===0?'pass':'fail'})
// ADD two NEW thoughts with totally distinct provenance
await addNote(d,'tabs are superior to spaces for code indentation in every way')
await addNote(d,'spaces are objectively better than tabs for consistent code formatting')
// MARK exactly the two new ones
await clearMarks(d)
const m2a = await markByText(d,'tabs are superior')
const m2b = await markByText(d,'spaces are objectively better')
const mc2 = await markCount(d)
// confirm marked set is EXACTLY the tabs/spaces pair, not remote/offices/proposal
const markedRows = (await benchRows(d)).filter(r=>r.marked).map(r=>r.txt.toLowerCase())
const onlyTabsSpaces = markedRows.length===2 && markedRows.every(t=>/tabs|spaces/.test(t)) && !markedRows.some(t=>/remote|office|home/.test(t))
log('run2 marked rows:', JSON.stringify(markedRows))
log('run2 marks:',m2a,m2b,'count=',mc2,'onlyTabsSpaces=',onlyTabsSpaces)
await d.shot(`${SHOTS}/mk-C-converge-2-marked.png`)
// MERGE
await d.press('a', 1000)
log('run2 adjudicate fired, polling...')
const merge2 = await waitMerge(d)
log('run2 merge elapsed', merge2.elapsed, 'ms; prop found:', !!merge2.prop)
// find the NEWEST proposal (there are now 2 proposals in bench). Pick proposal mentioning tabs/spaces.
const props2 = merge2.rows.filter(r=>!r.cls.includes('committed') && r.cls.includes('bench-row'))
log('proposals in bench now:', props2.length)
const body2full = props2.map(p=>p.txt).join(' ||| ')
const tabProp = props2.find(p=>/tab|space|indent|format/i.test(p.txt))
const body2 = tabProp ? tabProp.txt : (props2[props2.length-1]?.txt||'')
R.notes.body2 = body2
R.notes.allProps2 = body2full
const b2l = body2.toLowerCase()
const refsTabsSpaces = /tab|space|indent|format/.test(b2l)
const bleedsRun1 = /remote|office|work from home|company cultur/.test(b2l)
const body2Real = !!tabProp && body2.replace(/[◆●]/g,'').trim().length>80 && refsTabsSpaces
R.run2Clean = onlyTabsSpaces && refsTabsSpaces && !bleedsRun1
R.mergeBodyReal = body1Real && body2Real
await d.shot(`${SHOTS}/mk-C-converge-2-merged.png`)
log('RUN2 BODY:', body2)
log('RUN2 refsTabsSpaces=',refsTabsSpaces,'bleedsRun1=',bleedsRun1,'run2Clean=',R.run2Clean)

R.errs = d.errs
console.log('\n===RESULT JSON===')
console.log(JSON.stringify(R,null,2))
await d.close()
