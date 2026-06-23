// mk-A-converge-final.mjs — canonical converge loop on FRESH corpus, verifying run-2 adjudicates the run-2 pair.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const URL = 'http://localhost:8811/'
const marks = async d => { const t=await d.pg.evaluate(()=>document.getElementById('wsind').innerText); const m=t.match(/@(\d+) marked/); return m?+m[1]:-1 }
const msg = async d => d.pg.evaluate(()=>document.getElementById('msg').innerText)
const curLabel = async d => d.pg.evaluate(()=>document.querySelector('.node.current .label')?.innerText||'(none)')
// the proposal the loop just created is the CURRENT node (runAdjudicate sets current=prop.id)
const curBody = async d => d.pg.evaluate(()=>document.querySelector('.node.current .label')?.innerText||'')
const footerClear = async d => /clear/i.test(await d.pg.evaluate(()=>document.getElementById('keyhint').innerText))

const d = await drive(URL); await d.wait(600)
console.log('footer advertises clear?', await footerClear(d))
async function seed(t){ await d.press('A',350); await d.type(t,150); await d.press('Enter',800) }

async function run(label, t1, t2){
  console.log(`\n=== ${label} ===`)
  await d.pg.keyboard.press('Shift+M'); await d.wait(400)
  console.log('after M clear: marks=', await marks(d), '| msg=', await msg(d))
  await seed(t1); await seed(t2)
  await d.press('m', 600)
  await d.press('ArrowUp', 400)
  await d.press('m', 600)
  console.log('marked pair -> marks=', await marks(d))
  await d.press(' ', 300); await d.pg.keyboard.press('j')
  await d.wait(38000)
  const body = await curBody(d)
  console.log('merge msg=', await msg(d))
  console.log('NEW proposal (current) body len=', body.length)
  console.log('NEW proposal preview:', JSON.stringify(body.slice(0,200)))
  console.log('marks after merge=', await marks(d))
  return body
}

const b1 = await run('RUN 1', 'Ship it now: speed wins the market.', 'Wait and test: quality protects the brand.')
const b2 = await run('RUN 2', 'Centralize the data team for consistency.', 'Embed data folks in product squads for speed.')
console.log('\n--- run2 body differs from run1?', b1 !== b2)
console.log('run2 mentions its own pair (data/team/squad/central)?', /data|team|squad|central|embed/i.test(b2))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/converge-A-after.png')
console.log('\nERRS', d.errs)
await d.close()
