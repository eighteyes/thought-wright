// mk-C-cold.mjs — capture cold-boot states + non-model fixes for stab-C
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')

// 0) COLD boot — fresh corpus, no workspace yet. Capture doc hint + empty states.
console.log('=== COLD BOOT TEXT ===')
console.log(await d.text())
await d.shot(SHOT + 'mk-C-cold-boot.png')

// Fix #6: cold DOC hint. focus starts on BENCH, so doc-hint should read "Tab → DOC to write".
// Tab into DOC to see the backslash-pointing hint + (no document — \ to write) title.
await d.press('Tab')
console.log('=== AFTER TAB → DOC (cold) ===')
console.log(await d.text())
const docHint = await d.visible('#doc-hint')
const docTitle = await d.visible('#doc-title')
console.log('DOC-HINT:', JSON.stringify(docHint))
console.log('DOC-TITLE:', JSON.stringify(docTitle))
await d.shot(SHOT + 'mk-C-cold-doc.png')

// Fix #2: ? opens help HUD
await d.press('?')
const hudOn = await d.pg.evaluate(() => document.querySelector('#hud').classList.contains('on'))
const hudText = await d.visible('#hud')
console.log('=== HUD (? pressed) ===')
console.log('HUD-ON:', hudOn)
console.log('HUD-TEXT:', JSON.stringify(hudText))
await d.shot(SHOT + 'mk-C-help-hud.png')
// close hud
await d.press('?')

// Fix #3: arrows advertised — check HUD keys string in BENCH vs DOC·OUTLINE
await d.press('Tab') // back to BENCH
await d.press('?')
const benchHud = await d.visible('#hud-keys')
console.log('=== BENCH HUD KEYS ===')
console.log(JSON.stringify(benchHud))
await d.press('Tab') // DOC again (still no doc -> OUTLINE)
const docHud = await d.visible('#hud-keys')
console.log('=== DOC HUD KEYS ===')
console.log(JSON.stringify(docHud))
await d.press('?')

console.log('ERRS', d.errs)
await d.close()
