import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
async function settle(d, ms = 80000) {
  const t0 = Date.now(); let last = ''
  while (Date.now() - t0 < ms) {
    const pending = await d.pg.evaluate(() => document.querySelectorAll('.pending').length)
    const txt = await d.text()
    if (pending === 0 && txt === last) return txt
    last = txt; await d.pg.waitForTimeout(700)
  }
  return await d.text()
}
const flash = d => d.pg.evaluate(() => (document.getElementById('msg')||{}).textContent)
const dump = d => d.pg.evaluate(() => [...document.querySelectorAll('.node.tree')].map(n => ({
  kind: (n.querySelector('.kind')||{}).innerText,
  lbl: (n.querySelector('.label')||{}).innerText?.slice(0,32),
  cur: n.classList.contains('current'), mk: n.classList.contains('marked'),
  x: Math.round(parseFloat(n.style.left)), y: Math.round(parseFloat(n.style.top)),
})))
const curInfo = d => d.pg.evaluate(() => { const n=document.querySelector('.node.current'); return n?{kind:(n.querySelector('.kind')||{}).innerText, lbl:(n.querySelector('.label')||{}).innerText?.slice(0,32)}:null })

const d = await drive('http://localhost:8811/')
await d.press('a'); await d.type('Should remote work be the default for our team?'); await d.press('Enter', 700); await settle(d, 8000)
await d.press('Space', 400); await d.press('f'); await settle(d, 90000)
await d.press('ArrowRight', 300); await d.press('m', 300); await d.press('ArrowDown', 300); await d.press('m', 300)
await d.press('Space', 400); await d.press('j'); await settle(d, 90000)
await d.press('p', 600); await settle(d, 8000)
console.log('TREE NODES after promote:')
console.table(await dump(d))
console.log('CURRENT:', JSON.stringify(await curInfo(d)))

// From current (the promoted crux), try MARKING it then insertRef via the marked set.
// First make a doc.
await d.press('D', 400); await d.type('Remote Work Decision'); await d.press('Enter', 700); await settle(d, 5000)
console.log('after doc, CURRENT:', JSON.stringify(await curInfo(d)))
// Navigate: from doc, move left ONE step onto nearest tree node
await d.press('ArrowLeft', 350)
console.log('after 1 left, CURRENT:', JSON.stringify(await curInfo(d)))
await d.press('m', 300)
console.log('marked attempt flash:', await flash(d), '| markedCount:', ((await d.text()).match(/@(\d+) marked/)||[])[1])
await d.press('I', 600)
console.log('insertRef flash:', await flash(d))
console.log('docBody:', await d.pg.evaluate(() => (document.querySelector('.dbody')||{}).innerText?.slice(0,200)))
console.log('chips:', await d.pg.evaluate(() => document.querySelectorAll('.dbody .chip').length))

console.log('\nERRS:', JSON.stringify(d.errs))
await d.close()
