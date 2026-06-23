import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const url='http://localhost:8813/'
const focusPane=d=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
const qbody=d=>d.pg.evaluate(()=>document.querySelector('#queue-body')?.innerText||'')
const fl=d=>d.pg.evaluate(()=>document.querySelector('#flash')?.textContent||'')
const mc=d=>d.pg.evaluate(()=>[...document.querySelectorAll('#work-body .col-row')].filter(r=>(r.querySelector('.mk')?.innerText||'').includes('◆')).length)
const waitQ=async d=>{ for(let i=0;i<22;i++){ await d.wait(3000); const q=await qbody(d); if(/◦/.test(q)&&q.length>80)return {q,t:(i+1)*3} } return {q:await qbody(d),t:-1} }
// FIRST: clear global marks server-side so we have a clean room
const d = await drive(url)
async function ensureWork(){ for(let t=0;t<3;t++){ if(await focusPane(d)==='work-pane') break; await d.press('Tab',300) } }
async function note(t){ await ensureWork(); await d.press('n',300); await d.type(t,150); await d.press('Enter',400) }
await d.press('g',150); await d.press('w',400); await d.type('clean',150); await d.press('Enter',600)
// clear global marks via M first (discoverable keyboard clear)
await ensureWork(); await d.press('M',400)
console.log('after initial M, mark count:', await mc(d))
// PASS 1
await note('thesis privacy is a right')
await note('antithesis transparency serves public')
await ensureWork()
for(let i=0;i<4;i++) await d.press('ArrowUp',60)
await d.press('m',250); await d.press('ArrowDown',150); await d.press('m',250)
console.log('PASS1 mark count:', await mc(d))
await d.pg.keyboard.press('Space'); await d.wait(120); await d.pg.keyboard.press('a')
const r1 = await waitQ(d)
console.log('PASS1 queue populated?', /◦/.test(r1.q), '@'+r1.t+'s |', r1.q.slice(0,70).replace(/\n/g,' '))
// CLEAR with M
await ensureWork(); await d.press('M',400)
console.log('after M clear, mark count:', await mc(d))
// PASS 2: 2 fresh notes, mark only them
await note('claim alignment is solvable')
await note('counter alignment is underspecified')
await ensureWork()
// mark only the 2 alignment nodes
const rows=d=>d.pg.evaluate(()=>[...document.querySelectorAll('#work-body .col-row')].map(r=>({l:(r.querySelector('.lbl')?.innerText||''),sel:r.classList.contains('sel'),m:(r.querySelector('.mk')?.innerText||'').includes('◆')})))
let all=await rows(d)
for(let i=0;i<all.length+2;i++) await d.press('ArrowUp',60)
for(let i=0;i<all.length;i++){ const cur=await rows(d); const s=cur.find(r=>r.sel); if(s&&/alignment/i.test(s.l)&&!s.m) await d.press('m',200); await d.press('ArrowDown',120) }
let r2rows=await rows(d)
console.log('PASS2 marked:', JSON.stringify(r2rows.filter(r=>r.m).map(r=>r.l.slice(0,20))))
console.log('PASS2 contamination?', r2rows.filter(r=>r.m).some(r=>!/alignment/i.test(r.l)))
await d.pg.keyboard.press('Space'); await d.wait(120); await d.pg.keyboard.press('a')
const r2 = await waitQ(d)
console.log('PASS2 queue populated?', /◦/.test(r2.q), '@'+r2.t+'s |', r2.q.slice(0,70).replace(/\n/g,' '))
console.log('ERRS', JSON.stringify(d.errs))
await d.close()
