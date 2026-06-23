// mk-C-spine2.mjs — re-verify: promoted node committed in its own ws after reload + a clean operate (distill lands)
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
const countProps = () => d.pg.evaluate(()=>document.querySelectorAll('.bench-row.proposal').length)
const countCommitted = () => d.pg.evaluate(()=>document.querySelectorAll('.bench-row.committed').length)
async function waitProps(min, ceilingMs=70000){
  const t0=Date.now()
  while(Date.now()-t0<ceilingMs){ if(await countProps()>=min) return true; await d.wait(1000) }
  return false
}

// switch to spine-ws (workspace 2) where the promoted fork node lives
await d.press('g'); await d.press('2', 800)
console.log('=== SPINE-WS BENCH (after switch) ===')
console.log(await d.text())
const committed = await countCommitted()
const props = await countProps()
console.log('committed rows:', committed, 'proposal rows:', props)
const committedLabels = await d.pg.evaluate(()=>[...document.querySelectorAll('.bench-row.committed .lbl')].map(e=>e.innerText.slice(0,40)))
console.log('committed labels:', JSON.stringify(committedLabels))
await d.shot(SH + 'mk-C-promoted-persisted.png')

// --- clean OPERATE: distill a committed node, WAIT for it to land (no reload race) ---
const firstCommittedIdx = await d.pg.evaluate(()=>[...document.querySelectorAll('.bench-row')].findIndex(r=>r.classList.contains('committed')))
const curSel = await d.pg.evaluate(()=>[...document.querySelectorAll('.bench-row')].findIndex(r=>r.classList.contains('sel')))
let steps = firstCommittedIdx - (curSel<0?0:curSel)
while(steps>0){ await d.press('ArrowDown'); steps-- }
while(steps<0){ await d.press('ArrowUp'); steps++ }
const propsBefore = await countProps()
console.log('props before distill:', propsBefore, 'selected:', await d.pg.evaluate(()=>{const e=document.querySelector('.bench-row.sel');return e?e.innerText.replace(/\s+/g,' ').slice(0,50):null}))
await d.press(' ')   // AUGMENT
await d.press('d')   // distill
console.log('distill flash:', JSON.stringify(await d.visible('#flash')))
const landed = await waitProps(propsBefore+1)
console.log('=== DISTILL LANDED (clean) ===', landed, 'props now:', await countProps())
console.log('post-distill flash:', JSON.stringify(await d.visible('#flash')))
await d.shot(SH + 'mk-C-operate-clean.png')

console.log('ERRS', d.errs)
await d.close()
