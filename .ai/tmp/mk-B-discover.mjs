import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const txt = await d.text()
console.log('=== VISIBLE TEXT ===')
console.log(txt)
console.log('=== ERRS ===', JSON.stringify(d.errs))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-B-discover.png')
await d.close()
