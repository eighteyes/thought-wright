import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
// fresh corpus session
const d = await drive('http://localhost:8811/')
const status = async () => (await d.text()).split('\n').slice(-1)[0]
const dump = async (l) => console.log('## '+l+' :: '+ await status())

// help silent test
await dump('cold')
await d.press('?', 250); await dump('after ? (help?)')
await d.press('h', 250); await dump('after h (help?)')
await d.press('Escape', 250)

// wrong thing: press p with nothing focused on a clean ws? (current corpus has nodes) -> test promote on committed (already committed)
// First test x (discard) as promote-undo on the committed DETAIL.
// Navigate: focus committed node. ArrowDown to reach it.
await d.press('ArrowDown', 300); await dump('ArrowDown')
await d.press('x', 500); await dump('after x (discard committed?)')
await d.shot(SH+'mk-A-discard.png')
console.log('SCREEN top:\n'+(await d.text()).split('\n').slice(0,4).join('\n'))

// WRONG-THING test: press a verb-only-in-AUGMENT key (f) while in HUMAN
await d.press('f', 300); await dump('after f in HUMAN (silent?)')
// press j in HUMAN
await d.press('j', 300); await dump('after j in HUMAN (silent?)')

console.log('\nERRORS:', d.errs)
await d.close()
