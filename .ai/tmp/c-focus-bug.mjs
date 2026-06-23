import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const url='http://localhost:8813/'
const focusPane=d=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
const qbody=d=>d.pg.evaluate(()=>document.querySelector('#queue-body')?.innerText||'')
const rows=d=>d.pg.evaluate(()=>[...document.querySelectorAll('#work-body .col-row')].map(r=>({
  label:(r.querySelector('.lbl')?.innerText||'').slice(0,20), sel:r.classList.contains('sel'),
  marked:(r.querySelector('.mk')?.innerText||'').includes('◆')})))
const waitQueue=async d=>{ for(let i=0;i<16;i++){ await d.wait(3000); const q=await qbody(d); if(/◦/.test(q)&&q.length>80)return q } return await qbody(d) }
const d = await drive(url)
async function ensureWork(){ for(let t=0;t<3;t++){ if(await focusPane(d)==='work-pane') break; await d.press('Tab',300) } }
async function note(t){ await ensureWork(); await d.press('n',300); await d.type(t,150); await d.press('Enter',400) }

// SCENARIO A: 2 nodes both marked, selection ON a marked node, adjudicate
await d.press('g',150); await d.press('w',400); await d.type('sa',150); await d.press('Enter',600)
await note('aaa privacy is a right')
await note('bbb transparency public')
await ensureWork()
// mark both: top is selected; mark, down, mark. selection ends on 2nd (marked)
for(let i=0;i<4;i++) await d.press('ArrowUp',60)
await d.press('m',200); await d.press('ArrowDown',120); await d.press('m',200)
let ra = await rows(d)
console.log('SCEN A rows:', JSON.stringify(ra))
console.log('  selection on marked node?', ra.find(r=>r.sel)?.marked)
await d.press('Space',300); await d.press('a',400)
const qa = await waitQueue(d)
console.log('SCEN A queue populated?', /◦/.test(qa), '|', qa.slice(0,80).replace(/\n/g,' '))

// SCENARIO B: same 2 marked, but move selection OFF (to an unmarked... none exists). 
// Add a 3rd unmarked node, park selection on it, adjudicate the 2 marked.
await note('ccc third unmarked node')
await ensureWork()
let rb0 = await rows(d)
console.log('SCEN B rows before:', JSON.stringify(rb0.map(r=>({l:r.label,m:r.marked,s:r.sel}))))
// ensure exactly the 2 original marked, park selection on ccc (unmarked)
for(let i=0;i<5;i++) await d.press('ArrowUp',60)
// walk to ccc
for(let i=0;i<5;i++){ const cur=await rows(d); const s=cur.find(r=>r.sel); if(s&&/ccc/.test(s.label))break; await d.press('ArrowDown',120) }
let rb = await rows(d)
console.log('SCEN B selection now on:', rb.find(r=>r.sel)?.label, '| marked set:', rb.filter(r=>r.marked).map(r=>r.label))
await d.press('Space',300); await d.press('a',400)
const qb = await waitQueue(d)
console.log('SCEN B queue populated?', /◦/.test(qb), '|', qb.slice(0,80).replace(/\n/g,' '))
console.log('ERRS', JSON.stringify(d.errs))
await d.close()
