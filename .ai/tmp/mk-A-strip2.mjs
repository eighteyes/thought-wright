import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/'.replace('/tmp/','/tests/shots/')
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const status = async () => (await d.text()).split('\n').slice(-1)[0]
const docCol = async () => { const t = await d.text(); const i = t.indexOf('DOC · DECISION MEMO'); return i<0? '(no doc)' : t.slice(i, i+200) }

await d.press('w', 500); console.log('PROSE entered:', await status())
console.log('DOC:', await docCol())
// try n to jump/select a chip, then S to strip
await d.press('n', 400); console.log('\nafter n:', await status()); console.log('DOC:', await docCol())
await d.shot(SH+'mk-A-chip-jump.png')
await d.press('S', 400); console.log('\nafter S post-n:', await status()); console.log('DOC:', await docCol())
await d.shot(SH+'mk-A-strip-attempt2.png')
// try Enter (peek/jump) then S
await d.press('Enter', 400); console.log('\nafter Enter:', await status()); console.log('DOC:', await docCol())
await d.press('S', 400); console.log('after S post-Enter:', await status()); console.log('DOC:', await docCol())

console.log('\nERRORS:', d.errs)
await d.close()
