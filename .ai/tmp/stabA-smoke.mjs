// stabA-smoke.mjs — drive the three-column rebuild of stab A and verify the new flow + spine.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const URL = 'http://localhost:8811/'
const d = await drive(URL)
const log = (...a) => console.log(...a)

// boot
await d.wait(700)
log('--- BOOT TEXT ---')
log((await d.text()).slice(0, 700))
log('ERRS@boot', d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/A-01-boot.png')

// columns present?
const cols = await d.pg.evaluate(() => {
  const h = [...document.querySelectorAll('#regions .hdr')].map(e => e.className.replace('hdr ','')+':'+e.innerText)
  return h
})
log('COLUMN HEADERS', cols)

// ORIGIN SPLIT: human add → WORKBENCH (committed). Press A (seed), type, Enter.
await d.press('A')
await d.wait(300)
await d.type('cats are liquid')
await d.press('Enter', 500)
// second seed for converge loop
await d.press('A'); await d.wait(300)
await d.type('cats are solid')
await d.press('Enter', 600)

const wb1 = await d.pg.evaluate(() => ({
  workbench: [...document.querySelectorAll('.node.workbench')].map(e=>e.querySelector('.label')?.innerText.slice(0,30)),
  queue: [...document.querySelectorAll('.node.queue')].map(e=>e.querySelector('.label')?.innerText.slice(0,30)),
}))
log('AFTER 2 SEEDS — origin split (should be in WORKBENCH, queue empty):', JSON.stringify(wb1))

// CONVERGE LOOP: mark both, adjudicate. Navigate up to first, mark, down, mark.
await d.press('ArrowUp', 250)   // go to first seed
await d.press('m', 300)         // mark
await d.press('ArrowDown', 250) // second seed
await d.press('m', 300)         // mark
const markCount = await d.pg.evaluate(() => document.querySelectorAll('.node.marked').length)
log('MARKED', markCount)

// Space → AUGMENT, j → adjudicate (model, slow)
await d.press(' ', 300)
await d.press('j', 1000)
log('adjudicating… waiting ~40s')
await d.wait(40000)
const afterAdj = await d.pg.evaluate(() => ({
  queue: [...document.querySelectorAll('.node.queue')].map(e=>({glyph:e.querySelector('.glyph')?.innerText, len:(e.querySelector('.label')?.innerText||'').length})),
  msg: document.getElementById('msg').innerText,
}))
log('AFTER ADJUDICATE — should be a proposal in QUEUE (◦):', JSON.stringify(afterAdj))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/A-02-queue.png')

// NEW FLOW: focus is on the queue proposal → ENTER accepts → WORKBENCH
const focusedIsQueue = await d.pg.evaluate(() => {
  const cur = document.querySelector('.node.current')
  return cur ? cur.className.includes('queue') : false
})
log('FOCUS ON QUEUE PROPOSAL?', focusedIsQueue)
await d.press('Enter', 1500)   // accept
const afterAccept = await d.pg.evaluate(() => ({
  workbench: [...document.querySelectorAll('.node.workbench')].map(e=>({glyph:e.querySelector('.glyph')?.innerText, lbl:(e.querySelector('.label')?.innerText||'').slice(0,24)})),
  queue: document.querySelectorAll('.node.queue').length,
  msg: document.getElementById('msg').innerText,
}))
log('AFTER ENTER/ACCEPT — proposal should now be committed in WORKBENCH (●), queue smaller:', JSON.stringify(afterAccept))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/A-03-accepted.png')

// DOCUMENT: D mint doc, then I insert focused workbench node
await d.press('D', 300)
await d.type('Findings')
await d.press('Enter', 800)
// move back to workbench to focus a committed node, then insert
await d.press('ArrowRight', 400)  // doc → workbench
const onWb = await d.pg.evaluate(() => { const c=document.querySelector('.node.current'); return c?c.className:'(none)' })
log('AFTER →: focus class', onWb)
await d.press('I', 800)           // insert ref into doc
const afterInsert = await d.pg.evaluate(() => ({
  msg: document.getElementById('msg').innerText,
  docBody: document.querySelector('.doccol.active .dbody')?.innerText.slice(0,80),
}))
log('AFTER INSERT:', JSON.stringify(afterInsert))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/A-04-doc.png')

log('ERRS@end', d.errs)
await d.close()
