import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
const log = (...a) => console.log(...a)

// 1. Create workspace properly: g w -> name -> Enter
await d.press('g', 150); await d.press('w', 400)
log('active after g w:', JSON.stringify(await d.active()))
await d.type('converge-test', 200)
await d.press('Enter', 500)
log('--- after naming workspace ---')
log(await d.text())

// 2. Now add a note with n
await d.press('n', 400)
log('active after n:', JSON.stringify(await d.active()))
await d.type('remote work destroys company culture', 200)
await d.press('Enter', 500)
log('--- after first note ---')
const struct1 = await d.pg.evaluate(() => [...document.querySelectorAll('[class*=node],[class*=row],[data-id]')].map(n=>({cls:String(n.className).slice(0,40),id:n.id||n.dataset.id||'',txt:n.innerText.replace(/\s+/g,' ').slice(0,70)})))
log(JSON.stringify(struct1,null,2))

// 3. Add second note
await d.press('n', 400)
log('active after 2nd n:', JSON.stringify(await d.active()))
await d.type('offices are obsolete and everyone should work from home', 200)
await d.press('Enter', 500)
log('--- after second note ---')
const struct2 = await d.pg.evaluate(() => [...document.querySelectorAll('[class*=node],[class*=row],[data-id]')].map(n=>({cls:String(n.className).slice(0,40),id:n.id||n.dataset.id||'',txt:n.innerText.replace(/\s+/g,' ').slice(0,70)})))
log(JSON.stringify(struct2,null,2))

// 4. How does marking look? mark current node
await d.press('m', 300)
const marked = await d.pg.evaluate(() => {
  const all = [...document.querySelectorAll('[class*=row],[class*=node]')]
  return all.map(n=>({cls:String(n.className),txt:n.innerText.replace(/\s+/g,' ').slice(0,50)}))
})
log('--- after marking current (look for mark class) ---')
log(JSON.stringify(marked,null,2))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-C-flow-probe2.png')
await d.close()
