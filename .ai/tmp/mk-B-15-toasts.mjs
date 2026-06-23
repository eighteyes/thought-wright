import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
async function toast(){ return await d.pg.evaluate(()=>{ const t=document.querySelector('#toast,.toast'); return t?{txt:t.innerText, cls:t.className, shown:getComputedStyle(t).opacity}:null }) }
async function status(){ return await d.pg.evaluate(()=>{ // the opline/status text near document buffer
  const all=[...document.querySelectorAll('*')].filter(e=>e.children.length===0 && /minted|noted|promot|undid|inserted|committed|struck|discard/i.test(e.textContent||''))
  return all.map(e=>e.textContent.trim()).slice(0,3) }) }

// seed + fork to get proposals, navigate, promote, read toast/status FAST
await d.press('n'); await d.type('toast seed'); await d.press('Enter')
await d.press('ArrowDown')  // onto a node
console.log('before promote — toast:', JSON.stringify(await toast()), '| status:', JSON.stringify(await status()))
await d.press('p', 200)
console.log('right after p (200ms) — toast:', JSON.stringify(await toast()), '| status:', JSON.stringify(await status()))
await d.wait(1500)
console.log('after 1.5s — toast:', JSON.stringify(await toast()), '| status:', JSON.stringify(await status()))

// discard toggle: discard a node then check undo
await d.press('n'); await d.type('disposable'); await d.press('Enter')
await d.press('d', 250)
console.log('\nafter d (discard) — status:', JSON.stringify(await status()), '| toast:', JSON.stringify(await toast()))
await d.press('u', 400)
console.log('after u (undo discard) — status:', JSON.stringify(await status()), '| toast:', JSON.stringify(await toast()))

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
