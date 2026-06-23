import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
const log = (...a) => console.log(...a)

// 1. Create workspace: g then w
await d.press('g', 200); await d.press('w', 600)
log('--- after g w ---')
log(await d.text())

// 2. Press n to add a note — check what gets focus
await d.press('n', 400)
log('--- after n (active element) ---')
log(JSON.stringify(await d.active()))

// 3. Type content + Enter
await d.type('remote work destroys company culture', 300)
log('--- after typing (active) ---')
log(JSON.stringify(await d.active()))
await d.press('Enter', 500)
log('--- after Enter ---')
log(await d.text())

// inspect node DOM structure
const struct = await d.pg.evaluate(() => {
  const nodes = [...document.querySelectorAll('[class*=node],[class*=item],[class*=row],[class*=card],[data-id]')]
  return nodes.slice(0,12).map(n => ({ cls: String(n.className).slice(0,60), id: n.id||n.dataset.id||'', txt: n.innerText.replace(/\s+/g,' ').slice(0,80) }))
})
log('--- NODE STRUCTURE ---')
log(JSON.stringify(struct, null, 2))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-C-flow-probe.png')
await d.close()
