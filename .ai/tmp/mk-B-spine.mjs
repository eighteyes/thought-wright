// mk-B-spine.mjs — drive the 8-step spine of STAB B (modal-buffer) by keyboard only.
// One line: cold-user spine walk — workspace, seed, fork, operate(distill), promote+reload, document, insert ref, write+strip.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const log = (...a)=>console.log(...a)

// poll until predicate(text) true or timeout; returns final text
async function until(d, pred, ms=70000, step=1000){
  const t0=Date.now()
  while(Date.now()-t0 < ms){ const txt=await d.text(); if(pred(txt)) return txt; await d.wait(step) }
  return await d.text()
}
const propCount = txt => { const m = txt.match(/·\s*(\d+)\s*on bench/i); return m?Number(m[1]):0 }
// authoritative proposal/committed counts from the server (render text is uppercased, unreliable for parsing)
const serverProps = async () => (await (await fetch('http://localhost:8812/nodes?status=proposal')).json())
const serverNodes = async () => (await (await fetch('http://localhost:8812/nodes')).json())

const d = await drive('http://localhost:8812/')
const R = {}
try {
  // STEP 1 — workspace: confirm boot, space 1 active
  let t = await d.text()
  R.step1_workspace = /space\s*1/.test(t) && /HUMAN/.test(t)
  log('STEP1 workspace boot space1+HUMAN:', R.step1_workspace)

  // STEP 2 — seed note (root in empty space). n opens input bar; type; Enter commits.
  await d.press('n', 400)
  await d.type('caching strategy for the edge', 300)
  await d.press('Enter', 1200)
  t = await d.text()
  R.step2_seed = /caching strategy/.test(t)
  log('STEP2 seed note present:', R.step2_seed)
  await d.shot(SHOT+'mk-B-design-1.png')

  // cursor should be on the new node. STEP 3 — fork: Space → AUGMENT, f
  await d.press('Space', 300)
  let t2 = await d.text()
  const augmentOn = /AUGMENT/.test(t2)
  await d.press('f', 800)
  // poll the SERVER (render text is uppercased & unreliable) until proposals land
  { const t0=Date.now(); while(Date.now()-t0<75000){ if((await serverProps()).length>=1) break; await d.wait(1500) } }
  await d.wait(800)
  const props = await serverProps()
  R.step3_fork = augmentOn && props.length >= 1
  log('STEP3 fork AUGMENT-entered:', augmentOn, 'fork proposals (server):', props.length)
  await d.shot(SHOT+'mk-B-design-2.png')

  // INVIOLATE CHECK — fork output must be status:proposal (not committed).
  R.inviolate_proposal = props.length >= 1 && props.every(p=>p.status==='proposal')
  R.fork_in_active_space = props.every(p=>p.space===1)
  log('INVIOLATE fork lands proposals (machine offers):', R.inviolate_proposal, '| all space1:', R.fork_in_active_space)

  // STEP 4 — operate: distill on current node. Space→t (distill single-node, one call, no marks).
  const beforeDistill = (await serverProps()).length
  await d.press('Space', 300)
  await d.press('t', 800)
  { const t0=Date.now(); while(Date.now()-t0<75000){ if((await serverProps()).length>beforeDistill) break; await d.wait(1500) } }
  await d.wait(800)
  const afterDistill = (await serverProps()).length
  R.step4_operate = afterDistill > beforeDistill
  log('STEP4 operate(distill) proposals before/after:', beforeDistill, afterDistill, 'ok:', R.step4_operate)

  // STEP 5 — promote-survives-reload. Cursor parked on the distill proposal. p to promote, in-context reload.
  await d.press('p', 1500)
  t = await d.text()
  R.step5_promote = /promoted/.test(t) || /committed/.test(t)
  log('STEP5 promote toast:', R.step5_promote, '| line:', (t.split('\n').find(l=>/promoted|committed/.test(l))||'').trim())
  const before = await (await fetch('http://localhost:8812/nodes')).json()
  const committedBefore = before.filter(n=>n.status==='committed').length
  await d.pg.reload({ waitUntil:'load' }); await d.wait(1200)
  const after = await (await fetch('http://localhost:8812/nodes')).json()
  const committedAfter = after.filter(n=>n.status==='committed').length
  R.step5_survives = committedAfter >= committedBefore && committedAfter >= 1
  log('STEP5 committed before/after reload:', committedBefore, committedAfter, 'survives:', R.step5_survives)

  // STEP 6 — document: mint a doc with N, becomes active.
  await d.press('N', 400)
  await d.type('edge caching notes', 300)
  await d.press('Enter', 1000)
  t = await d.text()
  R.step6_doc = /edge caching notes/.test(t) || /document/.test(t)
  log('STEP6 doc minted:', R.step6_doc)

  // STEP 7 — insert reference marker: move cursor to a real bench node first (Up to top), then i.
  // After promote+reload the cursor may sit anywhere; ArrowUp a few times lands on the first bench row.
  for(let k=0;k<8;k++){ await d.press('ArrowUp', 80) }
  const docBeforeInsert = (await serverNodes()).find(n=>n.kind==='document')
  await d.press('i', 900)
  t = await d.text()
  const docAfterInsert = (await serverNodes()).find(n=>n.kind==='document')
  const refInDoc = docAfterInsert && /\[\^[a-z0-9_-]+\]/i.test(docAfterInsert.label||'')
  R.step7_insert_ref = !!refInDoc || /inserted/.test(t)
  log('STEP7 insert ref marker — [^id] in doc body (server):', !!refInDoc, '| toast:', /inserted/.test(t))
  await d.shot(SHOT+'mk-B-design-3.png')

  // STEP 8 — write + strip. Enter → WRITE-NORMAL. ] to a marker chip. x to strip the [^id] guidepost.
  await d.press('Enter', 600)   // enterWrite
  t = await d.text()
  const inWrite = /WRITE/.test(t)
  await d.press(']', 500)        // jump to marker chip
  await d.press('x', 1000)       // strip the ref guidepost
  // authoritative: did the [^id] disappear from the doc body server-side?
  const docAfterStrip = (await serverNodes()).find(n=>n.kind==='document')
  const refStillThere = docAfterStrip && /\[\^[a-z0-9_-]+\]/i.test(docAfterStrip.label||'')
  R.step8_write_strip = inWrite && !!refInDoc && !refStillThere
  log('STEP8 enterWrite:', inWrite, '| ref was inserted:', !!refInDoc, '| ref stripped (gone from body):', !refStillThere, '=> ok:', R.step8_write_strip)
  await d.shot(SHOT+'mk-B-design-4.png')

  R.errs = d.errs
  log('CONSOLE ERRS:', JSON.stringify(d.errs))
  log('RESULT_JSON', JSON.stringify(R))
} catch(e){
  log('SPINE_THREW', e.message)
  log('ERRS', JSON.stringify(d.errs))
  log('PARTIAL', JSON.stringify(R))
} finally {
  await d.close()
}
