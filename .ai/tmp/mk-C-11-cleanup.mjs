import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.wait(150); await d.press('1'); await d.wait(400)
await d.press('Tab'); await d.wait(250)        // DOC focus
await d.press('Backslash'); await d.wait(350)  // WRITE

const g = () => d.pg.evaluate(()=>({guide:document.querySelector('#guide-count')?.innerText, ta:document.querySelector('#doc-textarea')?.value}))
console.log('=== before cleanup ===')
console.log(JSON.stringify(await g(), null, 1))

// Put cursor at end of the second token line. Use JS to set selection right after first token's ] then press Backspace.
console.log('\n=== place cursor immediately after first [^...] token and Backspace ===')
await d.pg.evaluate(()=>{
  const ta = document.querySelector('#doc-textarea')
  const v = ta.value
  const idx = v.indexOf(']')+1  // end of first token
  ta.focus(); ta.setSelectionRange(idx, idx)
})
await d.press('Backspace'); await d.wait(400)
console.log('after 1 Backspace:', JSON.stringify(await g(), null, 1))
await d.shot(SHOTS + 'mk-C-cleanup-1.png')

// guide count should drop to 1 if token stripped wholesale
console.log('\n=== guide count check & toggle back to OUTLINE (\\\\ symmetry) ===')
await d.press('Backslash'); await d.wait(350)
const pillsAfter = await d.pg.evaluate(()=>({focus:document.querySelector('#focus-pill')?.innerText, docstate:document.querySelector('#docstate-pill')?.innerText, guide:document.querySelector('#guide-count')?.innerText}))
console.log('pills after \\\\ back:', JSON.stringify(pillsAfter))
console.log('OUTLINE view:')
console.log((await d.text()).match(/OUTLINE[\s\S]*?guideposts:.*/)?.[0])
await d.shot(SHOTS + 'mk-C-cleanup-outline.png')

console.log('CONSOLE ERRORS:', d.errs)
await d.close()
