// mk-B-persist.mjs — the persistence HARD test for STAB B membership (must discriminate the collapse bug).
// Drive 1: seed node in space 1, Ctrl-N→space 2, seed node in space 2 (membership persisted server-side).
// Drive 2 (FRESH context = cleared localStorage, activeSpace defaults to 1): reload and assert
//   (a) chip 2 present (derived from corpus membership union, NOT localStorage),
//   (b) active space 1 shows the space-1 node but NOT the space-2 node,
//   (c) Ctrl-2 → space-2 node appears, space-1 node gone.
// The old bug (membership in localStorage only) would collapse the space-2 node into whatever space shows.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const URL = 'http://localhost:8813/'
const SRV = 'http://localhost:8813'
const R = {}

// ---- DRIVE 1: author membership in two spaces ----
const d1 = await drive(URL)
try {
  await d1.press('n', 400); await d1.type('SPACE1-node-alpha', 300); await d1.press('Enter', 1000)
  await d1.press('Control+n', 700)          // new space (space 2)
  let t = await d1.text()
  R.d1_on_space2 = /space\s*2/i.test(t)
  await d1.press('n', 400); await d1.type('SPACE2-node-beta', 300); await d1.press('Enter', 1000)
  // server truth: which space does each node carry?
  const nodes = await (await fetch(SRV+'/nodes')).json()
  const alpha = nodes.find(n=>/SPACE1-node-alpha/.test(n.label))
  const beta  = nodes.find(n=>/SPACE2-node-beta/.test(n.label))
  R.alpha_space = alpha?alpha.space:null
  R.beta_space  = beta?beta.space:null
  R.membership_persisted = R.alpha_space===1 && R.beta_space===2
  console.log('DRIVE1 alpha.space=',R.alpha_space,' beta.space=',R.beta_space,' persisted_distinct:',R.membership_persisted)
  await d1.shot(SHOT+'mk-B-design-persist-d1.png')
} finally { await d1.close() }

// confirm the .md on disk carries `space: 2` for beta (durable, not localStorage)
const fs = await import('node:fs'); const path = await import('node:path')
// find corpus dir from server log
let corpusDir = null
try {
  const log = fs.readFileSync('/tmp/wkB-srv-8813.log','utf8')
  const m = log.match(/corpus:\s*(.+?)\)/); if(m) corpusDir = m[1].trim()
} catch {}
R.corpusDir = corpusDir
if (corpusDir && fs.existsSync(corpusDir)){
  const files = fs.readdirSync(corpusDir).filter(f=>f.endsWith('.md'))
  const betaFile = files.map(f=>({f, raw:fs.readFileSync(path.join(corpusDir,f),'utf8')})).find(x=>/SPACE2-node-beta/.test(x.raw))
  R.beta_md_has_space2 = !!(betaFile && /space:\s*2/.test(betaFile.raw))
  console.log('DISK beta .md carries space:2 →', R.beta_md_has_space2, betaFile?('['+betaFile.f+']'):'(file not found)')
}

// ---- DRIVE 2: FRESH context (cleared localStorage → activeSpace defaults to 1) ----
const d2 = await drive(URL)
try {
  // assert we boot into space 1 (cleared LS)
  let t = await d2.text()
  R.d2_boots_space1 = /space\s*1/i.test(t.split('\n').slice(0,6).join('\n'))
  // (a) chip 2 present — derived from corpus membership union, proves the design
  const chips = await d2.pg.evaluate(()=>[...document.querySelectorAll('#spaces .spchip')].map(e=>e.textContent.trim()))
  R.chip2_present = chips.includes('2')
  // (b) active space 1 shows alpha, NOT beta (no collapse)
  const benchText1 = await d2.pg.evaluate(()=>$('bench').innerText)
  R.space1_shows_alpha = /SPACE1-node-alpha/.test(benchText1)
  R.space1_hides_beta  = !/SPACE2-node-beta/.test(benchText1)
  console.log('DRIVE2 chips=',JSON.stringify(chips),'| boots_space1:',R.d2_boots_space1)
  console.log('DRIVE2 space1 bench shows alpha:',R.space1_shows_alpha,' hides beta:',R.space1_hides_beta)
  await d2.shot(SHOT+'mk-B-design-persist-d2-space1.png')
  // (c) Ctrl-2 → beta appears, alpha gone
  await d2.press('Control+2', 600)
  const benchText2 = await d2.pg.evaluate(()=>$('bench').innerText)
  R.space2_shows_beta  = /SPACE2-node-beta/.test(benchText2)
  R.space2_hides_alpha = !/SPACE1-node-alpha/.test(benchText2)
  console.log('DRIVE2 space2 bench shows beta:',R.space2_shows_beta,' hides alpha:',R.space2_hides_alpha)
  await d2.shot(SHOT+'mk-B-design-persist-d2-space2.png')
  R.errs2 = d2.errs
  R.no_collapse = R.space1_shows_alpha && R.space1_hides_beta && R.space2_shows_beta && R.space2_hides_alpha
  R.PERSIST_PASS = R.membership_persisted && R.chip2_present && R.no_collapse
  console.log('PERSIST_RESULT', JSON.stringify(R))
} finally { await d2.close() }
