import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.wait(150); await d.press('1'); await d.wait(400)

const snap = () => d.pg.evaluate(() => ({
  modeLine: document.body.innerText.split('\n')[1] || '',
  n: document.querySelectorAll('.bench-row').length,
  sel: (document.querySelector('.bench-row.sel')||{}).innerText?.slice(0,55),
}))
async function pollVerb(label, maxMs=90000, stepMs=3000){
  const start=Date.now()
  while(Date.now()-start<maxMs){
    await d.wait(stepMs); const s=await snap()
    process.stdout.write(`  [${Math.round((Date.now()-start)/1000)}s n=${s.n} mode=${s.modeLine}]\n`)
    if(/HUMAN/.test(s.modeLine) && Date.now()-start>4500) break
  }
  console.log(`--- after ${label} (${Date.now()-start}ms) ---`)
  console.log(await d.text())
}

// navigate to a fork node (3rd-5th nodes). ArrowDown a few times.
let s = await snap(); console.log('start:', JSON.stringify(s))
await d.press('ArrowDown'); await d.press('ArrowDown'); await d.wait(300)
s = await snap(); console.log('selected (target for op):', JSON.stringify(s))

console.log('\n### OPERATE: distill (Space then d) on a fork node')
await d.press('Space'); await d.wait(300)
console.log('mode after Space:', (await d.text()).split('\n')[1])
await d.press('d'); await d.wait(500)
console.log('after d, modeLine:', (await snap()).modeLine)
await pollVerb('distill', 90000)
await d.shot(SHOTS + 'mk-C-distill-done.png')
console.log('CONSOLE ERRORS:', d.errs)
await d.close()
