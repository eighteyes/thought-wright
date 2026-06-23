import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.wait(150); await d.press('1'); await d.wait(400)

// project a node again (fresh page, guidepost from prior run may persist via corpus)
console.log('=== current doc/outline ===')
console.log(await d.text())

// Tab into doc pane to write
console.log('\n=== STEP8a: toggle write mode with \\\\ ===')
await d.press('Backslash'); await d.wait(400)
console.log('ACTIVE after \\\\:', JSON.stringify(await d.active()))
console.log('text snippet:')
console.log((await d.text()).split('\n').slice(0,20).join('\n'))
await d.shot(SHOTS + 'mk-C-write-mode.png')

// try typing prose
console.log('\n=== STEP8b: type prose ===')
await d.type('Caching trades freshness for speed. '); await d.wait(300)
console.log('ACTIVE:', JSON.stringify(await d.active()))
console.log((await d.text()).split('\n').slice(0,22).join('\n'))
await d.shot(SHOTS + 'mk-C-prose.png')

console.log('\n=== STEP8c: find how to remove the [^id] guidepost marker ===')
// look at the DOM around guideposts
const doc = await d.pg.evaluate(()=>{
  const el = document.querySelector('#doc, .doc, [class*="doc"]')
  return el ? el.innerHTML.slice(0,600) : 'no doc el'
})
console.log('DOC HTML:', doc)
console.log('CONSOLE ERRORS:', d.errs)
await d.close()
