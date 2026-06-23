import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const U = 'http://localhost:8811/'
const d = await drive(U)
const kh = async () => await d.visible('#keyhint')
console.log('=== COLD footer (HUMAN) ===')
console.log(JSON.stringify(await kh()))

console.log('\n=== press ? (help HUD) ===')
await d.press('?')
console.log('peek on?', await d.pg.evaluate(()=>document.getElementById('peek').classList.contains('on')))
console.log('peek text:', (await d.visible('#peek')||'').slice(0,400))
await d.press('?') // close

console.log('\n=== HUMAN wrong-mode verb f (should hint Space) ===')
await d.press('f')
console.log('msg:', await d.visible('#msg'))

console.log('\n=== open note prompt (a), check footer dims + focus ===')
await d.press('a')
console.log('prompt on?', await d.pg.evaluate(()=>document.getElementById('prompt').classList.contains('on')))
console.log('footer while prompt:', await kh())
console.log('activeElement:', JSON.stringify(await d.active()))
await d.press('Escape')

console.log('\n=== AUGMENT footer (Space) ===')
await d.press(' ')
console.log('augment footer:', await kh())
console.log('AUGMENT wrong-mode verb a (should hint Esc):')
await d.press('a')
console.log('msg:', await d.visible('#msg'))
await d.press('Escape')

console.log('\nERRS', d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/A-precheck-cold.png')
await d.close()
