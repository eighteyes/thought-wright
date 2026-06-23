import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS='/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
const wbody=async()=>d.pg.evaluate(()=>document.querySelector('#work-body')?.innerText||'')
const qbody=async()=>d.pg.evaluate(()=>document.querySelector('#queue-body')?.innerText||'')
const dbody=async()=>d.pg.evaluate(()=>document.querySelector('#doc-body')?.innerText||'')
const qcount=async()=>d.pg.evaluate(()=>document.querySelectorAll('#queue-body [class*=card],#queue-body [class*=item],#queue-body [class*=node],#queue-body [class*=row]').length)

await d.press('g',150); await d.press('w',400); await d.type('beta',150); await d.press('Enter',600)
await d.press('n',300); await d.type('octopuses have three hearts',150); await d.press('Enter',400)
await d.press('n',300); await d.type('cephalopods edit their own RNA',150); await d.press('Enter',400)
// run fork
await d.press('Space',300); await d.press('f',400)
let q=''
for(let i=0;i<16;i++){ await d.wait(3000); q=await qbody(); if(/◦ fork/.test(q)&&q.length>120){ console.log('queue landed ~'+((i+1)*3)+'s'); break } }
// count offers before
const before = await d.pg.evaluate(()=>document.querySelectorAll('#queue-body .offer,#queue-body [class*=offer],#queue-body [class*=card]').length)
console.log('queue items (heuristic) before discard:', before)
console.log('--- QUEUE focus column? focus must be QUEUE to act. cycle Tab to QUEUE ---')
// Need focus on QUEUE. Tab cycles. Find which Tab lands on queue.
for(let t=0;t<3;t++){
  const focus = await d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
  console.log('  focus pane:', focus)
  if(focus==='queue-pane') break
  await d.press('Tab',300)
}
const fnow = await d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
console.log('focus now:', fnow)
// discard one with x
const qTextBefore = await qbody()
await d.press('x',400)
const qTextAfterDiscard = await qbody()
console.log('=== QUEUE after x discard ===')
console.log(qTextAfterDiscard.slice(0,400))
console.log('discard changed queue text:', qTextBefore!==qTextAfterDiscard)
await d.shot(SHOTS+'mk-C-3col-4-discard.png')
// accept focused with Enter -> workbench
await d.press('Enter',600)
console.log('=== WORKBENCH after Enter accept ===')
console.log((await wbody()).slice(0,500))
console.log('=== QUEUE after accept ===')
console.log((await qbody()).slice(0,300))
await d.shot(SHOTS+'mk-C-3col-5-accept.png')
console.log('=== ERRS ===', JSON.stringify(d.errs))
await d.close()
