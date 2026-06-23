// mk-C3-01-cols.mjs — three-column smoke: cold load, columns render, origin split (human add → workbench)
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
// create a workspace (g w), name it
await d.press('g'); await d.press('w'); await d.type('three'); await d.press('Enter', 600)
// note two seeds into the WORKBENCH (focus starts on WORKBENCH)
await d.press('n'); await d.type('cats are independent'); await d.press('Enter', 500)
await d.press('n'); await d.type('dogs are loyal'); await d.press('Enter', 500)
const txt = await d.text()
console.log('--- BODY ---')
console.log(txt)
console.log('--- HAS COLS ---',
  ['DOCUMENT','WORKBENCH','QUEUE'].map(c=>`${c}:${txt.includes(c)}`).join(' '))
console.log('--- ERRS ---', d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/C3-01-cols.png')
await d.close()
