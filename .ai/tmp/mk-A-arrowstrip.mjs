import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
// FRESH corpus so a chip exists unstripped
import { execSync } from 'node:child_process'
const d = await drive('http://localhost:8811/')
const status = async () => (await d.text()).split('\n').slice(-1)[0]
const docCol = async () => { const t = await d.text(); const i = t.indexOf('DOC ·'); return i<0?'(no doc)':t.slice(i,i+150).replace(/\n/g,' | ') }

// Build a fresh doc+ref quickly is expensive (model). Instead reuse: if a guidepost remains, use it.
// Check current doc state:
console.log('initial doc:', await docCol())
await d.press('w', 400); console.log('PROSE:', await status(), '|', await docCol())
// A cold user, after S typed a letter, would try arrowing the caret to the chip then S.
// Walk caret LEFT across the prose toward the chip, trying S after each step.
for (let i=0;i<25;i++){
  await d.press('ArrowLeft', 120)
  const s = await status()
  if (/guidepost|chip|→ /.test(s)) console.log('  [left '+i+'] status:', s)
}
console.log('after arrowing left, status:', await status(), '|', await docCol())
await d.press('S', 300)
console.log('after S (post-arrow):', await status(), '|', await docCol())
await d.shot(SH+'mk-A-arrow-strip.png')

console.log('\nERRORS:', d.errs)
await d.close()
