// mk-C3-06-termcheck.mjs — confirm render() now paints WORKBENCH-correct footer (no "bench")
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.press('1', 600)
const t = await d.text()
console.log('contains stale " bench":', /\bbench\b/i.test(t.replace(/workbench/ig,'')))
console.log('DOCUMENT footer line:', (t.match(/Tab → \w+ to write/)||['(n/a)'])[0])
await d.press('Tab', 300)  // to QUEUE? no: WORKBENCH was focus, Tab -> QUEUE
await d.press('Tab', 300)  // QUEUE -> DOCUMENT
const t2 = await d.text()
console.log('DOC-focus hint:', (t2.match(/Tab → \w+/g)||[]).join(' | '))
console.log('--- ERRS ---', d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/C3-06-term.png')
await d.close()
