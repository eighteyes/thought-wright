import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
async function settle(maxMs = 60000) {
  const start = Date.now(); let prev=''; let stable=0
  while (Date.now() - start < maxMs) {
    const t = await d.text()
    if (t === prev) { stable++; if (stable >= 2 && !/pending|…/i.test(t)) return t }
    else stable = 0
    prev = t; await d.wait(2000)
  }
  return await d.text()
}
// dump the lines region with classes + any element whose style differs (selected highlight)
async function dump() {
  return await d.pg.evaluate(() => {
    // find lines: elements with the └ marker or numeric index
    const all = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 || /└/.test(e.textContent))
    // Instead grab everything with a background highlight or an inline outline
    const styled = [...document.querySelectorAll('*')].filter(e => {
      const s = getComputedStyle(e)
      return (s.backgroundColor && s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') ||
             (s.outlineStyle !== 'none') || s.borderLeftWidth !== '0px'
    }).filter(e => e.children.length <= 2 && (e.innerText||'').trim().length>0 && (e.innerText||'').length < 120)
    return styled.slice(0,12).map(e => ({tag:e.tagName, cls:e.className, bg:getComputedStyle(e).backgroundColor, bL:getComputedStyle(e).borderLeftWidth, txt:(e.innerText||'').slice(0,40)}))
  })
}

await d.press('n'); await d.type('seed thought'); await d.press('Enter')
console.log('=== single seed, styled els ===')
console.log(JSON.stringify(await dump(), null, 1))

// what does ArrowDown do with a single node?
await d.press('ArrowDown'); console.log('\n=== after ArrowDown (single node) ===\n', (await d.text()).split('\n').slice(0,12).join('\n'))
console.log('styled:', JSON.stringify(await dump()))
await d.press('ArrowUp'); console.log('\n=== after ArrowUp ===\n', JSON.stringify(await dump()))

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
