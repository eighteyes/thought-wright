import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS='/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const url='http://localhost:8813/'
const focusPane=d=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
const qbody=d=>d.pg.evaluate(()=>document.querySelector('#queue-body')?.innerText||'')
// returns array of {label, sel, marked} for each workbench row
const rows=d=>d.pg.evaluate(()=>[...document.querySelectorAll('#work-body .col-row')].map(r=>({
  label:r.querySelector('.lbl')?.innerText||'',
  badge:r.querySelector('.badge')?.innerText||'',
  sel:r.classList.contains('sel'),
  marked:(r.querySelector('.mk')?.innerText||'').includes('◆')
})))
const waitQueue=async d=>{ for(let i=0;i<18;i++){ await d.wait(3000); const q=await qbody(d); if(/◦/.test(q)&&q.length>80){return q} } return await qbody(d) }
const d = await drive(url)
await d.press('g',150); await d.press('w',400); await d.type('cv2',150); await d.press('Enter',600)
async function ensureWork(){ for(let t=0;t<3;t++){ if(await focusPane(d)==='work-pane') break; await d.press('Tab',300) } }
async function note(t){ await ensureWork(); await d.press('n',300); await d.type(t,150); await d.press('Enter',400) }
// mark every CURRENTLY-PRESENT row by walking from top
async function markAllPresent(){
  await ensureWork()
  const rs = await rows(d)
  // move selection to top
  for(let i=0;i<rs.length+2;i++) await d.press('ArrowUp',60)
  for(let i=0;i<rs.length;i++){
    const cur = await rows(d)
    const idx = cur.findIndex(r=>r.sel)
    if(!cur[idx].marked) await d.press('m',200)
    await d.press('ArrowDown',120)
  }
}

// ===== PASS 1 =====
await note('thesis privacy is a right')
await note('antithesis transparency serves public')
await markAllPresent()
let r1 = await rows(d)
console.log('PASS1 rows marked:', JSON.stringify(r1.map(r=>({l:r.label.slice(0,18),m:r.marked}))))
console.log('PASS1 mark count:', r1.filter(r=>r.marked).length)
await d.press('Space',300); await d.press('a',400)
const q1 = await waitQueue(d)
console.log('=== PASS1 QUEUE after merge (adjudicate) ===')
console.log(q1.slice(0,400))
await d.shot(SHOTS+'mk-C-3col-A-merge1.png')

// ===== CLEAR with M =====
await ensureWork(); await d.press('M',400)
let rc = await rows(d)
console.log('after M clear — mark count:', rc.filter(r=>r.marked).length, '(must be 0)')

// ===== PASS 2: add 2 fresh, mark ONLY fresh =====
await note('claim AI alignment is solvable')
await note('counter alignment is underspecified')
let rAll = await rows(d)
console.log('PASS2 all rows (4 expected), marks before:', JSON.stringify(rAll.map(r=>({l:r.label.slice(0,16),m:r.marked}))))
// mark ONLY the two alignment nodes
await ensureWork()
for(let i=0;i<rAll.length+2;i++) await d.press('ArrowUp',60)
for(let i=0;i<rAll.length;i++){
  const cur = await rows(d); const idx=cur.findIndex(r=>r.sel)
  if(/alignment/i.test(cur[idx].label) && !cur[idx].marked) await d.press('m',200)
  await d.press('ArrowDown',120)
}
let r2 = await rows(d)
console.log('PASS2 marked rows:', JSON.stringify(r2.map(r=>({l:r.label.slice(0,18),m:r.marked}))))
const marked2 = r2.filter(r=>r.marked)
console.log('PASS2 mark count:', marked2.length, '— marked labels:', marked2.map(r=>r.label.slice(0,20)))
const contamination = marked2.some(r=>!/alignment/i.test(r.label))
console.log('CONTAMINATION (old node marked in pass2)?', contamination)
await d.press('Space',300); await d.press('a',400)
const q2 = await waitQueue(d)
console.log('=== PASS2 QUEUE after merge#2 ===')
console.log(q2.slice(0,400))
await d.shot(SHOTS+'mk-C-3col-B-merge2.png')
console.log('CONVERGE2 ERRS', JSON.stringify(d.errs))
await d.close()
