import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
async function mode(){ return await d.pg.evaluate(()=>{ const m=document.querySelector('.modetag'); return m?m.innerText:null }) }
async function wbuf(){ return await d.pg.evaluate(()=>{ const w=document.querySelector('#write'); return w?w.innerText:'(no #write)' }) }
async function dochead(){ return await d.pg.evaluate(()=>{ const e=[...document.querySelectorAll('.colhead')].find(x=>/DOCUMENT/.test(x.innerText)); return e?e.innerText:null }) }

// We have committed bench nodes from prior runs in this same corpus (persisted).
// STEP 6: mint a doc IN THIS SESSION
await d.press('N')
await d.type('my essay')
await d.press('Enter')   // commit title
await d.wait(600)
console.log('after mint — mode:', await mode(), '| dochead:', await dochead())
await d.shot(SH+'mk-B-fd-minted.png')

// STEP 7: select a bench node, insert it into doc (HUMAN-mode i)
await d.press('ArrowDown')   // move off root onto a child angle
const cur = await d.pg.evaluate(()=>{ const e=document.querySelector('.row.cur'); return e?e.innerText.replace(/\s+/g,' ').slice(0,60):null })
console.log('bench cur for insert:', cur)
await d.press('i')
await d.wait(600)
console.log('after i — mode:', await mode(), '| dochead:', await dochead())
console.log('wbuf after insert:\n'+await wbuf())
console.log('insert toast:', (await d.text()).split('\n').filter(l=>/insert|ref/i.test(l)).join(' | '))
await d.shot(SH+'mk-B-fd-inserted.png')

// STEP 8: enter WRITE, write prose, then clean up the marker (x)
await d.press('Enter')   // Enter WRITE
console.log('\nafter Enter — mode:', await mode())
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot(SH+'mk-B-fd-writemode.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
