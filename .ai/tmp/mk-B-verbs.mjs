import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
// note a seed first so there's a node to augment
await d.press('n', 300)
await d.type('first thought about cats', 200)
await d.press('Enter', 600)
console.log('=== AFTER NOTE ===')
console.log(await d.text())
// enter AUGMENT to see verbs
await d.press('Space', 500)
console.log('=== AUGMENT MODE (verbs) ===')
console.log(await d.text())
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-B-augment-verbs.png')
console.log('=== ERRS ===', JSON.stringify(d.errs))
await d.close()
