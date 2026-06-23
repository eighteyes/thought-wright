// mk-B-spine-kbd.mjs — PURE-KEYBOARD cold-user drive of stab-B (S is not on window; navigate via arrows + DOM read).
// One line: walks the 8-step spine by keystroke only, reading the .row.cur DOM node for cursor position, polling server for model proposals.
// Responsibilities: verify spine 7 (insert ref marker into doc) + 8 (write+strip) which the prior eval-based drive mis-measured.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const BASE = 'http://localhost:8812/'
const all = async () => (await (await fetch(BASE + 'nodes')).json())
const node = async id => (await (await fetch(BASE + 'nodes/' + id)).json())
const proposals = async () => (await (await fetch(BASE + 'nodes?status=proposal')).json())
async function poll(fn, ms = 120000, step = 1500) { const t0=Date.now(); while(Date.now()-t0<ms){ if(await fn())return true; await new Promise(r=>setTimeout(r,step)); } return false }

const d = await drive(BASE)
// read the current cursor row's visible body text
const curRow = async () => d.pg.evaluate(() => { const c=document.querySelector('#bench .row.cur .body'); return c?c.innerText.trim():null })
const rowCount = async () => d.pg.evaluate(() => document.querySelectorAll('#bench .row').length)
// navigate cursor to a row whose body matches substr, by walking arrows (max N steps)
async function navTo(substr) {
  for (let i = 0; i < 40; i++) {
    const t = await curRow(); if (t && t.toLowerCase().includes(substr.toLowerCase())) return true
    await d.press('ArrowDown', 120)
    // if we hit bottom (text didn't change), walk back up
  }
  // try from top
  for (let i = 0; i < 40; i++) { await d.press('ArrowUp', 80) }
  for (let i = 0; i < 60; i++) {
    const t = await curRow(); if (t && t.toLowerCase().includes(substr.toLowerCase())) return true
    await d.press('ArrowDown', 80)
  }
  return false
}
const out = {}
try {
  // STEP 6: mint doc (need it before insert)
  await d.press('n'); await d.type('ref target alpha'); await d.press('Enter', 600)
  await d.press('N'); await d.type('marker memo'); await d.press('Enter', 800)
  let doc = (await all()).find(n => n.kind==='document' && /marker memo/i.test(n.label))
  out.doc = { id: doc?.id, label: doc?.label }

  // STEP 7: navigate cursor onto the seed node, insert ref into doc with i
  const navOk = await navTo('ref target alpha')
  out.navToSeed = navOk
  out.curRowAtInsert = await curRow()
  await d.press('i', 700) // insert→doc
  out.insertToast = await d.pg.evaluate(() => document.querySelector('#toast')?.innerText || null)
  doc = await node(doc.id)
  out.docLabelAfterInsert = doc.label
  out.s7_refmarker_ok = /\[\^/.test(doc.label || '')
  await d.shot(`${SHOTS}/mk-B-fix-6-refmarker.png`)

  // STEP 8: Enter → WRITE-NORMAL, ] to a marker, x strip
  await d.press('Enter', 500) // enterWrite
  out.writeMode = await d.pg.evaluate(() => document.querySelector('#modetag')?.textContent.trim())
  // count ref chips rendered in the write pane before strip
  const chipsBefore = await d.pg.evaluate(() => document.querySelectorAll('#write .chip').length)
  await d.press(']', 300) // marker motion to chip
  await d.press('x', 700) // strip ref
  out.stripToast = await d.pg.evaluate(() => document.querySelector('#toast')?.innerText || null)
  const chipsAfter = await d.pg.evaluate(() => document.querySelectorAll('#write .chip').length)
  const docAfterStrip = await node(doc.id)
  out.docLabelAfterStrip = docAfterStrip.label
  out.chipsBefore = chipsBefore; out.chipsAfter = chipsAfter
  // strip success = WRITE mode entered AND ref removed from persisted doc label
  out.s8_writestrip_ok = (out.writeMode||'').startsWith('WRITE') && !/\[\^/.test(docAfterStrip.label||'') && chipsAfter < chipsBefore
  await d.shot(`${SHOTS}/mk-B-fix-7-writestrip.png`)

  out.errs = d.errs
  console.log(JSON.stringify(out, null, 1))
} catch (e) { console.log('FATAL', String(e?.stack||e)); console.log('partial', JSON.stringify(out,null,1)); console.log('errs', JSON.stringify(d.errs)) } finally { await d.close() }
