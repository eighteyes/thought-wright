import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS='/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const url='http://localhost:8813/'
const wbody=d=>d.pg.evaluate(()=>document.querySelector('#work-body')?.innerText||'')
const qbody=d=>d.pg.evaluate(()=>document.querySelector('#queue-body')?.innerText||'')
const focusPane=d=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
const markCount=d=>d.pg.evaluate(()=>document.querySelectorAll('#work-body [class*=mark],#work-body .marked,#work-body [data-mark]').length)
const waitQueue=async d=>{ for(let i=0;i<18;i++){ await d.wait(3000); const q=await qbody(d); if(/◦/.test(q)&&q.length>80){return q} } return await qbody(d) }

const d = await drive(url)
await d.press('g',150); await d.press('w',400); await d.type('converge',150); await d.press('Enter',600)

async function ensureWork(){ for(let t=0;t<3;t++){ if(await focusPane(d)==='work-pane') break; await d.press('Tab',300) } }
async function addNote(txt){ await d.press('n',300); await d.type(txt,150); await d.press('Enter',400) }

// ---- PASS 1 ----
await ensureWork()
await addNote('thesis: privacy is a right')
await addNote('antithesis: transparency serves the public')
console.log('=== PASS1 workbench (2 notes) ===')
console.log((await wbody(d)).slice(0,300))
// mark both with m
await ensureWork()
await d.press('ArrowDown',150); await d.press('m',300)
await d.press('ArrowDown',150); await d.press('m',300)
const wbMarked1 = await wbody(d)
console.log('PASS1 marked workbench (look for mark glyphs):')
console.log(wbMarked1.slice(0,300))
const markGlyphs1 = (wbMarked1.match(/[✓✗▣◼■◆★»]|MARK|marked/gi)||[])
console.log('mark indicators:', markGlyphs1)
// merge = Space a (adjudicate over marked set)
await d.press('Space',300); await d.press('a',400)
const q1 = await waitQueue(d)
console.log('=== PASS1 QUEUE after merge (adjudicate over 2 marked) ===')
console.log(q1.slice(0,500))
await d.shot(SHOTS+'mk-C-3col-A-merge1.png')

// ---- CLEAR marks with M ----
await ensureWork()
await d.press('M',400)
const wbCleared = await wbody(d)
console.log('=== after M clear-marks (marks gone) ===')
console.log(wbCleared.slice(0,300))
console.log('mark indicators after clear:', (wbCleared.match(/[✓✗▣◼■◆★»]|marked/gi)||[]))

// ---- PASS 2: add 2 FRESH notes, mark both, merge again ----
await addNote('claim: AI alignment is solvable')
await addNote('counter: alignment is fundamentally underspecified')
console.log('=== PASS2 workbench (should now have 4 nodes, 0 marks) ===')
console.log((await wbody(d)).slice(0,400))
// navigate to the 2 NEW nodes and mark ONLY them
await ensureWork()
// mark the two fresh notes - go to top then mark the new ones; simplest: arrow to each new one
// We mark by walking; just mark 2 nodes (the newest). Use Home-ish: press ArrowUp many, then target.
// Instead mark current + next two newest. Select fresh nodes by name check.
const ids = await d.pg.evaluate(()=>Array.from(document.querySelectorAll('#work-body [class*=node],#work-body [class*=card],#work-body li,#work-body .row')).map(n=>n.innerText.slice(0,40).replace(/\n/g,' ')))
console.log('workbench node order:', JSON.stringify(ids))
// mark exactly the two new ones by navigating: reset to top
for(let i=0;i<6;i++) await d.press('ArrowUp',80)
// walk down, mark when on an alignment node
for(let i=0;i<8;i++){
  const cur = await d.pg.evaluate(()=>{const s=document.querySelector('#work-body [class*=sel],#work-body .selected,#work-body [aria-selected=true]');return s?s.innerText.slice(0,50).replace(/\n/g,' '):''})
  if(/alignment|alignment is|AI alignment|underspecified/i.test(cur)){ await d.press('m',250) }
  await d.press('ArrowDown',120)
}
const wbMarked2 = await wbody(d)
console.log('=== PASS2 marked (only fresh 2 should be marked) ===')
console.log(wbMarked2.slice(0,400))
await d.press('Space',300); await d.press('a',400)
const q2 = await waitQueue(d)
console.log('=== PASS2 QUEUE after merge#2 ===')
console.log(q2.slice(0,600))
await d.shot(SHOTS+'mk-C-3col-B-merge2.png')
console.log('CONVERGE ERRS', JSON.stringify(d.errs))
await d.close()
