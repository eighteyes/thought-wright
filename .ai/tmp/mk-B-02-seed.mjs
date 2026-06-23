import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const log = (lbl) => d.text().then(t => console.log(`\n=== ${lbl} ===\n` + t))

// STEP 2: seed note
await d.press('n')
await log('AFTER n (note mode?)')
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-B-step2-n.png')

// type a thought
await d.type('birds are dinosaurs')
await log('AFTER typing thought')
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.press('Enter')
await log('AFTER Enter (commit note?)')
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-B-step2-seeded.png')

// TOGGLE TEST: undo the note
await d.press('u')
await log('AFTER u (undo note)')
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-B-step2-undo.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
