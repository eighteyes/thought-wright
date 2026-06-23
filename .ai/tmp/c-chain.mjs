import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS='/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
const wbody = async () => d.pg.evaluate(()=>document.querySelector('#work-body')?.innerText||'')
const qbody = async () => d.pg.evaluate(()=>document.querySelector('#queue-body')?.innerText||'')

// 1. create workspace
await d.press('g',150); await d.press('w',400); await d.type('alpha',150); await d.press('Enter',600)

// 2. add a HUMAN note -> should land in WORKBENCH
await d.press('n',300)
console.log('--- active after n ---', JSON.stringify(await d.active()))
await d.type('octopuses have three hearts',200)
await d.press('Enter',500)
console.log('=== WORKBENCH after note (ORIGIN SPLIT: human->workbench) ===')
console.log(await wbody())
console.log('=== QUEUE after note (should still be empty) ===')
console.log(await qbody())
await d.shot(SHOTS+'mk-C-3col-2-note.png')

// add a second note so verbs have material
await d.press('n',300); await d.type('cephalopods can edit their own RNA',200); await d.press('Enter',500)
console.log('=== WORKBENCH after 2 notes ===')
console.log(await wbody())

// 3. run a model verb -> Space then f (fork). focus must be WORKBENCH and a node selected.
await d.press('Space',400)
console.log('--- after Space, mode line ---', (await d.text()).split('\n').slice(0,4).join(' | '))
await d.press('f',600)
console.log('--- verb fork invoked, polling queue (up to 45s) ---')
let landed=false
for(let i=0;i<15;i++){
  await d.wait(3000)
  const q = await qbody()
  if(q && !/empty queue|pending|running|…|\.\.\./i.test(q) && q.length>40){ console.log('QUEUE populated at ~'+((i+1)*3)+'s'); landed=true; break }
  if(i%2===0) console.log('  poll '+((i+1)*3)+'s queue:', q.slice(0,80).replace(/\n/g,' '))
}
console.log('=== QUEUE after verb (MODEL output -> queue) landed='+landed+' ===')
console.log((await qbody()).slice(0,600))
console.log('=== WORKBENCH after verb (should be unchanged - no auto-commit) ===')
console.log((await wbody()).slice(0,400))
await d.shot(SHOTS+'mk-C-3col-3-queue.png')
console.log('=== ERRS ===', JSON.stringify(d.errs))
await d.close()
