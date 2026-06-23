import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
async function mode(){ return await d.pg.evaluate(()=>{ const m=document.querySelector('.modetag'); return m?m.innerText:null }) }
async function docBuf(){ return await d.pg.evaluate(()=>{ const els=[...document.querySelectorAll('.colhead')].filter(e=>/DOCUMENT/.test(e.innerText)); const head=els[0]; let out=head?head.innerText+'\n':''; const w=document.querySelector('#write'); if(w) out+='[#write]\n'+w.innerText; return out }) }

// doc is already 'untitled & active' from prior run. Press Enter to WRITE.
console.log('mode start:', await mode())
console.log('docBuf start:\n'+await docBuf())
await d.press('Enter')
console.log('\nmode after Enter:', await mode())
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot(SH+'mk-B-write-entered.png')
console.log('docBuf:\n'+await docBuf())

// STEP 7: pull a node into the doc. First need a bench node selected. But we are in WRITE now.
// The footer said 'i insert→doc' is a HUMAN-mode key. Let's Esc to HUMAN, select a node, press i.
await d.press('Escape')
console.log('\nmode after Esc:', await mode())
// move cursor to a bench node (the committed angle, line 1)
await d.press('ArrowDown')
const cur = await d.pg.evaluate(()=>{ const e=document.querySelector('.row.cur'); return e?e.innerText.replace(/\s+/g,' ').slice(0,70):null })
console.log('bench cur:', cur)
// STEP 7: insert into doc
await d.press('i')
await d.wait(400)
console.log('\nmode after i:', await mode())
console.log('docBuf after insert:\n'+await docBuf())
await d.shot(SH+'mk-B-step7-insert.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
