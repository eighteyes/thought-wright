import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
// create workspace
await d.press('g', 200)
await d.press('w', 600)
console.log('=== AFTER g w ===')
console.log(await d.text())
console.log('--- probe help HUD (?) ---')
await d.press('?', 400)
const help = await d.pg.evaluate(() => {
  const h = document.querySelector('[class*=help],[class*=hud],[class*=overlay],[class*=modal],dialog')
  return h ? h.innerText : '(no help overlay element found)'
})
console.log(help)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-C-help.png')
await d.press('?', 300) // close
await d.press('Escape', 300)
console.log('=== ERRS ===', JSON.stringify(d.errs))
await d.close()
