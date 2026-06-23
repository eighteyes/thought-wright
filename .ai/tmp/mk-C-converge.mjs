import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const log = (...a) => console.log(...a)

// ---- helpers ----
async function benchRows(d) {
  return await d.pg.evaluate(() => [...document.querySelectorAll('.bench-row')].map(n => ({
    cls: String(n.className).trim(),
    marked: n.innerText.includes('◆'),
    txt: n.innerText.replace(/\s+/g,' ').trim()  // FULL text, no slice
  })))
}
async function markCount(d){ const r=await benchRows(d); return r.filter(x=>x.marked).length }

// robust uppercase M via explicit shift
async function clearMarks(d){
  await d.pg.keyboard.down('Shift'); await d.pg.keyboard.press('KeyM'); await d.pg.keyboard.up('Shift')
  await d.pg.waitForTimeout(300)
}
async function addNote(d, text){
  await d.press('n', 350)
  const act = await d.active()
  if (act?.id !== 'prompt-input') throw new Error('note input did not focus: '+JSON.stringify(act))
  await d.type(text, 200)
  await d.press('Enter', 500)
}
// poll bench until a non-committed (proposal) row appears with a substantive body
async function waitMerge(d, ceilingMs=70000){
  const t0 = Date.now()
  while (Date.now()-t0 < ceilingMs){
    const rows = await benchRows(d)
    const prop = rows.find(r => !r.cls.includes('committed') && !r.cls.includes('out-row'))
    if (prop && prop.txt.length > 60) return { rows, prop, elapsed: Date.now()-t0 }
    await d.pg.waitForTimeout(2000)
  }
  return { rows: await benchRows(d), prop: null, elapsed: Date.now()-t0 }
}

const result = { run1:[], run2:[], errs:[], mClearWorks:null, mergeBody1:null, mergeBody2:null }
const d = await drive('http://localhost:8813/')

// ===== SETUP: one workspace, used for BOTH runs =====
await d.press('g', 150); await d.press('w', 400)
await d.type('converge-test', 200)
await d.press('Enter', 500)
log('workspace created')

// ===== VERIFY M empirically =====
await addNote(d, 'PROBE NODE FOR M TEST')
await d.press('m', 300)
const beforeClear = await markCount(d)
await clearMarks(d)
const afterClear = await markCount(d)
result.mClearWorks = (beforeClear===1 && afterClear===0)
log('M-clear test: marked',beforeClear,'-> after M:',afterClear,'works=',result.mClearWorks)
// discard probe node so it doesn't pollute (x discard)
await d.press('x', 400)
log('probe discarded; rows now:', JSON.stringify(await benchRows(d)))

await d.close()
