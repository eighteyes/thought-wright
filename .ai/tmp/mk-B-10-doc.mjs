import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const log = (lbl) => d.text().then(t => console.log(`\n=== ${lbl} ===\n` + t))
async function docText(){ return await d.pg.evaluate(()=>{ const w=document.querySelector('#write'); return w?w.innerText:'(no #write)' }) }
async function mode(){ return await d.pg.evaluate(()=>{ const m=document.querySelector('.modetag'); return m?m.innerText:null }) }

// STEP 6: new doc
console.log('mode start:', await mode())
await d.press('N')
await log('AFTER N (new doc)')
console.log('mode:', await mode())
await d.shot(SH+'mk-B-step6-newdoc.png')

// enter WRITE
await d.press('Enter')
await log('AFTER Enter (write mode?)')
console.log('mode:', await mode())
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot(SH+'mk-B-step6-write.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
