import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')

async function poll(label, maxMs = 70000, stepMs = 2500) {
  const start = Date.now()
  let last = await d.text()
  while (Date.now() - start < maxMs) {
    await d.wait(stepMs)
    const t = await d.text()
    last = t
    if (!/pending|projecting|thinking|running|forking|casting|distilling|adjudic|synth|…/i.test(t)) break
  }
  console.log(`--- after ${label} (${Date.now()-start}ms) ---`)
  console.log(last)
  return last
}

console.log('### STEP1: g w, name workspace, Enter')
await d.press('g'); await d.press('w'); await d.wait(400)
console.log('ACTIVE after g w:', JSON.stringify(await d.active()))
await d.type('caching question'); await d.wait(200)
await d.press('Enter'); await d.wait(600)
console.log('--- after naming ws ---')
console.log(await d.text())
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot(SHOTS + 'mk-C-s1-newws.png')

console.log('\n### STEP2: n note')
await d.press('n'); await d.wait(400)
console.log('ACTIVE after n:', JSON.stringify(await d.active()))
await d.type('Should we cache the model responses?'); await d.wait(200)
await d.press('Enter'); await d.wait(700)
console.log('--- after note ---')
console.log(await d.text())
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot(SHOTS + 'mk-C-s2-note.png')

// add a second note to have material
console.log('\n### add a second note for richer bench')
await d.press('n'); await d.wait(300)
await d.type('Latency matters more than cost here.'); await d.wait(200)
await d.press('Enter'); await d.wait(600)
console.log(await d.text())

// try motion keys to see selection
console.log('\n### MOTION: ArrowDown / ArrowUp / j / k')
await d.press('ArrowDown'); await d.wait(300)
console.log('after ArrowDown:'); console.log(await d.text())
await d.shot(SHOTS + 'mk-C-s2-select.png')

console.log('CONSOLE ERRORS:', d.errs)
await d.close()
