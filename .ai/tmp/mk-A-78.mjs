import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const status = async () => (await d.text()).split('\n').slice(-1)[0]
const docCol = async () => { const t = await d.text(); const i = t.indexOf('DOC · DECISION MEMO'); return i<0? '(no doc found)' : t.slice(i, i+400) }
const dump = async (l) => { console.log('\n## '+l+' ##\n  STATUS:', await status(), '\n  ACTIVE:', JSON.stringify(await d.active()), '\n  DOC:', JSON.stringify(await docCol())) }
await dump('cold (same corpus, doc exists)')

// I'm in DOCUMENT plane. To insert a committed node I must focus one in TREE.
// Try ArrowLeft to move plane to TREE
await d.press('ArrowLeft', 400); await dump('after ArrowLeft (toward tree)')
await d.shot(S+'mk-A-7-focus-tree.png')

// Try focusing the committed DETAIL node: ArrowDown
await d.press('ArrowDown', 400); await dump('after ArrowDown')
await d.shot(S+'mk-A-7-detail-focus.png')

// Now insert it as reference
await d.press('I', 600); await dump('7 after I (insert ref)')
await d.shot(S+'mk-A-s7-ref.png')

// STEP 8: write prose into the doc -> w
await d.press('w', 500); await dump('8a after w')
console.log('ACTIVE for w:', JSON.stringify(await d.active()))
await d.type('Decision: migrate. See the reference above for the steelman case.', 250)
await dump('8b after typing prose')
await d.press('Enter', 600); await dump('8c after Enter (prose committed)')
await d.shot(S+'mk-A-s8-prose.png')
console.log('\nFULL FINAL:\n'+await d.text())

console.log('\nERRORS:', d.errs)
await d.close()
