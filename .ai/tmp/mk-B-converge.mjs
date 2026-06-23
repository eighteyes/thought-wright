// mk-B-converge.mjs — fresh-cold-user verification of the CONVERGE LOOP in stab-B
// Drives: clear -> note 2 conflicting thoughts -> mark both -> adjudicate -> verify real merge proposal.
// Runs the whole sequence TWICE with topically-distinct pairs to prove C cleared run-1 marks (no contamination).
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const d = await drive('http://localhost:8812/')

// ---- DOM probes (read what a USER sees) ----
const marksCount = () => d.pg.evaluate(() => {
  const items = document.querySelectorAll('#markitems .markitem')
  return items.length
})
const marksText = () => d.pg.evaluate(() => document.querySelector('#markitems')?.innerText.trim() || '')
const oplineText = () => d.pg.evaluate(() => document.querySelector('#opline')?.textContent.trim() || '')
const benchRows = () => d.pg.evaluate(() => {
  return [...document.querySelectorAll('#bench .row')].map(r => ({
    rnum: r.querySelector('.rnum')?.textContent.trim(),
    body: r.querySelector('.body')?.innerText.trim(),
    cls: r.className,
    proposal: r.classList.contains('proposal'),
    pulse: r.classList.contains('pulse'),
    badge: r.querySelector('.badge.prop')?.textContent.trim() || '',
  }))
})
// poll until the adjudicate proposal lands (opline clears + a non-pulsing adjudicate proposal exists)
async function waitMerge(capMs = 70000) {
  const t0 = Date.now()
  while (Date.now() - t0 < capMs) {
    const ol = await oplineText()
    const rows = await benchRows()
    const merged = rows.find(r => r.proposal && /adjudicate|merge/i.test(r.badge) && !r.pulse && r.body && r.body.length > 40)
    if (!ol && merged) return merged
    await d.wait(1500)
  }
  return null
}

async function steps(pair, runLabel) {
  const out = {}
  // ---- CLEAR existing marks ----
  await d.press('C', 350)            // HUMAN-mode clear @
  out.marksAfterClear = await marksCount()
  out.marksTextAfterClear = await marksText()

  // ---- NOTE thought 1 ----
  await d.press('n', 350)            // opens input bar
  await d.type(pair[0], 200)
  await d.press('Enter', 600)        // cursor parks on new node
  // ---- MARK thought 1 (current node) ----
  await d.press('m', 400)
  out.marksAfter1 = await marksCount()

  // ---- NOTE thought 2 ----
  await d.press('n', 350)
  await d.type(pair[1], 200)
  await d.press('Enter', 600)
  // ---- MARK thought 2 (current node) ----
  await d.press('m', 400)
  out.marksAfter2 = await marksCount()
  out.marksTextBeforeAdj = await marksText()
  await d.shot(`${SHOTS}/mk-B-converge-${runLabel}-marked.png`)

  // ---- ADJUDICATE (Space -> a) ----
  await d.press('Space', 400)        // AUGMENT mode
  out.modeBeforeAdj = await d.pg.evaluate(() => document.querySelector('#modetag')?.textContent.trim())
  await d.press('a', 600)            // adjudicate @
  out.oplineDuring = await oplineText()
  const merged = await waitMerge()
  out.merged = merged
  await d.shot(`${SHOTS}/mk-B-converge-${runLabel}.png`)
  // back to HUMAN if still in augment
  await d.pg.evaluate(() => {}).catch(()=>{})
  await d.press('Escape', 200)
  return out
}

console.log('### initial errs', JSON.stringify(d.errs))

// RUN 1 — ship-speed conflict (topic: shipping cadence)
const R1 = await steps(
  ['ship fast and polish the product later once users are using it',
   'never ship anything unpolished; a buggy first impression is fatal'],
  '1'
)
console.log('=== RUN1 ===')
console.log(JSON.stringify(R1, null, 2))

// RUN 2 — totally different topic (state architecture) to detect contamination
const R2 = await steps(
  ['centralize all application state in one global store for consistency',
   'keep state local to each component; global stores become tangled mud'],
  '2'
)
console.log('=== RUN2 ===')
console.log(JSON.stringify(R2, null, 2))

console.log('=== FINAL ERRS ===', JSON.stringify(d.errs))
await d.close()
