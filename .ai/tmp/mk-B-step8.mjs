import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tmp' // not used
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const mode = (t) => t.split('\n')[0].trim()
const d = await drive('http://localhost:8812/')
// Re-mint a doc + insert fresh (persisted corpus still has committed node), then write+strip.
// (Re-running from cold page; previous repo-topology-memo doc persists too — but let's drive cleanly:)
let t = await d.text()
console.log('cold doc line:', (t.match(/doc .*/)||[''])[0])

// ensure a document is active; if "doc —", mint one and insert a ref
if (/doc —/.test(t)) {
  await d.press('N',400); await d.type('strip-test-doc',300); await d.press('Enter',500)
  await d.press('ArrowDown',250) // onto committed node
  await d.press('i',600)
}
t = await d.text()
console.log('doc buffer before WRITE:')
console.log((t.match(/DOCUMENT BUFFER[\s\S]{0,180}/)||[''])[0])

// enter WRITE
await d.press('Enter',500)
t = await d.text()
console.log('\nmode:', mode(t), '| modeline:', (t.match(/doc .*/)||[''])[0])

// find marker count indicator if any; screenshot
await d.shot(SH + '/mk-B-verify-8a-write.png')

// ] jump to next marker
await d.press(']',350)
console.log('\nafter ] active:', JSON.stringify(await d.active()))

// i enter INSERT, type prose, Esc
await d.press('i',300)
console.log('after i active:', JSON.stringify(await d.active()))
await d.type('Choosing repo topology is choosing your coupling tax. ',300)
await d.press('Escape',300)
t = await d.text()
console.log('mode after type+Esc:', mode(t))
await d.shot(SH + '/mk-B-verify-8b-prose.png')

// ] to chip, x strip
await d.press(']',300)
await d.press('x',400)
t = await d.text()
console.log('\nafter strip — mode:', mode(t))
// look for zero-marker signal
const sig = t.match(/(clear|metaboliz|no guidepost|0 marker|◆|✓|zero)/i)
console.log('zero/strip signal:', sig ? sig[0] : '(none found)')
console.log('modeline:', (t.match(/doc .*/)||[''])[0])
console.log('WRITE view head:')
console.log(t.split('\n').slice(0,10).join('\n'))
await d.shot(SH + '/mk-B-verify-8c-strip.png')

// Esc saves + leaves
await d.press('Escape',500)
t = await d.text()
console.log('\nafter Esc — mode:', mode(t))
await d.shot(SH + '/mk-B-verify-8d-saved.png')
console.log('\nCONSOLE ERRORS:', JSON.stringify(d.errs))
await d.close()
