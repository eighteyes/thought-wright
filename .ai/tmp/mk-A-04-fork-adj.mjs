import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
async function settle(d, ms = 60000) {
  const t0 = Date.now(); let last = ''
  while (Date.now() - t0 < ms) {
    const pending = await d.pg.evaluate(() => document.querySelectorAll('.pending').length)
    const txt = await d.text()
    if (pending === 0 && txt === last) return txt
    last = txt; await d.pg.waitForTimeout(700)
  }
  return await d.text()
}
const flash = d => d.pg.evaluate(() => { const f = document.querySelector('#flash,.flash'); return f ? f.innerText : null })
const statusLine = async d => (await d.text()).split('\n').filter(l => /marked|HUMAN|AUGMENT|BENCH|TREE/.test(l)).join(' | ')
const benchCount = d => d.pg.evaluate(() => document.querySelectorAll('.node.bench').length)
const trim = t => t.split('\n').filter(l => l.trim()).slice(-10).join('\n')

const d = await drive('http://localhost:8811/')
// STEP 1 note
await d.press('a'); await d.type('Should remote work be the default for our team?'); await d.press('Enter', 700)
await settle(d, 8000)
console.log('S1 status:', await statusLine(d), '| flash:', await flash(d))

// We are focused on the new note (TREE). Fork the ORIGINAL question into conflicting branches.
// STEP 3 first (fork) so we have siblings to adjudicate. Cross to AUGMENT.
await d.press('Space', 400)
console.log('S3 pre-fork mode:', await statusLine(d))
await d.press('f')
console.log('S3 fork flash immediately:', await flash(d))
let t = await settle(d, 90000)
console.log('S3 fork done | bench nodes:', await benchCount(d), '| flash:', await flash(d))
console.log('S3 tail:\n' + trim(t))
await d.shot(`${SHOTS}/mk-A-verify-3-fork.png`)

// STEP 2 augment verb on a framing — run suggested verb 1 on current bench node
await d.press('Space', 400) // re-arm AUGMENT
console.log('S2 mode:', await statusLine(d))
await d.press('1')
console.log('S2 verb flash:', await flash(d))
t = await settle(d, 60000)
console.log('S2 done | bench:', await benchCount(d), '| flash:', await flash(d))
await d.shot(`${SHOTS}/mk-A-verify-2-verb.png`)

console.log('\nERRS:', JSON.stringify(d.errs))
await d.close()
