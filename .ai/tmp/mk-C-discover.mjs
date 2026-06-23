import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
console.log('=== BODY TEXT ===')
console.log(await d.text())
console.log('=== ERRS ===', d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-C-initial.png')
await d.close()
