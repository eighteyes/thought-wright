// mk-C-spine.mjs — the model-door spine: fork -> operate -> promote -> survives reload
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')

const countProps = () => d.pg.evaluate(()=>document.querySelectorAll('.bench-row.proposal').length)
const countRows  = () => d.pg.evaluate(()=>document.querySelectorAll('.bench-row').length)
async function waitProps(min, ceilingMs=70000){
  const t0=Date.now()
  while(Date.now()-t0<ceilingMs){
    if(await countProps()>=min) return true
    await d.wait(1000)
  }
  return false
}

// workspace + a seed note
await d.press('g'); await d.press('w')
await d.type('spine-ws'); await d.press('Enter', 600)
await d.press('n'); await d.type('Should the verb cache its sonnet round-trips?'); await d.press('Enter', 600)
console.log('seed rows:', await countRows())

// --- spine step 3: fork (Space then f) ---
await d.press(' ')                         // -> AUGMENT
const modePill = await d.visible('#mode-pill')
console.log('mode after Space:', modePill)
await d.press('f')                         // fire fork on selected node
console.log('fork fired; flash:', JSON.stringify(await d.visible('#flash')))
await d.shot(SHOT + 'mk-C-fork-pending.png')
const forkLanded = await waitProps(1)
console.log('=== FORK LANDED ===', forkLanded, 'props:', await countProps(), 'rows:', await countRows())
console.log(await d.text())
await d.shot(SHOT + 'mk-C-fork-landed.png')

// select first proposal on bench
const firstPropIdx = await d.pg.evaluate(()=>{
  const rows=[...document.querySelectorAll('.bench-row')];
  return rows.findIndex(r=>r.classList.contains('proposal'));
})
const curSel = await d.pg.evaluate(()=>{
  const rows=[...document.querySelectorAll('.bench-row')];
  return rows.findIndex(r=>r.classList.contains('sel'));
})
console.log('firstPropIdx:', firstPropIdx, 'curSel:', curSel)
let steps = firstPropIdx - (curSel<0?0:curSel)
while(steps>0){ await d.press('ArrowDown'); steps-- }
while(steps<0){ await d.press('ArrowUp'); steps++ }
console.log('selected after move:', await d.pg.evaluate(()=>{const e=document.querySelector('.bench-row.sel');return e?e.innerText.replace(/\s+/g,' ').slice(0,60):null}))

// --- spine step 4: operate — distill the selected proposal ---
await d.press(' ')                         // AUGMENT
await d.press('d')                         // distill selected
console.log('distill fired; flash:', JSON.stringify(await d.visible('#flash')))
const distilled = await waitProps(2)       // now >=2 proposals (fork outputs + distill output)
console.log('=== DISTILL LANDED ===', distilled, 'props:', await countProps())
await d.shot(SHOT + 'mk-C-operate.png')

// --- spine step 5: promote selected proposal (survives reload) ---
const lastPropIdx = await d.pg.evaluate(()=>{
  const rows=[...document.querySelectorAll('.bench-row')];
  let idx=-1; rows.forEach((r,i)=>{if(r.classList.contains('proposal'))idx=i});
  return idx;
})
const curSel2 = await d.pg.evaluate(()=>{
  const rows=[...document.querySelectorAll('.bench-row')];
  return rows.findIndex(r=>r.classList.contains('sel'));
})
let st2 = lastPropIdx - curSel2
while(st2>0){ await d.press('ArrowDown'); st2-- }
while(st2<0){ await d.press('ArrowUp'); st2++ }
const promotedId = await d.pg.evaluate(()=>{
  const e=document.querySelector('.bench-row.sel .badge'); return e?e.innerText.trim():null
})
console.log('about to promote, sel badge:', promotedId)
await d.press('p')
console.log('promote flash:', JSON.stringify(await d.visible('#flash')))
await d.shot(SHOT + 'mk-C-promote.png')
const committedBefore = await d.pg.evaluate(()=>document.querySelectorAll('.bench-row.committed').length)
console.log('committed rows before reload:', committedBefore)

// --- reload: confirm promoted node persists as committed ---
await d.pg.reload({waitUntil:'load'}); await d.wait(1200)
const committedAfter = await d.pg.evaluate(()=>document.querySelectorAll('.bench-row.committed').length)
const rowsAfter = await countRows()
console.log('=== AFTER RELOAD ===', 'committed:', committedAfter, 'total rows:', rowsAfter)
console.log(await d.text())
await d.shot(SHOT + 'mk-C-reload.png')

console.log('ERRS', d.errs)
await d.close()
