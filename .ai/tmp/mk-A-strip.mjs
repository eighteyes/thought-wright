import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const status = async () => (await d.text()).split('\n').slice(-1)[0]
const docCol = async () => { const t = await d.text(); const i = t.indexOf('DOC · DECISION MEMO'); return i<0? '(no doc)' : t.slice(i, i+260) }
console.log('COLD DOC:\n', await docCol())

// Enter the doc / prose. The doc is active. Press w to enter PROSE.
await d.press('w', 500); console.log('\nafter w STATUS:', await status())
console.log('DOC:', await docCol())
await d.shot(S+'mk-A-prose-mode.png')

// Try S strip — to remove the reference marker (step 8 cleanup)
await d.press('S', 500); console.log('\nafter S (strip) STATUS:', await status())
console.log('DOC:', await docCol())
await d.shot(S+'mk-A-strip.png')

// Esc out of prose
await d.press('Escape', 400); console.log('\nafter Esc STATUS:', await status())
console.log('DOC:', await docCol())

console.log('\nERRORS:', d.errs)
await d.close()
