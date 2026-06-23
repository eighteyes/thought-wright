import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const url='http://localhost:8813/'
const focusPane=d=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
const flash=d=>d.pg.evaluate(()=>document.querySelector('#flash,[class*=flash],[class*=toast],[id*=flash]')?.innerText||'(no flash el)')
const state=d=>d.pg.evaluate(()=>({ marks:(window.S?.marks||[]), allNodeIds:(window.S?.allNodes||[]).map(n=>n.id), queueLen:(window.S?.queue||[]).length, activeWs:window.S?.activeWs }))
const d = await drive(url)
async function ensureWork(){ for(let t=0;t<3;t++){ if(await focusPane(d)==='work-pane') break; await d.press('Tab',300) } }
async function note(t){ await ensureWork(); await d.press('n',300); await d.type(t,150); await d.press('Enter',400) }
await d.press('g',150); await d.press('w',400); await d.type('flashtest',150); await d.press('Enter',600)
await note('aaa privacy is a right')
await note('bbb transparency public')
await ensureWork()
for(let i=0;i<4;i++) await d.press('ArrowUp',60)
await d.press('m',250); await d.press('ArrowDown',150); await d.press('m',250)
console.log('STATE before adjudicate:', JSON.stringify(await state(d)))
console.log('marks ⊆ allNodes?', await d.pg.evaluate(()=>{const s=window.S; return (s.marks||[]).every(m=>(s.allNodes||[]).some(n=>n.id===m))}))
await d.press('Space',300)
await d.press('a',600)
console.log('flash right after Space a:', await flash(d))
// wait for model
for(let i=0;i<14;i++){ await d.wait(3000); const f=await flash(d); if(/QUEUE|failed|no inputs|→/.test(f)){ console.log('flash@'+((i+1)*3)+'s:',f); break } if(i%2==0)console.log('  poll flash:',f) }
console.log('STATE after:', JSON.stringify(await state(d)))
console.log('ERRS', JSON.stringify(d.errs))
await d.close()
