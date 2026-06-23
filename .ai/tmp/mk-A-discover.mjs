import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8811/')
console.log('=== INITIAL VISIBLE TEXT ===')
console.log(await d.text())
console.log('\n=== ACTIVE ELEMENT ===', JSON.stringify(await d.active()))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-A-3col-0-initial.png')
console.log('\n=== ERRS ===', d.errs)
await d.close()
