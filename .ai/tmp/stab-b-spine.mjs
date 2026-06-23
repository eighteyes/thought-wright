// stab-b-spine.mjs — finish the 8-step spine + mechanical PRESERVE checks on the three-column rebuild.
// column motion · ? HUD advertises new keys · Space-first nudge · favicon · insert ●→doc · write · strip marker.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const URL = 'http://localhost:8812/'
const log = (...a)=>console.log(...a)
const d = await drive(URL)

// favicon route
const fav = await d.pg.evaluate(()=>fetch('/favicon.ico').then(r=>r.status))
log('favicon status (204):', fav)

// ? HUD advertises accept/discard/insert/column motion
await d.press('?', 400)
let hud = await d.visible('#helphud')
log('? HUD open:', /keys/i.test(hud||''))
log('  advertises accept:', /accept/i.test(hud||''), '| discard ◦:', /discard/i.test(hud||''),
    '| insert:', /insert/i.test(hud||''), '| focus col:', /focus col/i.test(hud||''))
await d.press('Escape', 300)

// Space-first nudge: press an AUGMENT key (a) in HUMAN → should nudge, not fire
await d.press('a', 400)
let toast = await d.visible('#toast')
log('Space-first nudge on a:', /press Space first/i.test(toast||''))

// column motion: focus moves doc←→queue. start workbench. ArrowLeft → document; ArrowRight twice → queue.
await d.press('ArrowLeft', 300)
let foot = await d.visible('#writecol')
let docFocused = await d.pg.evaluate(()=>document.getElementById('writecol').classList.contains('colfocus'))
log('ArrowLeft focuses DOCUMENT col:', docFocused)
await d.press('ArrowRight', 250); await d.press('ArrowRight', 250)
let qFocused = await d.pg.evaluate(()=>document.getElementById('queuecol').classList.contains('colfocus'))
log('ArrowRight×2 focuses QUEUE col:', qFocused)

// DOCUMENT SPINE: mint a doc, note a seed (workbench), insert it, write prose, strip the marker.
await d.press('ArrowLeft', 250) // back toward workbench
await d.press('N', 300); await d.type('My Deliverable', 200); await d.press('Enter', 700)   // mint doc
await d.press('n', 300); await d.type('load-bearing claim', 200); await d.press('Enter', 700) // workbench seed (focus workbench)
// insert: i projects the workbench node into the doc as [^ref]
await d.press('i', 600)
let t = await d.text()
log('doc has [^ ref chip after insert:', /\^load-bearing|\^/.test(t))
// move focus to document, Enter to write, type prose, Esc
await d.press('ArrowLeft', 300)  // focus document
await d.press('Enter', 400)      // enterWrite
await d.press('i', 300)          // INSERT submode
await d.type('This is my own prose. ', 300)
await d.press('Escape', 300)     // back to WRITE-NORMAL
// strip the marker: ] to jump to a marker, x to strip
await d.press(']', 300)
await d.press('x', 500)
t = await d.text()
log('after strip — toast:', (await d.visible('#toast')||'').slice(0,80))
log('doc body shows my prose:', /my own prose/i.test(t))
await d.press('Escape', 300)  // leave write

log('SPINE ERRS', d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/stab-b-spine.png')
await d.close()
