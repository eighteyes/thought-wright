import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')

// switch to existing workspace 1 (caching question)
await d.press('g'); await d.wait(200); await d.press('1'); await d.wait(500)
console.log('=== on ws ===')
console.log(await d.text())

// Inspect how selection looks in DOM: find selected class
async function selInfo() {
  return await d.pg.evaluate(() => {
    const sel = document.querySelector('.sel, .selected, [aria-selected="true"], .active, .cursor')
    const all = [...document.querySelectorAll('[class*="sel"],[class*="cursor"],[class*="active"]')].slice(0,8).map(e=>({t:e.tagName,c:e.className,x:e.innerText.slice(0,30)}))
    return { selText: sel ? sel.innerText.slice(0,40) : null, candidates: all }
  })
}
console.log('SEL INFO initial:', JSON.stringify(await selInfo(), null, 1))

for (const k of ['ArrowDown','ArrowDown','ArrowUp','j','k','Tab']) {
  await d.press(k); await d.wait(300)
  console.log(`\n--- pressed ${k} ---`)
  console.log('focus line / sel:', JSON.stringify(await selInfo()))
}
await d.shot(SHOTS + 'mk-C-select-probe.png')
console.log('CONSOLE ERRORS:', d.errs)
await d.close()
