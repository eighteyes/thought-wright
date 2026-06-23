import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.wait(150); await d.press('1'); await d.wait(400)

async function poll(label, maxMs = 75000, stepMs = 3000) {
  const start = Date.now()
  let last = await d.text()
  while (Date.now() - start < maxMs) {
    await d.wait(stepMs)
    const t = await d.text()
    last = t
    const pending = /pending|projecting|thinking|running|forking|casting|distilling|adjudic|synth|working|pulse|…/i.test(t)
    const nodeCount = await d.pg.evaluate(()=>document.querySelectorAll('.bench-row').length)
    process.stdout.write(`  [${Math.round((Date.now()-start)/1000)}s nodes=${nodeCount} pending=${pending}]\n`)
    if (!pending) break
  }
  console.log(`--- after ${label} (${Date.now()-start}ms) ---`)
  console.log(last)
  return last
}

// select the 'should-' node (ArrowDown to it)
await d.press('ArrowDown'); await d.wait(250)
const before = await d.pg.evaluate(()=>({sel:(document.querySelector('.bench-row.sel')||{}).innerText, n:document.querySelectorAll('.bench-row').length}))
console.log('selected before fork:', JSON.stringify(before))

console.log('\n### FORK: Space then f')
await d.press('Space'); await d.wait(400)
console.log('after Space — text snippet:')
console.log((await d.text()).split('\n').slice(0,6).join(' | '))
console.log('ACTIVE after space:', JSON.stringify(await d.active()))
await d.shot(SHOTS + 'mk-C-fork-armed.png')
await d.press('f'); await d.wait(600)
console.log('immediately after f:')
console.log((await d.text()))
await d.shot(SHOTS + 'mk-C-fork-pending.png')
await poll('fork', 90000)
await d.shot(SHOTS + 'mk-C-fork-done.png')
const after = await d.pg.evaluate(()=>document.querySelectorAll('.bench-row').length)
console.log('NODE COUNT after fork:', after)
console.log('CONSOLE ERRORS:', d.errs)
await d.close()
