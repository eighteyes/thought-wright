import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.wait(150); await d.press('1'); await d.wait(400)

console.log('=== STEP6: D to create document ===')
await d.press('D'); await d.wait(500)
console.log('ACTIVE after D:', JSON.stringify(await d.active()))
console.log(await d.text())
await d.shot(SHOTS + 'mk-C-doc-prompt.png')
// maybe it asks for a name
const act = await d.active()
if (act && act.tag === 'INPUT') {
  await d.type('Cache decision memo'); await d.wait(200)
  await d.press('Enter'); await d.wait(500)
  console.log('--- after naming doc ---')
  console.log(await d.text())
}
await d.shot(SHOTS + 'mk-C-doc-created.png')

console.log('\n=== STEP7: select a node on BENCH then i to project ===')
// ensure focus on bench; select the distill (committed) node
const focusLine = (await d.text()).split('\n')[3]
console.log('focus pane line:', focusLine)
// select first bench node
await d.press('ArrowDown'); await d.wait(250)
const sel = await d.pg.evaluate(()=>(document.querySelector('.bench-row.sel')||{}).innerText?.slice(0,45))
console.log('selected node:', sel)
await d.press('i'); await d.wait(600)
console.log('--- after i (project) ---')
console.log(await d.text())
await d.shot(SHOTS + 'mk-C-projected.png')
console.log('CONSOLE ERRORS:', d.errs)
await d.close()
