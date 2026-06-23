import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const log = (lbl) => d.text().then(t => console.log(`\n=== ${lbl} ===\n` + t))
// poll until text stops containing pending markers OR changes settle
async function settle(maxMs = 40000, lbl='') {
  const start = Date.now(); let prev = ''
  while (Date.now() - start < maxMs) {
    const t = await d.text()
    const pending = /pending|\.\.\.|working|thinking|augment(ing)?\b/i.test(t) && /pending|…|\.\.\./.test(t)
    if (t === prev && !/pending|…/i.test(t)) { return t }
    prev = t
    await d.wait(1500)
  }
  return await d.text()
}

// re-seed
await d.press('n'); await d.type('birds are dinosaurs'); await d.press('Enter')
await log('seeded again')

// STEP 3: enter AUGMENT
await d.press('Space')
await log('AFTER Space (AUGMENT mode)')
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-B-step3-augment.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
