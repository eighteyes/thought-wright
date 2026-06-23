import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const log = (lbl) => d.text().then(t => console.log(`\n=== ${lbl} ===\n` + t))
async function settle(maxMs = 60000) {
  const start = Date.now(); let prev=''; let stable=0
  while (Date.now() - start < maxMs) {
    const t = await d.text()
    if (t === prev) { stable++; if (stable >= 2 && !/pending|…|working/i.test(t)) return t }
    else stable = 0
    prev = t
    await d.wait(2000)
  }
  return await d.text()
}

await d.press('n'); await d.type('birds are dinosaurs'); await d.press('Enter')
await d.press('Space')   // AUGMENT

// STEP 3: fork
await d.press('f')
await log('IMMEDIATELY after f (pending?)')
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-B-step3-fork-pending.png')
const settled = await settle()
console.log('\n=== FORK SETTLED ===\n' + settled)
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-B-step3-fork-done.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
