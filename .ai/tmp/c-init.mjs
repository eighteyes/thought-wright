import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
console.log('=== INITIAL TEXT ===')
console.log(await d.text())
console.log('=== ERRS ===', JSON.stringify(d.errs))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-C-3col-1.png')
// dump column structure
const cols = await d.pg.evaluate(() => {
  const out = []
  document.querySelectorAll('*').forEach(e => {})
  // try to find columns by common selectors
  const candidates = document.querySelectorAll('[class*=col], [class*=column], [class*=pane], [id*=col], section, .panel')
  candidates.forEach(c => out.push({ tag: c.tagName, cls: c.className, id: c.id, head: (c.innerText||'').slice(0,60).replace(/\n/g,' ') }))
  return out
})
console.log('=== COLUMN CANDIDATES ===')
console.log(JSON.stringify(cols, null, 1))
await d.close()
