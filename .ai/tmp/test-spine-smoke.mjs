// test-spine-smoke.mjs — re-verify the 8-step spine completes after the persistence edit (no NEW console errors)
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const log=[]
// 1 fresh workspace: Ctrl-N
await d.press('Control+n'); log.push('1 new-space')
// 2 seed note
await d.press('n'); await d.type('spine seed root'); await d.press('Enter'); log.push('2 noted')
// 3 fork (model) — give it time
await d.press('Space'); await d.press('f'); log.push('3 fork dispatched'); await d.wait(35000)
const afterFork = await d.text()
const forked = /proposal|fork|angle|BENCH .* \d+ ON BENCH/i.test(afterFork) && afterFork.split('\n').length > 12
// 4 operate: move down to an angle and distill
await d.press('ArrowDown'); await d.press('Space'); await d.press('t'); log.push('4 distill dispatched'); await d.wait(35000)
// 5 promote + reload
await d.press('p'); log.push('5 promote'); await d.wait(800)
await d.pg.reload({waitUntil:'load'}); await d.wait(1200)
const afterReload = await d.text()
const survives = afterReload.includes('spine seed root')
// 6 doc: N title Enter Enter
await d.press('N'); await d.type('smoke essay'); await d.press('Enter'); await d.press('Enter'); log.push('6 doc'); await d.wait(500)
// 7 back to HUMAN, select a node, insert
await d.press('Escape'); await d.wait(200)
await d.press('i'); log.push('7 insert'); await d.wait(500)
// 8 write prose + strip marker
await d.press('Enter');         // enter WRITE
await d.press('i'); await d.type('my own prose here'); await d.press('Escape')
await d.press(']'); await d.press('x'); log.push('8 strip'); await d.wait(500)
const final = await d.text()
console.log('STEPS:', log.join(' | '))
console.log('fork landed angles:', forked)
console.log('seed survives reload:', survives)
console.log('NEW console errs (excl favicon):', d.errs.filter(e=>!e.includes('favicon')))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/spine-smoke-final.png')
const noNewErr = d.errs.filter(e=>!e.includes('favicon')).length===0
console.log('SPINE SMOKE:', (survives && noNewErr) ? 'PASS' : 'CHECK')
await d.close()
