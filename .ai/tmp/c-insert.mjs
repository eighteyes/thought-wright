import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS='/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
const wbody=async()=>d.pg.evaluate(()=>document.querySelector('#work-body')?.innerText||'')
const dbody=async()=>d.pg.evaluate(()=>document.querySelector('#doc-body')?.innerText||'')
const focusPane=async()=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')

// create ws gamma, two notes
await d.press('g',150); await d.press('w',400); await d.type('gamma',150); await d.press('Enter',600)
await d.press('n',300); await d.type('octopuses have three hearts',150); await d.press('Enter',400)
await d.press('n',300); await d.type('cephalopods edit their own RNA',150); await d.press('Enter',400)
console.log('focus after notes:', await focusPane())
// ensure focus on WORKBENCH to insert
for(let t=0;t<3;t++){ if(await focusPane()==='work-pane') break; await d.press('Tab',300) }
console.log('focus before insert:', await focusPane())
// select a node (arrows), then i to insert into doc
await d.press('ArrowDown',200)
await d.press('i',500)
console.log('=== DOCUMENT after i insert (expect [^id] guidepost) ===')
const doc1 = await dbody()
console.log(doc1.slice(0,500))
const hasRef = /\[\^[a-z0-9-]+\]/i.test(doc1)
console.log('doc contains [^ref] marker:', hasRef, '->', (doc1.match(/\[\^[a-z0-9-]+\]/i)||[])[0])
await d.shot(SHOTS+'mk-C-3col-6-insert.png')
// now write prose + strip: Tab to DOCUMENT, \ to write
for(let t=0;t<3;t++){ if(await focusPane()==='doc-pane') break; await d.press('Tab',300) }
console.log('focus before write:', await focusPane())
await d.press('\\',600)
console.log('--- after \\ , active el ---', JSON.stringify(await d.active()))
console.log('--- mode line ---', (await d.text()).split('\n').slice(0,6).join(' | '))
const doc2 = await dbody()
console.log('=== DOCUMENT after \\ write trigger ===')
console.log(doc2.slice(0,500))
await d.shot(SHOTS+'mk-C-3col-7-write.png')
console.log('=== ERRS ===', JSON.stringify(d.errs))
await d.close()
