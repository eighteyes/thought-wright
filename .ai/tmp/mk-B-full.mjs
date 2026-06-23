import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const log = (l) => console.log('\n========== ' + l + ' ==========')
const d = await drive('http://localhost:8812/')

// STEP 1
log('STEP1 new space (Ctrl-N)')
await d.press('Control+n', 400)
const t1 = await d.text(); console.log(/new space/.test(t1) ? 'OK new space line present' : 'NO new-space line')
await d.shot(S + '/mk-B-verify-1-newspace.png')

// STEP 2
log('STEP2 note->root (n, type, Enter)')
await d.press('n', 300)
await d.type('monorepo or polyrepo?', 300)
await d.press('Enter', 600)
const t2 = await d.text(); console.log(/1 LINES/.test(t2) ? 'OK 1 line (root)' : 'root NOT created')
await d.shot(S + '/mk-B-verify-2-note.png')

// STEP 3 cast/fork via AUGMENT
log('STEP3 cast/fork (Space then f)')
await d.press(' ', 400)
await d.press('f', 1000)
let forked = false
for (let i=0;i<35;i++){ await d.wait(2000); const t=await d.text(); const m=t.match(/(\d+) ON BENCH/); if(m&&+m[1]>0){forked=true; console.log(`OK ${m[1]} proposals on bench (~${(i+1)*2}s)`); break} }
if(!forked) console.log('FORK did not land')
await d.shot(S + '/mk-B-verify-3-fork.png')

// STEP 4 grammar on ephemerals: arrow to a proposal, m marks it (@-strip)
log('STEP4 grammar on ephemerals (arrow to proposal, m mark)')
await d.press('ArrowDown', 250)
await d.press('ArrowDown', 250)
console.log('active before mark:', JSON.stringify(await d.active()))
const before4 = await d.text()
await d.press('m', 400)
const t4 = await d.text()
// @-strip should now show a mark (not "no marks")
const marked = !/no marks — m to mark/.test(t4.split('@')[1]?.split('BENCH')[0]||'') || /1 ON BENCH|MARK|@\s*\n?\S/.test(t4)
console.log('after m, @-strip region:')
console.log(t4.split('\n').slice(0,8).join('\n'))
await d.shot(S + '/mk-B-verify-4-mark.png')

// STEP 5 promote: arrow DOWN to a proposal, p
log('STEP5 promote (arrow to proposal, p)')
const t5pre = await d.text()
await d.press('p', 700)
const t5 = await d.text()
console.log('after p — bench count line:')
console.log((t5.match(/.*ON BENCH.*/)||[''])[0])
console.log((t5.match(/promot.*/i)||['(no promote msg)'])[0])
await d.shot(S + '/mk-B-verify-5-promote.png')

// STEP 5b reload — committed survives
log('STEP5b reload (committed survives)')
await d.pg.reload({ waitUntil: 'load' }); await d.wait(1500)
const t5b = await d.text()
console.log('after reload — LINES line:', (t5b.match(/.*LINES.*/)||[''])[0])
console.log(t5b.split('\n').slice(0,18).join('\n'))
await d.shot(S + '/mk-B-verify-5b-reload.png')

console.log('\nCONSOLE ERRORS:', JSON.stringify(d.errs))
await d.close()
