import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS='/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const url='http://localhost:8813/'
const wbody=d=>d.pg.evaluate(()=>document.querySelector('#work-body')?.innerText||'')
const dbody=d=>d.pg.evaluate(()=>document.querySelector('#doc-body')?.innerText||'')
const focusPane=d=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
const ta=d=>d.pg.evaluate(()=>document.querySelector('#doc-textarea')?.value??null)

// ===== DRIVE 1: build + write + accept, capture ws name =====
const d = await drive(url)
await d.press('g',150); await d.press('w',400); await d.type('persistme',150); await d.press('Enter',600)
await d.press('n',300); await d.type('octopuses have three hearts',150); await d.press('Enter',400)
await d.press('n',300); await d.type('cephalopods edit their own RNA',150); await d.press('Enter',400)
// run fork, accept one into workbench (so we have a PROMOTED node to test persistence)
await d.press('Space',300); await d.press('f',400)
for(let i=0;i<16;i++){ await d.wait(3000); if(/◦ fork/.test(await d.pg.evaluate(()=>document.querySelector('#queue-body')?.innerText||''))){break} }
for(let t=0;t<3;t++){ if(await focusPane(d)==='queue-pane') break; await d.press('Tab',300) }
await d.press('Enter',700) // accept focused offer -> workbench
const wbAfterAccept = await wbody(d)
console.log('=== DRIVE1 WORKBENCH after accept (committed set) ===')
console.log(wbAfterAccept.slice(0,500))
const acceptedForkLine = (wbAfterAccept.match(/fork-\w+/g)||[])
console.log('accepted fork node ids in workbench:', acceptedForkLine)
// insert + write+strip
for(let t=0;t<3;t++){ if(await focusPane(d)==='work-pane') break; await d.press('Tab',300) }
await d.press('ArrowDown',200); await d.press('i',400)
for(let t=0;t<3;t++){ if(await focusPane(d)==='doc-pane') break; await d.press('Tab',300) }
await d.press('\\',500)
console.log('textarea raw before edit:', JSON.stringify(await ta(d)))
// replace marker with prose: select all, type prose, then exit write to commit/strip
await d.pg.keyboard.press('Control+a'); await d.wait(150)
await d.type('Octopuses run three hearts in parallel.',200)
await d.press('Escape',500)
console.log('=== DRIVE1 DOCUMENT after write+exit (prose, marker stripped) ===')
console.log((await dbody(d)).slice(0,400))
console.log('textarea raw after:', JSON.stringify(await ta(d)))
await d.shot(SHOTS+'mk-C-3col-7-write.png')
console.log('DRIVE1 ERRS', JSON.stringify(d.errs))
await d.close()

// ===== DRIVE 2: FRESH browser, cleared localStorage, SAME server/corpus =====
const e = await drive(url)
console.log('\n=== DRIVE2 (fresh, cleared localStorage) initial workbench ===')
console.log((await wbody(e)).slice(0,300))
// re-open existing workspace via g 1
await e.press('g',200); await e.press('1',700)
console.log('=== DRIVE2 after g 1 (re-open ws) — mode/ws line ===')
console.log((await e.text()).split('\n').slice(0,8).join(' | '))
console.log('=== DRIVE2 WORKBENCH after re-open (membership must survive, no collapse) ===')
const wb2 = await wbody(e)
console.log(wb2.slice(0,600))
console.log('=== DRIVE2 DOCUMENT after re-open ===')
console.log((await dbody(e)).slice(0,400))
const promotedSurvived = acceptedForkLine.some(id=>wb2.includes(id))
console.log('PROMOTED fork node survived reload:', promotedSurvived, '(looking for', acceptedForkLine,')')
console.log('workbench non-empty (no collapse):', wb2.length>40 && !/empty workbench/i.test(wb2))
await e.shot(SHOTS+'mk-C-3col-8-reload.png')
console.log('DRIVE2 ERRS', JSON.stringify(e.errs))
await e.close()
