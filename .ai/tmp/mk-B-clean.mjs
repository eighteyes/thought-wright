import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const log = (l) => console.log('\n========== ' + l + ' ==========')
const benchN = (t) => { const m = t.match(/(\d+) ON BENCH/); return m ? +m[1] : -1 }
const linesN = (t) => { const m = t.match(/(\d+) LINES/); return m ? +m[1] : -1 }
const mode = (t) => t.split('\n')[0].trim()
const d = await drive('http://localhost:8812/')

// STEP 1 new space
log('STEP1 new space (Ctrl-N)')
await d.press('Control+n', 400)
let t = await d.text()
console.log('mode:', mode(t), '| new-space line:', /new space/.test(t))
await d.shot(S + '/mk-B-verify-1-newspace.png')

// STEP 2 note -> root
log('STEP2 note->root (n,type,Enter)')
await d.press('n', 300)
await d.type('monorepo or polyrepo?', 300)
await d.press('Enter', 600)
t = await d.text()
console.log('mode:', mode(t), '| LINES:', linesN(t), '| root present:', /monorepo or polyrepo\?/.test(t))
await d.shot(S + '/mk-B-verify-2-note.png')

// STEP 3 cast/fork — Space then f, poll until HUMAN + bench>0
log('STEP3 cast/fork (Space,f)')
const baseBench = benchN(t)
await d.press(' ', 400)
t = await d.text(); console.log('after Space mode:', mode(t))
await d.press('f', 1200)
let forked = false
for (let i=0;i<40;i++){
  await d.wait(2000); t = await d.text()
  if (mode(t)==='HUMAN' && benchN(t) > Math.max(baseBench,0)) { forked=true; console.log(`OK fork landed: ${benchN(t)} on bench, mode=${mode(t)} (~${(i+1)*2}s)`); break }
}
if(!forked) console.log('FORK FAIL — mode:', mode(t), 'bench:', benchN(t))
await d.shot(S + '/mk-B-verify-3-fork.png')

// STEP 4 grammar on ephemerals: navigate to a bench proposal, m mark
log('STEP4 grammar on ephemerals (arrow to proposal, m)')
// move down into bench; print active+focus each step
for (let i=0;i<3;i++){ await d.press('ArrowDown',250) }
t = await d.text()
console.log('before mark — mode:', mode(t))
await d.press('m', 500)
t = await d.text()
const atStrip = t.split('@')[1]?.split(/BENCH \/ TREE/)[0]?.trim() || ''
console.log('after m — @-strip region:', JSON.stringify(atStrip.slice(0,120)))
console.log('marked (no longer "no marks"):', !/no marks/.test(atStrip))
await d.shot(S + '/mk-B-verify-4-mark.png')

// STEP 5 promote: focus a proposal, p ; expect bench decreases
log('STEP5 promote (p) — expect bench count drop')
const benchBefore = benchN(t)
await d.press('p', 800)
t = await d.text()
const benchAfter = benchN(t)
console.log(`bench ${benchBefore} -> ${benchAfter} | promote msg:`, (t.match(/promot.*/i)||['(none)'])[0])
await d.shot(S + '/mk-B-verify-5-promote.png')

// STEP 5b reload — committed survives
log('STEP5b reload — committed survives')
const linesBefore = linesN(t)
await d.pg.reload({ waitUntil:'load' }); await d.wait(1800)
t = await d.text()
console.log(`LINES before=${linesBefore} after reload=${linesN(t)} | bench=${benchN(t)}`)
console.log('tree after reload:')
console.log(t.split('\n').slice(0,20).join('\n'))
await d.shot(S + '/mk-B-verify-5b-reload.png')

console.log('\nCONSOLE ERRORS:', JSON.stringify(d.errs))
await d.close()
