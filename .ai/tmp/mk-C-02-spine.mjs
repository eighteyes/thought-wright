import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')

async function poll(label, maxMs = 60000, stepMs = 2000) {
  const start = Date.now()
  let last = await d.text()
  while (Date.now() - start < maxMs) {
    await d.wait(stepMs)
    const t = await d.text()
    if (t !== last) { last = t; }
    // heuristic: stop polling if no "pending"/"…"/pulse markers and text stable
    if (!/pending|projecting|thinking|running|…|\.\.\./i.test(t)) break
  }
  console.log(`--- after ${label} (${Date.now()-start}ms) ---`)
  console.log(last)
  return last
}

console.log('### STEP1: g then w (new workspace)')
await d.press('g'); await d.press('w')
await d.wait(500)
console.log(await d.text())
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot(SHOTS + 'mk-C-s1-newws.png')

console.log('\n### STEP2: n (note) then type')
await d.press('n')
await d.wait(400)
console.log('ACTIVE after n:', JSON.stringify(await d.active()))
console.log(await d.text())
await d.shot(SHOTS + 'mk-C-s2a-note-prompt.png')
await d.type('Should we cache the model responses?')
await d.wait(300)
console.log('ACTIVE after type:', JSON.stringify(await d.active()))
await d.press('Enter')
await d.wait(500)
console.log('--- after note enter ---')
console.log(await d.text())
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot(SHOTS + 'mk-C-s2b-note.png')

console.log('CONSOLE ERRORS:', d.errs)
await d.close()
