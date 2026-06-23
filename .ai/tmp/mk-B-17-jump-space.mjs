import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
async function curRow(){ return await d.pg.evaluate(()=>{ const e=document.querySelector('.row.cur'); return e?e.innerText.replace(/\s+/g,' ').slice(0,70):null }) }
async function toast(){ return await d.pg.evaluate(()=>{ const t=document.querySelector('#toast,.toast'); return t?t.innerText.trim():null }) }
async function spaceChip(){ return await d.pg.evaluate(()=>{ const t=[...document.querySelectorAll('.seg, [class*=space], .spchip')].map(e=>e.innerText).filter(Boolean); return t.slice(0,6) }) }
async function rows(){ return await d.pg.evaluate(()=>document.querySelectorAll('.row').length) }

// STEP 1: fresh workspace via Ctrl-N
console.log('=== STEP 1: Ctrl-N new-space ===')
console.log('rows before:', await rows(), '| space:', JSON.stringify(await spaceChip()))
await d.press('Control+n', 400)
console.log('after Ctrl-N — rows:', await rows(), '| toast:', await toast(), '| space:', JSON.stringify(await spaceChip()))
await d.shot(SH+'mk-B-step1-newspace.png')

// In the fresh space, seed several nodes so we can test ace-jump
await d.press('n'); await d.type('alpha'); await d.press('Enter')
await d.press('n'); await d.type('beta'); await d.press('Enter')
await d.press('n'); await d.type('gamma'); await d.press('Enter')
console.log('\nseeded 3 in new space — rows:', await rows())
console.log('cur (should be on gamma, the last):', await curRow())
await d.shot(SH+'mk-B-jump-3nodes.png')

// JUMP TEST: relative numbers shown. Try pressing a digit then watch — does '2' + verb jump?
// First, does pressing a digit alone show a pending count?
await d.press('2', 250)
console.log('\nafter pressing 2 — pending shown?:', (await d.text()).split('\n').slice(0,4).join(' | '))
await d.shot(SH+'mk-B-jump-pending.png')
// now press 'm' (mark) which applies ace: should mark the node 2 rows from cursor
await d.press('m', 300)
console.log('after 2 then m — toast:', await toast(), '| cur:', await curRow())
await d.shot(SH+'mk-B-jump-marked.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
