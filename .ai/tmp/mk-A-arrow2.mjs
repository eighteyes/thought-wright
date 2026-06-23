import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const status = async () => (await d.text()).split('\n').slice(-1)[0]
const docCol = async () => { const t = await d.text(); const i = t.indexOf('DOC ·'); return i<0?'(no doc)':t.slice(i,i+170).replace(/\n/g,' | ') }
console.log('doc now:', await docCol())

// focus committed ROOT (top of tree). Cold: ArrowDown to land on first committed node.
await d.press('ArrowDown', 300)
console.log('focus status:', await status())
// Insert it as a ref into the doc
await d.press('I', 500); console.log('after I:', await status(), '|', await docCol())
await d.shot(SH+'mk-A-fresh-chip.png')

// Now a cold user: enter PROSE, the footer says "n jump · S strip". Try S first (it'll type). Then try arrowing caret onto the chip and S.
await d.press('w', 400); console.log('PROSE:', await status(), '|', await docCol())
await d.press('S', 250); console.log('S#1 (expect literal):', await docCol())
// recovery a cold user tries: arrow LEFT toward the chip, retry S each step
let stripped=false
for (let i=0;i<30;i++){
  await d.press('ArrowLeft', 100)
  const s = await status()
  if (/guidepost|→ /.test(s)) console.log('  [L'+i+']', s)
  await d.press('S', 120)
  const dc = await docCol()
  if (/stripped|section clear/.test(await status())) { console.log('  STRIPPED at L'+i, await status()); stripped=true; break }
}
console.log('arrow-strip worked?', stripped)
console.log('final doc:', await docCol())
await d.shot(SH+'mk-A-arrow-strip-result.png')

console.log('\nERRORS:', d.errs)
await d.close()
