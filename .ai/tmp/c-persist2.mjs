import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS='/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const url='http://localhost:8813/'
const wbody=d=>d.pg.evaluate(()=>document.querySelector('#work-body')?.innerText||'')
const dbody=d=>d.pg.evaluate(()=>document.querySelector('#doc-body')?.innerText||'')
const ta=d=>d.pg.evaluate(()=>document.querySelector('#doc-textarea')?.value??null)
const focusPane=d=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')

// FRESH drive, cleared localStorage. open persistme (ws5) and check promoted fork-ce + document
const e = await drive(url)
console.log('=== FRESH SESSION ws list ===')
await e.press('g',200); await e.press('5',800)
console.log((await e.text()).split('\n').slice(0,8).join(' | '))
const wb = await wbody(e)
console.log('=== ws5 persistme WORKBENCH (promoted fork-ce must survive ●) ===')
console.log(wb.slice(0,600))
console.log('promoted fork-ce present:', /fork-ce/.test(wb))
console.log('=== ws5 persistme DOCUMENT (must survive reload) ===')
console.log((await dbody(e)).slice(0,400))
await e.shot(SHOTS+'mk-C-3col-8-reload.png')

// ---- STRIP retest with Meta+a in THIS session on persistme doc ----
console.log('\n=== STRIP RETEST ===')
// focus workbench, select a fresh node, insert into doc, then write clean prose
for(let t=0;t<3;t++){ if(await focusPane(e)==='work-pane') break; await e.press('Tab',300) }
await e.press('ArrowDown',150); await e.press('i',400)
console.log('doc after insert (raw textarea peek via write mode next)')
for(let t=0;t<3;t++){ if(await focusPane(e)==='doc-pane') break; await e.press('Tab',300) }
// status before write
const statusBefore = (await e.text()).match(/guidepost[^\n]*|metabolized[^\n]*/gi)
console.log('guidepost status BEFORE strip:', statusBefore)
await e.press('\\',500)
console.log('textarea raw with marker:', JSON.stringify(await ta(e)))
await e.pg.keyboard.press('Meta+a'); await e.wait(150)
await e.type('Distributed cardiac architecture, fully metabolized into prose.',200)
await e.press('Escape',500)
console.log('textarea raw after Meta+a replace:', JSON.stringify(await ta(e)))
const after = await ta(e)
console.log('marker stripped (no [^ in textarea):', after!==null ? !/\[\^/.test(after) : 'n/a')
const statusAfter = (await e.text()).match(/guidepost[^\n]*|metabolized[^\n]*/gi)
console.log('guidepost status AFTER strip:', statusAfter)
console.log('DOCUMENT after strip:')
console.log((await dbody(e)).slice(0,400))
await e.shot(SHOTS+'mk-C-3col-9-strip.png')
console.log('STRIP/PERSIST ERRS', JSON.stringify(e.errs))
await e.close()
