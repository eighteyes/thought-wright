import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const url='http://localhost:8813/'
const focusPane=d=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
const fl=d=>d.pg.evaluate(()=>document.querySelector('#flash')?.textContent||'')
const qbody=d=>d.pg.evaluate(()=>document.querySelector('#queue-body')?.innerText||'')
const d = await drive(url)
async function ensureWork(){ for(let t=0;t<3;t++){ if(await focusPane(d)==='work-pane') break; await d.press('Tab',300) } }
async function note(t){ await ensureWork(); await d.press('n',300); await d.type(t,150); await d.press('Enter',400) }
await d.press('g',150); await d.press('w',400); await d.type('land',150); await d.press('Enter',600)
await note('aaa privacy is a right')
await note('bbb transparency public')
await ensureWork()
for(let i=0;i<4;i++) await d.press('ArrowUp',60)
await d.press('m',250); await d.press('ArrowDown',150); await d.press('m',250)
await d.pg.keyboard.press('Space'); await d.wait(120); await d.pg.keyboard.press('a')
// poll flash + queue for a FULL 75s
let done=false
for(let i=0;i<25;i++){ await d.wait(3000); const f=await fl(d); const q=await qbody(d)
  if(/QUEUE|failed|no inputs|→ \d/.test(f) || /◦/.test(q)){ console.log('@'+((i+1)*3)+'s flash='+JSON.stringify(f)+' queueHasOffer='+/◦/.test(q)); done=true; break }
  if(i%3===0) console.log('  @'+((i+1)*3)+'s flash='+JSON.stringify(f.slice(0,50))) }
console.log('FINAL flash:', JSON.stringify(await fl(d)))
console.log('FINAL queue:', (await qbody(d)).slice(0,200).replace(/\n/g,' '))
console.log('completed within window:', done)
await d.close()
