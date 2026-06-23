import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const log = (lbl) => d.text().then(t => console.log(`\n=== ${lbl} ===\n` + t))
async function settle(maxMs = 60000) {
  const start = Date.now(); let prev=''; let stable=0
  while (Date.now() - start < maxMs) {
    const t = await d.text()
    if (t === prev) { stable++; if (stable >= 2 && !/pending|…|working/i.test(t)) return t }
    else stable = 0
    prev = t; await d.wait(2000)
  }
  return await d.text()
}
// grab the currently-selected line via DOM (look for a selection class)
async function sel() {
  return await d.pg.evaluate(() => {
    const cands = [...document.querySelectorAll('[class*="sel"], [class*="cursor"], [class*="active"], [aria-selected="true"]')]
    return cands.map(e => ({cls: e.className, txt: (e.innerText||'').slice(0,50)})).slice(0,6)
  })
}

await d.press('n'); await d.type('birds are dinosaurs'); await d.press('Enter')
await d.press('Space'); await d.press('f'); await settle()
console.log('SEL after fork:', JSON.stringify(await sel(), null, 1))

// Try arrow navigation
await d.press('ArrowDown'); console.log('\nSEL after ArrowDown:', JSON.stringify(await sel()))
await d.press('ArrowDown'); console.log('SEL after ArrowDown2:', JSON.stringify(await sel()))
await d.press('ArrowRight'); console.log('SEL after ArrowRight:', JSON.stringify(await sel()))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-B-step4-nav.png')
await log('after arrow nav')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
