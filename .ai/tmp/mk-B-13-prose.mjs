import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
async function mode(){ return await d.pg.evaluate(()=>{ const m=document.querySelector('.modetag'); return m?m.innerText:null }) }
async function wbuf(){ return await d.pg.evaluate(()=>{ const w=document.querySelector('#write'); return w?w.innerText.replace(/\n+/g,' / '):'(no #write)' }) }

// fresh session: mint + insert + write all here
await d.press('N'); await d.type('prose test'); await d.press('Enter'); await d.wait(500)
await d.press('ArrowDown'); await d.press('i'); await d.wait(500)   // insert ref
console.log('doc after insert:', await wbuf())
await d.press('Enter')   // WRITE-NORMAL
console.log('mode:', await mode())

// Add a new line below to type prose: press 'i' for WRITE-INSERT then type
await d.press('i')   // WRITE-INSERT
console.log('mode after i:', await mode(), 'active:', JSON.stringify(await d.active()))
await d.press('Enter')   // new line below current
await d.type('Therefore the lineage survived. ')
console.log('doc after typing:', await wbuf())
await d.shot(SH+'mk-B-prose-typed.png')
await d.press('Escape')   // back to WRITE-NORMAL
console.log('mode after esc:', await mode())

// STEP 8 cleanup: navigate to the marker chip and strip it.
// markerMotion: ] moves to next marker chip. Then x strips.
await d.press(']')   // jump to a marker chip
console.log('after ] — wchip set?')
await d.shot(SH+'mk-B-prose-markerfound.png')
await d.press('x')   // strip marker
await d.wait(400)
console.log('after x — doc:', await wbuf())
console.log('strip toast:', (await d.text()).split('\n').filter(l=>/strip|marker|removed/i.test(l)).join(' | '))
await d.shot(SH+'mk-B-prose-stripped.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
