import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'

// Poll until no "pending/pulse" markers remain in DOM, or timeout. Returns settled text.
async function settle(d, ms = 30000) {
  const t0 = Date.now()
  while (Date.now() - t0 < ms) {
    const pending = await d.pg.evaluate(() =>
      document.querySelectorAll('.pending, .pulse, [data-status="pending"], .pulsing').length)
    if (pending === 0) {
      // also require the text to be stable for one more tick
      const a = await d.text()
      await d.pg.waitForTimeout(600)
      const b = await d.text()
      if (a === b) return b
    } else {
      await d.pg.waitForTimeout(700)
    }
  }
  return await d.text()
}

const log = (label, txt) => console.log(`\n===== ${label} =====\n${txt}`)

const d = await drive('http://localhost:8811/')
log('S0 COLD', await d.text())

// STEP 1 — Add a note (a) in HUMAN
await d.press('a')
console.log('\n[after a] active=', JSON.stringify(await d.active()))
await d.type('Should remote work be the default for our team?')
await d.shot(`${SHOTS}/mk-A-verify-1a-typing.png`)
// commit the note — try Enter
await d.press('Enter', 600)
let t = await settle(d, 8000)
log('S1 after note add', t)
await d.shot(`${SHOTS}/mk-A-verify-1-note.png`)
console.log('\n[after note] active=', JSON.stringify(await d.active()))

console.log('\n=== ERRS so far ===', JSON.stringify(d.errs))
await d.close()
