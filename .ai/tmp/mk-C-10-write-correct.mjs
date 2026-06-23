import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.wait(150); await d.press('1'); await d.wait(400)

const pills = () => d.pg.evaluate(()=>({
  focus: document.querySelector('#focus-pill')?.innerText,
  docstate: document.querySelector('#docstate-pill')?.innerText,
  guide: document.querySelector('#guide-count')?.innerText,
  ta: document.querySelector('#doc-textarea')?.value?.slice(0,120),
  taVisible: !!document.querySelector('#doc-textarea') && getComputedStyle(document.querySelector('#doc-textarea').closest('*')).display
}))

console.log('=== STEP8 correct path ===')
console.log('pills initial:', JSON.stringify(await pills()))

console.log('\n--- Tab to DOC focus ---')
await d.press('Tab'); await d.wait(300)
console.log('pills after Tab:', JSON.stringify(await pills()))
console.log('context line:', (await d.text()).match(/DOC·OUTLINE.*|BENCH:.*/)?.[0])

console.log('\n--- \\\\ to enter WRITE ---')
await d.press('Backslash'); await d.wait(400)
console.log('pills after \\\\:', JSON.stringify(await pills()))
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot(SHOTS + 'mk-C-write-correct.png')

console.log('\n--- type prose into textarea ---')
await d.type('Caching trades freshness for speed, which is the wrong trade here. '); await d.wait(300)
console.log('pills after type:', JSON.stringify(await pills()))
await d.shot(SHOTS + 'mk-C-prose-correct.png')

console.log('\n--- inspect textarea full value (look for [^id] tokens) ---')
const tav = await d.pg.evaluate(()=>document.querySelector('#doc-textarea')?.value)
console.log('TEXTAREA VALUE:\n' + tav)

console.log('CONSOLE ERRORS:', d.errs)
await d.close()
