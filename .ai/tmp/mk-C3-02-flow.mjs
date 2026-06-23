// mk-C3-02-flow.mjs — the new flow: mark 2 workbench nodes → adjudicate (→QUEUE) → ENTER accept (→WORKBENCH)
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
// fresh session: rebuild the two seeds (localStorage cleared, but corpus persists across drives — so workspace 'three' already exists)
// switch to workspace 1 (g 1) to land on the persisted material
await d.press('g'); await d.press('1', 600)
let t0 = await d.text()
console.log('--- AFTER LAND (workbench should show persisted nodes) ---')
console.log(t0.split('WORKBENCH')[1]?.split('QUEUE')[0])
// mark both workbench nodes
await d.press('m', 400)            // mark first
await d.press('ArrowDown', 300)
await d.press('m', 400)            // mark second
// run adjudicate: Space then a
await d.press(' ', 300)
await d.press('a', 500)
console.log('--- adjudicate fired, waiting 40s for model ---')
await d.wait(40000)
const t1 = await d.text()
console.log('--- AFTER VERB (focus should auto-jump to QUEUE, offer ◦ present) ---')
console.log(t1)
console.log('--- ERRS ---', d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/C3-02-queue.png')
await d.close()
