import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
async function mode(){ return await d.pg.evaluate(()=>{ const m=document.querySelector('.modetag'); return m?m.innerText:null }) }
async function footer(){ return await d.pg.evaluate(()=>{ const f=document.querySelector('.legend, .footer, .keys, footer, #legend, #footer'); if(f) return f.innerText; // fallback: last block of body
  const t=document.body.innerText.split('\n'); return t.slice(-22).join('\n') }) }

// mint + enter write to see the WRITE footer
await d.press('N'); await d.type('footer test'); await d.press('Enter'); await d.wait(400)
await d.press('Enter')   // WRITE-NORMAL
console.log('mode:', await mode())
console.log('=== WRITE-NORMAL FOOTER ===\n'+await footer())
await d.shot(SH+'mk-B-write-footer.png')

// WRONG-THING tests
// 1) press a totally unbound key in HUMAN
await d.press('Escape'); await d.press('Escape')  // back to HUMAN
console.log('\nmode back:', await mode())
const before=await d.text()
await d.press('q')  // unbound
const after=await d.text()
console.log('unbound q changed screen?', before!==after, '| any toast:', after.split('\n').filter(l=>/unknown|invalid|no /i.test(l)).slice(0,2).join(' | '))

// 2) press 'i' (insert→doc) with cursor on a node — already tested works; test 'a' adjudicate with no @marks
await d.press('Space'); await d.press('a'); await d.wait(1500)
console.log('\nadjudicate w/o marks — status:', (await d.text()).split('\n').filter(l=>/adjud|mark|need|two|@/i.test(l)).slice(0,3).join(' | '))
await d.shot(SH+'mk-B-wrong-adjudicate.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
