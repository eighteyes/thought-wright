// mk-B-promote-kbd.mjs — pure-keyboard re-confirm of spine 3 (fork) + 4 (distill) + 5 (promote-survives-reload).
// One line: seed→fork→distill by keystroke on the parked cursor, navTo a named proposal, p, reload page, assert that id is committed.
// Responsibilities: convert step-5 from cursor-parking coincidence to controlled target; re-confirm fork+distill keyboard-clean.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const BASE = 'http://localhost:8812/'
const all = async () => (await (await fetch(BASE + 'nodes')).json())
const node = async id => (await (await fetch(BASE + 'nodes/' + id)).json())
const proposals = async () => (await (await fetch(BASE + 'nodes?status=proposal')).json())
async function poll(fn, ms = 130000, step = 1500) { const t0=Date.now(); while(Date.now()-t0<ms){ if(await fn())return true; await new Promise(r=>setTimeout(r,step)); } return false }
const d = await drive(BASE)
const curRow = async () => d.pg.evaluate(() => { const c=document.querySelector('#bench .row.cur .body'); return c?c.innerText.trim():null })
async function navTo(substr){
  for(let i=0;i<50;i++){ await d.press('ArrowUp',60) } // go to top
  for(let i=0;i<60;i++){ const t=await curRow(); if(t&&t.toLowerCase().includes(substr.toLowerCase()))return true; await d.press('ArrowDown',70) }
  return false
}
const out = {}
try {
  // STEP 2 seed (parks cursor on the new node)
  await d.press('n'); await d.type('promote spine: deterministic id minting'); await d.press('Enter', 600)
  out.curAfterSeed = await curRow()

  // STEP 3 fork — cursor is parked on the seed by doNote; Space → AUGMENT, f
  await d.press(' ', 200) // AUGMENT
  out.augMode = await d.pg.evaluate(()=>document.querySelector('#modetag')?.textContent.trim())
  await d.press('f') // fork
  const p0 = await poll(async ()=> (await proposals()).length >= 1)
  out.s3_fork_ok = p0
  out.afterForkProposals = (await proposals()).length

  // STEP 4 distill — Esc to HUMAN, cursor parks on the landed fork proposal; Space, t
  await d.press('Escape', 200)
  const before4 = (await proposals()).length
  await d.press(' ', 150); await d.press('t') // distill on parked cursor (the fork proposal)
  const p1 = await poll(async ()=> (await proposals()).length > before4)
  out.s4_distill_ok = p1
  out.afterDistillProposals = (await proposals()).length

  // STEP 5 promote — pick a NAMED proposal, navigate to it by label, p, reload, assert committed
  await d.press('Escape', 200)
  const props = await proposals()
  // choose the fork proposal (kind/schema 'fork') so target is intentional, by its label substring
  const target = props.find(p=>/fork/i.test(p.schema||p.kind||'')) || props[0]
  out.targetId = target.id
  // navigate cursor onto it by a distinctive slice of its label
  const key = (target.label||'').replace(/\s+/g,' ').trim().slice(0, 18)
  out.navKey = key
  const navOk = await navTo(key)
  out.navToTarget = navOk
  out.curRowAtPromote = await curRow()
  await d.press('p', 700) // promote
  out.promoteToast = await d.pg.evaluate(()=>document.querySelector('#toast')?.innerText||null)
  const preReload = await node(target.id)
  out.statusBeforeReload = preReload.status
  // ACTUAL page reload — the persistence assertion
  await d.pg.reload({ waitUntil: 'load' }); await d.wait(900)
  const postReload = await node(target.id)
  out.statusAfterReload = postReload.status
  out.foundAfterReload = !postReload.error
  out.s5_promote_survives_reload_ok = preReload.status==='committed' && postReload.status==='committed' && !postReload.error
  await d.shot(`${SHOTS}/mk-B-fix-4-promote-reload.png`)

  out.errs = d.errs
  console.log(JSON.stringify(out, null, 1))
} catch(e){ console.log('FATAL', String(e?.stack||e)); console.log('partial', JSON.stringify(out,null,1)); console.log('errs',JSON.stringify(d.errs)) } finally { await d.close() }
