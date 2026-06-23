// smoke-stab-B.mjs — cold-drive smoke for stab-B usability fixes
// Verifies: ? help HUD toggle, dead-key hint, F1 undo-after-discard (no 500 + restore), partial spine.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const d = await drive('http://localhost:8812/')

const hudOn = () => d.pg.evaluate(() => document.querySelector('#helphud')?.classList.contains('on'))
const toastTxt = () => d.pg.evaluate(() => document.querySelector('#toast')?.textContent || '')
const benchTxt = () => d.pg.evaluate(() => document.querySelector('#bench')?.innerText || '')

console.log('--- cold screen mode tag ---')
console.log(await d.visible('#modetag'))

// FIX 5: ? opens help HUD
await d.press('?')
const open1 = await hudOn()
await d.shot(`${SHOT}/B-help-hud-open.png`)
console.log('FIX5 ? opens helphud:', open1)
await d.press('?')
const open2 = await hudOn()
console.log('FIX5 ? closes helphud:', open2 === false)
await d.press('?'); const open3 = await hudOn()
await d.press('Escape'); const open4 = await hudOn()
console.log('FIX5 Esc closes helphud:', open3 === true && open4 === false)

// FIX 6: labeled AUGMENT verb pressed in HUMAN -> hint toast
await d.press('f')
const t6 = await toastTxt()
console.log('FIX6 dead-key hint toast:', JSON.stringify(t6))
console.log('FIX6 mentions Space:', /Space/i.test(t6))

// FIX 6 control: a genuinely-unbound key stays silent (no hint)
await d.wait(2300)
await d.press('q')
const tq = await toastTxt()
console.log('FIX6 control (q unbound) toast empty/cleared:', JSON.stringify(tq))

// FIX 2 / F1: note -> discard -> undo. Must NOT 500 and SHOULD restore the node.
console.log('--- F1 repro: n -> type -> Enter -> d -> u ---')
await d.press('n', 350)
await d.type('disposable thought', 300)
await d.press('Enter', 600)
const afterNote = await benchTxt()
console.log('after note, bench has node:', /disposable/i.test(afterNote))
await d.press('d', 600)
const afterDiscard = await benchTxt()
const discToast = await toastTxt()
console.log('after discard toast:', JSON.stringify(discToast))
console.log('after discard, node gone from bench:', !/disposable/i.test(afterDiscard))
await d.press('u', 800)
const afterUndo = await benchTxt()
const undoToast = await toastTxt()
console.log('after undo toast:', JSON.stringify(undoToast))
console.log('FIX2 node RESTORED to bench:', /disposable/i.test(afterUndo))
await d.shot(`${SHOT}/B-after-undo-restore.png`)

// FIX 3 / F2: N new-doc toast should signpost "press Enter to write"
console.log('--- F2: N -> title -> Enter (commit) ---')
await d.press('N', 350)
await d.type('my essay', 300)
await d.press('Enter', 600)
const docToast = await toastTxt()
console.log('FIX3 new-doc toast:', JSON.stringify(docToast))
console.log('FIX3 signposts Enter-to-write:', /press Enter to write/i.test(docToast))
await d.press('Enter', 400)
const modeAfter = await d.visible('#modetag')
console.log('FIX3 second Enter -> WRITE mode:', modeAfter)

// FIX 4: footer advertises arrows + selection contrast
const footerTxt = await d.visible('#hud')
console.log('FIX4 footer mentions arrows:', /↑↓|move/i.test(footerTxt))
const curBg = await d.pg.evaluate(() => {
  const r = document.querySelector('.row.cur'); return r ? getComputedStyle(r).backgroundColor : 'none'
})
console.log('FIX4 .row.cur background:', curBg)

console.log('--- CONSOLE ERRS ---')
console.log('errs:', JSON.stringify(d.errs))
console.log('has 500:', d.errs.some(e => /500/.test(e)))
console.log('has favicon 404:', d.errs.some(e => /favicon/i.test(e)))
await d.close()
