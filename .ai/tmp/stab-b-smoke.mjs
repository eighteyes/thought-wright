// stab-b-smoke.mjs — cold keyboard drive of the three-column rebuild of stab B.
// Verifies: three columns render; HUMAN note → workbench; model verb → queue; ENTER accepts queue→workbench.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const URL = 'http://localhost:8812/'
const d = await drive(URL)
const log = (...a)=>console.log(...a)

// 0. columns render
let t = await d.text()
log('--- BOOT TEXT (head) ---')
log(t.split('\n').slice(0,12).join('\n'))
log('HAS document col:', /document/i.test(t), '| workbench:', /workbench/i.test(t), '| queue:', /queue/i.test(t))

// 1. ORIGIN SPLIT: human note → workbench (committed). n opens input bar, type, Enter.
await d.press('n', 300)
await d.type('alpha seed thought', 200)
await d.press('Enter', 600)
// add a second seed for the converge loop later
await d.press('n', 300)
await d.type('beta seed thought', 200)
await d.press('Enter', 600)
t = await d.text()
log('--- AFTER 2 NOTES ---')
log('workbench has alpha:', /alpha seed/.test(t), '| beta:', /beta seed/.test(t))

// 2. MODEL VERB → QUEUE. Focus a workbench node (already focused), Space → AUGMENT, f → fork. ~30s.
await d.press('Space', 300)          // AUGMENT
log('pressing f (fork) — waiting for model ~30s')
await d.press('f', 500)
await d.wait(38000)
t = await d.text()
log('--- AFTER FORK ---')
log('queue offers line:', (t.match(/queue · proposals[^\n]*/i)||['?'])[0])
log('queue shows offers (◦):', /◦/.test(t))

// 3. ENTER accepts focused queue item → workbench. After fork, focus parked on queue.
await d.press('Enter', 1500)
t = await d.text()
log('--- AFTER ENTER (accept) ---')
log('workbench kept count line:', (t.match(/workbench · committed[^\n]*/i)||['?'])[0])
log('queue offers line:', (t.match(/queue · proposals[^\n]*/i)||['?'])[0])

log('ERRS', d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/stab-b-3col.png')
await d.close()
