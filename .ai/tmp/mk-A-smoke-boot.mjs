import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8811/'); await d.wait(800)
// open help overlay, confirm clear + converge-loop advertised
await d.press('?', 400)
const help = await d.pg.evaluate(()=>document.getElementById('peek').innerText)
console.log('help mentions "clear all marks"?', /clear all marks/i.test(help))
console.log('help mentions "Converge loop"?', /Converge loop/i.test(help))
await d.press('Escape', 300)
console.log('BOOT ERRS', d.errs)
await d.close()
