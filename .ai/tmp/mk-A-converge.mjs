// mk-A-converge.mjs — drive CONVERGE loop twice with CORRECT nav (ArrowUp between vertical roots).
// Param CLEARKEY: which key to press for clear-all (e.g. 'Shift+M'); empty = no clear (BEFORE state).
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const URL = 'http://localhost:8811/'
const CLEARKEY = process.argv[2] || ''   // '' = before-fix, 'Shift+M' = after-fix
const marks = async d => { const t = await d.pg.evaluate(()=>document.getElementById('wsind').innerText); const m=t.match(/@(\d+) marked/); return m?+m[1]:-1 }
const msg = async d => d.pg.evaluate(()=>document.getElementById('msg').innerText)
const curLabel = async d => d.pg.evaluate(()=>document.querySelector('.node.current .label')?.innerText||'(none)')
const benchBodies = async d => d.pg.evaluate(()=>[...document.querySelectorAll('.node.bench')].map(n=>(n.querySelector('.label')?.innerText||'')))
const footerClear = async d => /clear/i.test(await d.pg.evaluate(()=>document.getElementById('keyhint').innerText))

const d = await drive(URL); await d.wait(600)
console.log('footer advertises clear?', await footerClear(d))

async function seed(t){ await d.press('A',350); await d.type(t,150); await d.press('Enter',800) }
async function clear(){ if(!CLEARKEY) return; await d.pg.keyboard.press(CLEARKEY); await d.wait(400) }

async function run(label, t1, t2){
  console.log(`\n=== ${label} ===`)
  await clear()
  console.log('after CLEAR: marks=', await marks(d), '| msg=', await msg(d))
  await seed(t1); await seed(t2)
  console.log('after add2: marks=', await marks(d), '| cur=', await curLabel(d))
  // mark current (t2), up to t1, mark
  await d.press('m', 600); console.log('  mark t2 -> marks=', await marks(d))
  await d.press('ArrowUp', 400); console.log('  up -> cur=', await curLabel(d))
  await d.press('m', 600); console.log('  mark t1 -> marks=', await marks(d))
  // MERGE
  await d.press(' ', 300); await d.pg.keyboard.press('j')
  console.log('  adjudicate fired; waiting model ~30s...')
  await d.wait(38000)
  const bodies = await benchBodies(d)
  console.log('  merge msg=', await msg(d))
  console.log('  bench proposals=', bodies.length, '| first body len=', (bodies[0]||'').length)
  console.log('  first body preview:', JSON.stringify((bodies[0]||'').slice(0,160)))
  console.log('  marks AFTER merge=', await marks(d))
}

await run('RUN 1', 'Ship it now: speed wins the market.', 'Wait and test: quality protects the brand.')
await run('RUN 2', 'Hire seniors for leverage.', 'Hire juniors and train for loyalty.')
console.log('\nERRS', d.errs)
await d.close()
