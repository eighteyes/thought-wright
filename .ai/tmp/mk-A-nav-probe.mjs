// mk-A-nav-probe.mjs — on a FRESH corpus: seed two roots, find which arrow navigates between them, mark both
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const URL = 'http://localhost:8811/'
const wsind = async d => d.pg.evaluate(() => document.getElementById('wsind').innerText)
const curLabel = async d => d.pg.evaluate(() => document.querySelector('.node.current .label')?.innerText || '(none)')
const positions = async d => d.pg.evaluate(() =>
  [...document.querySelectorAll('.node.tree')].map(n => ({lbl:(n.querySelector('.label')?.innerText||'').slice(0,20), x:n.style.left, y:n.style.top})))

const d = await drive(URL)
await d.wait(500)
async function seed(t){ await d.press('A',350); await d.type(t,150); await d.press('Enter',800) }
await seed('Alpha')
await seed('Beta')
console.log('positions:', JSON.stringify(await positions(d)))
console.log('cur after 2 seeds:', await curLabel(d))
for (const dir of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']) {
  await d.press(dir, 350)
  console.log(dir, '-> cur=', await curLabel(d))
}
await d.close()
