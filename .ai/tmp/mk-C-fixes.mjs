// mk-C-fixes.mjs — non-model fixes that need a workspace + bench selection
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')

async function selClass(sel){ return await d.pg.evaluate(s=>{const e=document.querySelector(s);return e?e.className:null},sel) }
async function benchSelText(){ return await d.pg.evaluate(()=>{const e=document.querySelector('.bench-row.sel');return e?e.innerText.replace(/\s+/g,' '):null}) }

// --- spine step 1: workspace (g w) — opens inline prompt ---
await d.press('g'); await d.press('w')
await d.type('cockpit-trial'); await d.press('Enter', 600)
console.log('=== AFTER g w (workspace) ===')
console.log(await d.text())
await d.shot(SHOT + 'mk-C-ws.png')

// --- spine step 2: seed note (n) ---
await d.press('n')
await d.type('Should we add a caching layer to the structure call?')
await d.press('Enter', 600)
// add a second seed so distill/mark has material
await d.press('n')
await d.type('Caching risks staleness when the corpus is struck.')
await d.press('Enter', 600)
console.log('=== AFTER two notes ===')
console.log(await d.text())
console.log('BENCH SEL:', await benchSelText())
await d.shot(SHOT + 'mk-C-notes.png')

// --- Fix #3: arrow motion + selection visible on bench ---
await d.press('ArrowDown')
const sel1 = await benchSelText()
await d.press('ArrowUp')
const sel2 = await benchSelText()
console.log('=== ARROW MOTION ===')
console.log('after Down:', sel1)
console.log('after Up  :', sel2)
console.log('sel class present:', await d.pg.evaluate(()=>!!document.querySelector('.bench-row.sel')))

// --- Fix #8: dead-verb press on bench (HUMAN) -> "press Space first" ---
const benchBefore = await d.pg.evaluate(()=>document.querySelectorAll('.bench-row').length)
await d.press('f')   // verb key with no Space
const flashF = await d.visible('#flash')
const benchAfterF = await d.pg.evaluate(()=>document.querySelectorAll('.bench-row').length)
console.log('=== DEAD VERB (f) ===')
console.log('FLASH:', JSON.stringify(flashF))
console.log('bench count before/after:', benchBefore, benchAfterF)
await d.shot(SHOT + 'mk-C-deadverb.png')

// --- Fix #7: random prose key on bench -> "typing? Tab → DOC" nudge, no verb fired ---
await d.press('z')
const flashZ = await d.visible('#flash')
const benchAfterZ = await d.pg.evaluate(()=>document.querySelectorAll('.bench-row').length)
console.log('=== BENCH PROSE (z) ===')
console.log('FLASH:', JSON.stringify(flashZ))
console.log('bench count after z:', benchAfterZ)

// --- spine step 6+7: document + insert reference marker ---
// mark a node so we can also test promote later. Select first node, insert into doc.
await d.press('Tab')      // focus DOC (auto doc exists from workspace creation)
console.log('=== DOC pane title ===', await d.visible('#doc-title'))
await d.press('Tab')      // back to BENCH
// insert selected bench node into doc as [^id]
await d.press('i')
const flashI = await d.visible('#flash')
console.log('=== INSERT REF (i) ===', JSON.stringify(flashI))
await d.press('Tab')      // DOC to view outline
console.log('=== DOC OUTLINE after insert ===')
console.log(await d.text())
const guideCount = await d.visible('#guide-count')
console.log('GUIDE-COUNT:', JSON.stringify(guideCount))
await d.shot(SHOT + 'mk-C-insert.png')

// --- Fix #5: enter WRITE via \, type, confirm auto-newline (no jam) ---
await d.press('\\')       // OUTLINE -> WRITE (enterWriteFresh)
const wstate1 = await d.visible('#docstate-pill')
const active1 = await d.active()
console.log('=== ENTER WRITE (\\) ===')
console.log('docstate:', wstate1, 'active:', JSON.stringify(active1))
await d.type('Caching is worth it for repeated verbs.')
const taVal = await d.pg.evaluate(()=>document.querySelector('#doc-textarea').value)
console.log('TEXTAREA VALUE after typing:', JSON.stringify(taVal))
await d.shot(SHOT + 'mk-C-write.png')

// --- Fix #4: Esc exits WRITE -> OUTLINE ---
await d.press('Escape', 500)
const wstate2 = await d.visible('#docstate-pill')
const active2 = await d.active()
console.log('=== ESC EXITS WRITE ===')
console.log('docstate after Esc:', wstate2, 'active:', JSON.stringify(active2))
await d.shot(SHOT + 'mk-C-esc.png')

// --- spine step 8: write + strip a marker ---
// re-enter write, strip the [^id] token via Backspace
await d.press('\\')       // WRITE again
// place caret right after a [^ token: type then backspace-strip is complex; instead test tryStripChip
// move caret to end of the ref line by selecting all then End is hard headless; just confirm strip path:
const beforeStrip = await d.pg.evaluate(()=>{
  const ta=document.querySelector('#doc-textarea');
  // find a [^id] token, put caret just after it
  const m = ta.value.match(/\[\^[a-zA-Z0-9_-]+\]/);
  if(!m) return {found:false};
  const pos = ta.value.indexOf(m[0]) + m[0].length;
  ta.focus(); ta.setSelectionRange(pos,pos);
  return {found:true, token:m[0], pos, val:ta.value};
})
console.log('=== STRIP SETUP ===', JSON.stringify(beforeStrip))
await d.press('Backspace', 400)
const afterStrip = await d.pg.evaluate(()=>document.querySelector('#doc-textarea').value)
const flashStrip = await d.visible('#flash')
console.log('AFTER BACKSPACE val:', JSON.stringify(afterStrip))
console.log('FLASH:', JSON.stringify(flashStrip))
await d.shot(SHOT + 'mk-C-strip.png')
await d.press('Escape', 400)  // back to OUTLINE

console.log('ERRS', d.errs)
await d.close()
