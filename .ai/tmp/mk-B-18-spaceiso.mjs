import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
async function rows(){ return await d.pg.evaluate(()=>[...document.querySelectorAll('.row .body, .row')].slice(0,40).map(e=>e.innerText.replace(/\s+/g,' ').slice(0,30))) }
async function benchHead(){ return await d.pg.evaluate(()=>{ const e=[...document.querySelectorAll('.colhead')].find(x=>/BENCH/.test(x.innerText)); return e?e.innerText:null }) }
async function spaceChip(){ return await d.pg.evaluate(()=>{ const t=[...document.querySelectorAll('.seg')].map(e=>e.innerText).filter(Boolean); return t.slice(0,3) }) }

console.log('current space:', JSON.stringify(await spaceChip()), '| bench:', await benchHead())
console.log('rows (first lines):', JSON.stringify((await rows()).filter(r=>/alpha|beta|gamma|birds|Cladistic|Category|Extinction/i.test(r))))

// switch to space 1 with Ctrl-1
await d.press('Control+1', 400)
console.log('\nafter Ctrl-1 — space:', JSON.stringify(await spaceChip()), '| bench:', await benchHead())
console.log('rows in space1:', JSON.stringify((await rows()).filter(r=>/alpha|beta|gamma|birds|Cladistic/i.test(r))))

// switch to space 2 with Ctrl-2
await d.press('Control+2', 400)
console.log('\nafter Ctrl-2 — space:', JSON.stringify(await spaceChip()), '| bench:', await benchHead())
console.log('rows in space2:', JSON.stringify((await rows()).filter(r=>/alpha|beta|gamma|birds|Cladistic/i.test(r))))

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
