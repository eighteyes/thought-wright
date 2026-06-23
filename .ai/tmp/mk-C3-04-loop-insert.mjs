// mk-C3-04-loop-insert.mjs — converge-loop clear (M) no contamination + insert [^ref] into DOCUMENT
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.press('1', 700)   // land on persisted ws (marks ◆ still set from earlier run)
// CONVERGE LOOP RESET: M clears marks (human-invoked). Confirm advertised + clears.
await d.press('M', 600)
const marks = await (await fetch('http://localhost:8813/marks')).json()
console.log('marks after M clear-all:', JSON.stringify(marks))   // expect []
// INSERT: focus is WORKBENCH; project the focused node into the DOCUMENT as [^ref]
await d.press('i', 900)   // insert focused workbench node as sibling ref
let t = await d.text()
console.log('--- after insert: DOCUMENT should carry a [^ref] guidepost ---')
console.log('DOCUMENT:', (t.split('DOCUMENT')[1]||'').split('WORKBENCH')[0])
// verify the doc body actually contains a [^id] marker via corpus
const nodes = await (await fetch('http://localhost:8813/nodes')).json()
const docNode = nodes.find(n=>n.kind==='document')
console.log('doc body has [^ref]:', /\[\^[a-z0-9-]+\]/i.test(docNode?.label||''), '| body:', JSON.stringify((docNode?.label||'').slice(0,80)))
console.log('--- ERRS ---', d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/C3-04-insert.png')
await d.close()
