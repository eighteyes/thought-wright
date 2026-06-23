import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const status = async () => (await d.text()).split('\n').slice(-1)[0]
const docCol = async () => { const t = await d.text(); const i = t.indexOf('DOC · DECISION MEMO'); return i<0?'(no doc)':t.slice(i,i+160) }

await d.press('w', 500); console.log('PROSE:', await status()); console.log('DOC:', await docCol())
// Tab should jump to guidepost chip
await d.press('Tab', 400); console.log('\nafter Tab:', await status()); console.log('DOC:', await docCol())
await d.shot(SH+'mk-A-tab-to-chip.png')
// Now S should strip (caret on chip)
await d.press('S', 400); console.log('\nafter S (on chip):', await status()); console.log('DOC:', await docCol())
await d.shot(SH+'mk-A-stripped.png')

console.log('\nERRORS:', d.errs)
await d.close()
