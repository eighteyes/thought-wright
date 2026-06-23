import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const d = await drive('http://localhost:8812/')
console.log('=== COLD TEXT ===\n' + await d.text())
await d.shot(SHOTS + '/mk-B-verify-00-cold.png')
console.log('\n=== ACTIVE ===')
console.log(JSON.stringify(await d.active(), null, 2))
await d.press('?')
console.log('\n=== AFTER ? (help) ===\n' + await d.text())
await d.shot(SHOTS + '/mk-B-verify-help.png')
console.log('\nCONSOLE ERRORS:', JSON.stringify(d.errs))
await d.close()
