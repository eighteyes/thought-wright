// stab-b-preserve.mjs — PRESERVE-LIST checks for the three-column stab B rebuild.
// 1. Converge loop: C clear → note 2 → mark 2 → Space,a adjudicate → ENTER accept; repeat; no contamination.
// 2. Persistence: accepted committed material survives a FRESH drive() (cleared localStorage) → still in workbench.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const URL = 'http://localhost:8812/'
const log = (...a)=>console.log(...a)

async function adjudicateLoop(d, a, b, tag){
  // clear marks (human-invoked, advertised C)
  await d.press('C', 400)
  // note two distinct thoughts (land in workbench, focus workbench)
  await d.press('n', 300); await d.type(a, 200); await d.press('Enter', 600)
  await d.press('n', 300); await d.type(b, 200); await d.press('Enter', 600)
  // mark the focused (beta), arrow up, mark (alpha) — both committed workbench nodes
  await d.press('m', 300)
  await d.press('ArrowUp', 250)
  await d.press('m', 300)
  let t = await d.text()
  const marksLine = (t.match(/@[^\n]*/)||['?'])[0]
  log(`[${tag}] marks strip:`, marksLine.slice(0,90))
  // Space → AUGMENT, a → adjudicate (reads marks). ~35s.
  await d.press('Space', 300)
  await d.press('a', 500)
  await d.wait(40000)
  t = await d.text()
  const qline = (t.match(/queue · proposals[^\n]*/i)||['?'])[0]
  log(`[${tag}] after adjudicate:`, qline)
  // ENTER accepts the queue offer (focus parked on queue)
  await d.press('Enter', 1500)
  t = await d.text()
  log(`[${tag}] after accept — workbench:`, (t.match(/workbench · committed[^\n]*/i)||['?'])[0],
      '| queue:', (t.match(/queue · proposals[^\n]*/i)||['?'])[0])
  return t
}

const d = await drive(URL)
log('=== CONVERGE LOOP RUN 1 ===')
await adjudicateLoop(d, 'tabs win for cohesion', 'spaces win for portability', 'run1')
log('=== CONVERGE LOOP RUN 2 (contamination probe) ===')
// before run2, check that clearing actually resets: text should show "cleared" path; we just re-run.
let t2 = await adjudicateLoop(d, 'monolith ships faster early', 'microservices scale teams', 'run2')
// contamination probe: after run2's clear+mark2, marks should be exactly the run2 pair (2), never 4.
log('CONVERGE ERRS', d.errs)
await d.close()

// PERSISTENCE: fresh session (new browser context = cleared localStorage). Accepted committed nodes must
// still appear in the workbench (membership persisted server-side as node.space).
log('=== PERSISTENCE: FRESH SESSION ===')
const d2 = await drive(URL)
const t = await d2.text()
log('fresh-session workbench line:', (t.match(/workbench · committed[^\n]*/i)||['?'])[0])
log('fresh-session shows alpha seed:', /alpha seed/.test(t))
log('fresh-session shows committed glyph ●:', /●/.test(t))
log('PERSIST ERRS', d2.errs)
await d2.close()
