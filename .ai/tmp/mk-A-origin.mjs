import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8811/')

// --- ORIGIN SPLIT part 1: human add -> WORKBENCH ---
await d.press('a', 300)
await d.type('Renewable energy reduces carbon emissions', 200)
await d.press('Enter', 600)
console.log('=== AFTER human add (a) — expect node in WORKBENCH middle ===')
console.log(await d.text())
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-A-3col-1-humanadd.png')

// inspect column placement via DOM
const cols = await d.pg.evaluate(() => {
  const out = {}
  document.querySelectorAll('[class*="col"],[id*="col"],[class*="column"]').forEach(c => {})
  // dump structure: find elements whose text includes our node
  const nodes = [...document.querySelectorAll('*')].filter(e => e.children.length===0 && /Renewable energy/.test(e.textContent))
  return nodes.map(n => {
    let p = n, path=[]
    while(p && path.length<8){ path.push((p.id?'#'+p.id:'')+ (p.className?'.'+String(p.className).split(' ').join('.'):'') + p.tagName); p=p.parentElement }
    const r = n.getBoundingClientRect()
    return { x: Math.round(r.x), y: Math.round(r.y), path: path.join(' < ') }
  })
})
console.log('=== node DOM position(s) ===', JSON.stringify(cols, null, 2))
await d.close()
