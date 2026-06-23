// mk-C3-03-accept.mjs — ENTER accept (queue→workbench), then full reload to confirm persistence
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.press('1', 600)   // land on persisted workspace
// Tab to QUEUE (DOC→WORKBENCH→QUEUE = 2 tabs from DOC; we land on WORKBENCH, so 1 tab)
await d.press('Tab', 300)   // WORKBENCH -> QUEUE
let pre = await d.text()
const qPre = pre.split('QUEUE')[1] || ''
console.log('--- QUEUE before accept ---'); console.log(qPre)
// ENTER accepts the focused offer
await d.press('Enter', 1500)
let post = await d.text()
console.log('--- AFTER ENTER (offer should be committed in WORKBENCH, queue empty) ---')
console.log('WORKBENCH:', (post.split('WORKBENCH')[1]||'').split('QUEUE')[0])
console.log('QUEUE:', post.split('QUEUE')[1])
console.log('--- ERRS ---', d.errs)
await d.close()

// SECOND drive = fresh cleared-localStorage session — confirm the accepted node persisted
const d2 = await drive('http://localhost:8813/')
await d2.press('g'); await d2.press('1', 700)
const r = await d2.text()
const wb = (r.split('WORKBENCH')[1]||'').split('QUEUE')[0]
console.log('--- RELOAD (fresh session) WORKBENCH ---')
console.log(wb)
console.log('persisted adjudicate node present:', /adjudic/i.test(wb))
console.log('--- ERRS2 ---', d2.errs)
await d2.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/C3-03-reload.png')
await d2.close()
