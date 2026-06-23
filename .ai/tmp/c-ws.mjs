import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
await d.press('g', 200)
await d.press('w', 500)
// type a name
await d.type('alpha', 200)
await d.press('Enter', 800)
console.log('=== AFTER NAMING WORKSPACE alpha ===')
console.log(await d.text())
console.log('--- active element after create ---', JSON.stringify(await d.active()))
console.log('=== ERRS ===', JSON.stringify(d.errs))
await d.close()
