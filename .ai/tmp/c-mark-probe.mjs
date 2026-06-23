import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const url='http://localhost:8813/'
const focusPane=d=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
const d = await drive(url)
await d.press('g',150); await d.press('w',400); await d.type('mk',150); await d.press('Enter',600)
async function ensureWork(){ for(let t=0;t<3;t++){ if(await focusPane(d)==='work-pane') break; await d.press('Tab',300) } }
await ensureWork()
await d.press('n',300); await d.type('alpha node',150); await d.press('Enter',400)
await d.press('n',300); await d.type('beta node',150); await d.press('Enter',400)
// dump full HTML of work-body to learn structure + selection/mark classes
const html = await d.pg.evaluate(()=>document.querySelector('#work-body')?.outerHTML||'')
console.log('=== WORK-BODY HTML (initial) ===')
console.log(html.slice(0,1500))
// what is selected now?
const sel = await d.pg.evaluate(()=>{
  const all=[...document.querySelectorAll('#work-body *')].filter(e=>/sel|focus|active|current|mark/i.test(e.className))
  return all.map(e=>({cls:e.className, t:e.innerText.slice(0,30).replace(/\n/g,' ')}))
})
console.log('=== elements with sel/mark/focus class ===', JSON.stringify(sel,null,1))
// press m, see what changes
await d.press('m',300)
const afterM = await d.pg.evaluate(()=>{
  return [...document.querySelectorAll('#work-body *')].filter(e=>/mark/i.test(e.className)||/◆/.test(e.textContent&&e.children.length===0?e.textContent:'')).map(e=>({cls:e.className,t:e.innerText.slice(0,30).replace(/\n/g,' ')}))
})
console.log('=== after m: marked elements ===', JSON.stringify(afterM,null,1))
const htmlAfter = await d.pg.evaluate(()=>document.querySelector('#work-body')?.outerHTML||'')
console.log('=== WORK-BODY HTML after one m ===')
console.log(htmlAfter.slice(0,1500))
console.log('ERRS', JSON.stringify(d.errs))
await d.close()
