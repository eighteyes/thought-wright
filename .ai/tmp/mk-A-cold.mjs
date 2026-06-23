import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
console.log('=== COLD FIRST SCREEN ===\n' + await d.text())
await d.shot(S + 'mk-A-cold.png')
console.log('\n=== ACTIVE ELEMENT ===', JSON.stringify(await d.active()))
// try help overlays
await d.press('?'); console.log('\n=== AFTER ? ===\n' + await d.text())
await d.shot(S + 'mk-A-help-q.png')
await d.press('Escape')
await d.press('h'); console.log('\n=== AFTER h ===\n' + await d.text())
await d.shot(S + 'mk-A-help-h.png')
await d.press('Escape')
console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
