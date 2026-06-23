// mk-A-fixcheck.mjs — behavioral verification of the 5 mechanical fixes on STAB A
// Drives each fix and reads the observable (DOM text / d.errs / shot). No LLM needed.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const flash = d => d.pg.evaluate(() => (document.getElementById('msg')||{}).textContent)
const keyhint = d => d.pg.evaluate(() => (document.getElementById('keyhint')||{}).innerText)
const peekOn = d => d.pg.evaluate(() => { const p=document.getElementById('peek'); return p ? p.classList.contains('on') : false })
const peekText = d => d.pg.evaluate(() => { const p=document.getElementById('peek'); return p ? p.innerText.slice(0,200) : '' })
const promptDisplay = d => d.pg.evaluate(() => { const p=document.getElementById('prompt'); return p?getComputedStyle(p).display:'none' })
const curId = d => d.pg.evaluate(() => { const c=document.querySelector('.node.current .label'); return c?c.innerText.slice(0,40):null })
const R = {}

const d = await drive('http://localhost:8811/')

// ---- FIX 1: favicon — check console errors / requestfailed for favicon ----
// Force a favicon hit explicitly to be sure the browser requested it.
await d.pg.evaluate(() => fetch('/favicon.ico').then(r=>r.status).catch(()=>'err'))
await d.wait(400)
const favStatus = await d.pg.evaluate(() => fetch('/favicon.ico').then(r=>r.status).catch(()=>'err'))
R.fix1_favicon = { status: favStatus, errsWithFavicon: d.errs.filter(e=>/favicon/i.test(e)) }
console.log('FIX1 favicon', JSON.stringify(R.fix1_favicon))

// ---- FIX 3 (arrow motion advertised): footer in HUMAN should advertise arrows ----
R.fix3_arrowsAdvertised = (await keyhint(d)).match(/move|←↑↓→/) ? (await keyhint(d)).slice(0,60) : 'NOT ADVERTISED'
console.log('FIX3 keyhint:', await keyhint(d))

// Seed two nodes so we have navigable targets, observe selection moves.
await d.press('a'); await d.type('Alpha root thought'); await d.press('Enter', 600)
await d.press('a'); await d.type('Beta child thought'); await d.press('Enter', 600)
const curAfterSeed = await curId(d)
await d.shot(S + 'mk-A-fix-3a-selected.png')
// Move up to parent (Beta is child of Alpha) — selection should change to Alpha
await d.press('ArrowUp', 400)
const curAfterUp = await curId(d)
R.fix3_motion = { advertised: R.fix3_arrowsAdvertised, before: curAfterSeed, afterUp: curAfterUp, changed: curAfterSeed !== curAfterUp, currentVisible: !!curAfterUp }
console.log('FIX3 motion', JSON.stringify(R.fix3_motion))
await d.shot(S + 'mk-A-fix-3b-moved.png')

// ---- FIX 2: ? opens help HUD ----
await d.press('?', 400)
R.fix2_help = { peekOn: await peekOn(d), text: await peekText(d) }
console.log('FIX2 help peekOn', R.fix2_help.peekOn, 'text:', R.fix2_help.text.slice(0,80))
await d.shot(S + 'mk-A-fix-2-help.png')
await d.press('?', 300)  // toggle closed
R.fix2_help.toggleClosed = !(await peekOn(d))
console.log('FIX2 toggle closed:', R.fix2_help.toggleClosed)

// ---- FIX 5: dead-verb nudge (press an AUGMENT verb while in HUMAN) ----
await d.press('f', 300)
R.fix5_nudge = { flash: await flash(d) }
console.log('FIX5 nudge flash:', R.fix5_nudge.flash)
await d.shot(S + 'mk-A-fix-5-nudge.png')

// ---- FIX 4: footer dims/changes while name prompt open + seed does NOT leak into title ----
const footerBefore = await keyhint(d)
const bodyBeforePrompt = await d.text()
await d.press('A', 400)  // seedRoot opens a name prompt
R.fix4 = { promptDisplay: await promptDisplay(d), footerBefore: footerBefore.slice(0,50) }
const footerDuring = await keyhint(d)
R.fix4.footerDuring = footerDuring.slice(0,60)
R.fix4.footerChanged = footerBefore !== footerDuring
await d.shot(S + 'mk-A-fix-4a-promptopen.png')
// type a distinctive seed string; assert it does NOT appear in any title/header outside the input
const SEED = 'ZZ_LEAKCHECK_SEED_STRING_QQ'
await d.type(SEED, 400)
const titleText = await d.pg.evaluate(() => {
  // gather all title-ish surfaces: doc headers, region headers, node kind/label, status bar (excluding the input field)
  const hdrs = [...document.querySelectorAll('.doccol .dt, .region-ind, #regions .hdr, .node .label, .node .kind, #status .keys')]
  return hdrs.map(e=>e.innerText).join(' | ')
})
const inputVal = await d.pg.evaluate(() => (document.getElementById('promptin')||{}).value)
R.fix4.seedInInput = (inputVal||'').includes(SEED)
R.fix4.seedLeakedToTitle = titleText.includes(SEED)
R.fix4.footerDuringIsModal = /typing|prompt has the keyboard|inert/i.test(footerDuring)
await d.shot(S + 'mk-A-fix-4b-typed.png')
console.log('FIX4', JSON.stringify(R.fix4))
// cancel the prompt cleanly (Esc) — confirm footer restores
await d.press('Escape', 400)
R.fix4.footerAfter = (await keyhint(d)).slice(0,50)
R.fix4.footerRestored = (await keyhint(d)) === footerBefore
console.log('FIX4 after esc footerRestored:', R.fix4.footerRestored)

console.log('\n===== FIXCHECK RESULTS =====')
console.log(JSON.stringify(R, null, 2))
console.log('\nALL ERRS:', JSON.stringify(d.errs))
await d.close()
