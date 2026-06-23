import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'

// Poll until no .pending placeholders remain AND text is stable. Returns settled text.
async function settle(d, ms = 40000) {
  const t0 = Date.now()
  let last = ''
  while (Date.now() - t0 < ms) {
    const pending = await d.pg.evaluate(() => document.querySelectorAll('.pending').length)
    const txt = await d.text()
    if (pending === 0 && txt === last) return txt
    last = txt
    await d.pg.waitForTimeout(700)
  }
  return await d.text()
}
async function flash(d) { return d.pg.evaluate(() => { const f = document.querySelector('#flash,.flash'); return f ? f.innerText : null }) }
const trim = t => t.split('\n').filter(l => l.trim()).slice(-14).join('\n')
const log = (l, t) => console.log(`\n===== ${l} =====\n${trim(t)}\n[flash] %FLASH%`)

const d = await drive('http://localhost:8811/')
const fl = async () => console.log('   flash:', await flash(d))

// ---- STEP 1: add a note (a) ----
await d.press('a'); await d.type('Should remote work be the default for our team?'); await d.press('Enter', 700)
let t = await settle(d, 8000)
console.log('\n##### STEP 1 — add note #####'); console.log(trim(t)); await fl()
await d.shot(`${SHOTS}/mk-A-verify-1-note.png`)

// ---- STEP 2: cross to AUGMENT, run suggested verb 1 ----
await d.press('Space', 400) // toggle to AUGMENT
console.log('\n[after Space] active=', JSON.stringify(await d.active()))
console.log('[mode line]', trim(await d.text()).split('\n').slice(-6).join(' | '))
await d.press('1') // run suggested/palette verb #1
t = await settle(d, 40000)
console.log('\n##### STEP 2 — augment verb 1 #####'); console.log(trim(t)); await fl()
await d.shot(`${SHOTS}/mk-A-verify-2-verb.png`)

// ---- STEP 3: fork (f) ----
await d.press('f')
t = await settle(d, 60000)
console.log('\n##### STEP 3 — fork #####'); console.log(trim(t)); await fl()
await d.shot(`${SHOTS}/mk-A-verify-3-fork.png`)

console.log('\n=== ERRS ===', JSON.stringify(d.errs))
await d.close()
