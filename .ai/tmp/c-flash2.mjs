import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const url='http://localhost:8813/'
const focusPane=d=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
const fl=d=>d.pg.evaluate(()=>document.querySelector('#flash')?.textContent||'')
const markCount=d=>d.pg.evaluate(()=>[...document.querySelectorAll('#work-body .col-row')].filter(r=>(r.querySelector('.mk')?.innerText||'').includes('◆')).length)
const qbody=d=>d.pg.evaluate(()=>document.querySelector('#queue-body')?.innerText||'')
const d = await drive(url)
async function ensureWork(){ for(let t=0;t<3;t++){ if(await focusPane(d)==='work-pane') break; await d.press('Tab',300) } }
async function note(t){ await ensureWork(); await d.press('n',300); await d.type(t,150); await d.press('Enter',400) }
await d.press('g',150); await d.press('w',400); await d.type('ft2',150); await d.press('Enter',600)
await note('aaa privacy is a right')
await note('bbb transparency public')
await ensureWork()
for(let i=0;i<4;i++) await d.press('ArrowUp',60)
await d.press('m',250); await d.press('ArrowDown',150); await d.press('m',250)
console.log('DOM mark count before adjudicate:', await markCount(d))
// Space then a, capture flash with NO delay between
await d.pg.keyboard.press('Space'); await d.wait(120)
console.log('mode after Space:', (await d.text()).split('\n').slice(0,2).join(' '))
await d.pg.keyboard.press('a')
// immediate flash captures (synchronous error fires before async model call)
const f0 = await fl(d); await d.wait(60); const f1 = await fl(d); await d.wait(120); const f2=await fl(d)
console.log('flash @~0ms:', JSON.stringify(f0))
console.log('flash @~60ms:', JSON.stringify(f1))
console.log('flash @~180ms:', JSON.stringify(f2))
// poll queue to final
let q=''
for(let i=0;i<14;i++){ await d.wait(3000); q=await qbody(d); if(/◦/.test(q)&&q.length>80)break }
console.log('FINAL queue populated?', /◦/.test(q), '|', q.slice(0,70).replace(/\n/g,' '))
console.log('ERRS', JSON.stringify(d.errs))
await d.close()
