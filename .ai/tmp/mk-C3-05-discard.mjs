// mk-C3-05-discard.mjs — fork a node → 2 offers in QUEUE → x discards one (evaporates, no file)
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.press('1', 700)
// fork the focused workbench node (Space then f) → multiple framings into QUEUE
await d.press(' ', 300); await d.press('f', 500)
console.log('fork fired, waiting 40s'); await d.wait(40000)
let before = await (await fetch('http://localhost:8813/nodes')).json()
const propsBefore = before.filter(n=>n.status==='proposal').length
console.log('proposals in QUEUE after fork:', propsBefore)
let t = await d.text()
console.log('focus after fork:', t.split('focus')[1]?.split('doc')[0]?.trim())
// discard the focused queue offer with x
await d.press('x', 1200)
let after = await (await fetch('http://localhost:8813/nodes')).json()
const propsAfter = after.filter(n=>n.status==='proposal').length
console.log('proposals after x discard:', propsAfter, '(should be', propsBefore-1, ')')
console.log('--- ERRS ---', d.errs)
await d.close()
