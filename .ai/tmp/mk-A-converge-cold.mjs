// mk-A-converge-cold.mjs — cold-drive the CONVERGE loop (clear -> add2 -> mark2 -> merge) twice
// Confirms the breaks BEFORE fixing: is there a keyboard clear-all? does run2 get contaminated by run1 marks?
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const URL = 'http://localhost:8811/'
const markedCount = async d => {
  const t = await d.pg.evaluate(() => document.getElementById('wsind').innerText)
  const m = t.match(/@(\d+) marked/); return m ? +m[1] : -1
}
const msg = async d => d.pg.evaluate(() => document.getElementById('msg').innerText)
const benchBodies = async d => d.pg.evaluate(() =>
  [...document.querySelectorAll('.node.bench')].map(n => (n.querySelector('.label')?.innerText||'').slice(0,80)))

const d = await drive(URL)
await d.wait(800)
console.log('FOOTER:', await d.pg.evaluate(() => document.getElementById('keyhint').innerText))
console.log('mentions clear?', /clear/i.test(await d.pg.evaluate(() => document.getElementById('keyhint').innerText)))

async function addThought(text) {
  await d.press('a', 300)        // opens prompt
  await d.type(text, 200)
  await d.press('Enter', 600)
}
async function markCurrent() { await d.press('m', 400) }

async function run(label, t1, t2) {
  console.log(`\n=== ${label} ===`)
  // CLEAR attempt — try Shift+M (does NOT exist yet → expect no change). Probe what a clear key would do.
  console.log('marks before clear:', await markedCount(d))
  await d.pg.keyboard.press('Shift+M'); await d.wait(300)
  console.log('marks after Shift+M:', await markedCount(d), '| msg:', await msg(d))
  // ADD 2 — use A (seedRoot) for two distinct sibling thoughts
  await d.press('A', 300); await d.type(t1, 150); await d.press('Enter', 600)
  await d.press('A', 300); await d.type(t2, 150); await d.press('Enter', 600)
  console.log('after add2, marks:', await markedCount(d))
  // MARK both: current is t2 (just seeded). mark it, arrow to t1, mark it.
  await markCurrent()
  await d.press('ArrowLeft', 300)
  await markCurrent()
  console.log('after mark2, marks:', await markedCount(d))
  // MERGE: Space -> j adjudicate (real model)
  await d.press(' ', 300)
  await d.pg.keyboard.press('j');
  console.log('adjudicate fired, waiting for model...')
  await d.wait(40000)
  console.log('merge msg:', await msg(d))
  console.log('bench bodies:', JSON.stringify(await benchBodies(d), null, 1))
  console.log('marks AFTER merge:', await markedCount(d))
}

await run('RUN 1', 'Ship it now: speed wins the market.', 'Wait and test: quality protects the brand.')
await run('RUN 2', 'Hire senior engineers for leverage.', 'Hire juniors and train for loyalty.')

console.log('\nERRS', d.errs)
await d.close()
