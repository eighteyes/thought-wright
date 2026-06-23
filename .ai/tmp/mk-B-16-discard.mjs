import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
async function toast(){ return await d.pg.evaluate(()=>{ const t=document.querySelector('#toast,.toast'); return t?t.innerText.trim():null }) }
async function count(){ return await d.pg.evaluate(()=>document.querySelectorAll('.row').length) }

await d.press('n'); await d.type('disposable thought'); await d.press('Enter')
console.log('after note — rows:', await count(), '| toast:', await toast())
// cursor is on root after note; discard it
await d.press('d', 250)
console.log('after d — rows:', await count(), '| toast:', await toast())
await d.press('u', 350)
console.log('after u — rows:', await count(), '| toast:', await toast())
// edit toggle: e on a node
await d.press('n'); await d.type('editable'); await d.press('Enter')
await d.press('e', 250)
console.log('\nafter e — active:', JSON.stringify(await d.active()), '| toast:', await toast())
await d.press('Escape', 250)
console.log('after esc from edit — toast:', await toast())
console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
