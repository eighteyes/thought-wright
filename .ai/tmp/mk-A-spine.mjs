// mk-A-spine.mjs — drive the full 8-step spine of STAB A by keyboard, verify against the corpus HTTP layer.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const BASE = 'http://localhost:8811/'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const nodes = async () => (await fetch(BASE + 'nodes')).json()
const log = (...a) => console.log(...a)

const d = await drive(BASE)
const step = {}

async function gotoNode(id) {
  await d.press('g', 300)
  await d.type(id, 150)
  await d.press('Enter', 600)
}

// --- STEP 1: workspace exists (boot mints Workspace 1) ---
let all = await nodes()
const ws = all.filter(n => n.kind === 'workspace')
step.workspace = ws.length >= 1
log('STEP1 workspace:', step.workspace, 'count=', ws.length, ws.map(w => w.id))

// --- STEP 2: seed note via A (explicit committed root) ---
await d.press('A', 300)
await d.type('Should we adopt event sourcing for the ledger', 200)
await d.press('Enter', 1200)
all = await nodes()
const seed = all.find(n => n.kind === 'root' && /event sourcing/i.test(n.label) && n.status === 'committed')
step.seed = !!seed
log('STEP2 seed:', step.seed, seed && seed.id, 'status=', seed && seed.status)
await d.shot(SHOTS + 'mk-A-design-1.png')

// --- STEP 3: fork → proposals on BENCH (model) ---
await d.press('Space', 300)
await d.press('f', 400)
let forks = []
for (let i = 0; i < 40; i++) {
  await d.wait(2000)
  all = await nodes()
  forks = all.filter(n => n.status === 'proposal' && n.schema === 'fork')
  if (forks.length >= 2) break
}
step.fork = forks.length >= 2
log('STEP3 fork:', step.fork, 'count=', forks.length, forks.map(f => f.id))
await d.shot(SHOTS + 'mk-A-design-2.png')

// --- STEP 4: operate (adjudicate the fork framings — the thesis move) ---
if (forks.length >= 2) {
  await gotoNode(forks[0].id)
  await d.press('m', 400)
  await gotoNode(forks[1].id)
  await d.press('m', 400)
}
let marks = (await (await fetch(BASE + 'marks')).json()).marks
log('  marks before adjudicate:', marks)
await d.press('Space', 300)
await d.press('j', 400)
let adj = []
for (let i = 0; i < 40; i++) {
  await d.wait(2000)
  all = await nodes()
  adj = all.filter(n => n.schema === 'adjudicate')
  if (adj.length >= 1) break
}
step.operate = adj.length >= 1
log('STEP4 operate(adjudicate):', step.operate, adj.map(a => a.id), adj[0] && ('crux len=' + (adj[0].label || '').length))
await d.shot(SHOTS + 'mk-A-design-3.png')

// --- STEP 5: promote survives reload ---
const adjId = adj[0] && adj[0].id
if (adjId) {
  await gotoNode(adjId)
  await d.press('p', 1000)
}
all = await nodes()
let promoted = all.find(n => n.id === adjId)
step.promoteImmediate = !!(promoted && promoted.status === 'committed')
log('STEP5a promote immediate:', step.promoteImmediate, promoted && promoted.status)

const d2 = await drive(BASE)
await d2.wait(900)
const all2 = await nodes()
const promotedAfterReload = all2.find(n => n.id === adjId)
step.promoteSurvivesReload = !!(promotedAfterReload && promotedAfterReload.status === 'committed')
log('STEP5b promote survives reload (fresh ctx):', step.promoteSurvivesReload, promotedAfterReload && promotedAfterReload.status)
const t2 = await d2.text()
step.promotedVisibleFresh = /event sourcing/i.test(t2) || /committed/i.test(t2)
await d2.shot(SHOTS + 'mk-A-design-4.png')
await d2.close()

// --- STEP 6: document (D mints a kind:document) ---
if (seed) await gotoNode(seed.id)
await d.press('D', 400)
await d.type('Decision record', 150)
await d.press('Enter', 1000)
all = await nodes()
const doc = all.find(n => n.kind === 'document')
step.document = !!doc
log('STEP6 document:', step.document, doc && doc.id)
await d.shot(SHOTS + 'mk-A-design-5.png')

// --- STEP 7: insert reference marker ([^id] into active doc) ---
if (adjId) await gotoNode(adjId)
await d.press('I', 1000)
all = await nodes()
const docAfter = all.find(n => n.kind === 'document')
const hasRef = docAfter && /\[\^/.test(docAfter.label || '')
step.insertRef = !!hasRef
log('STEP7 insertRef:', step.insertRef, 'doc body=', JSON.stringify((docAfter && docAfter.label || '').slice(0, 140)))
await d.shot(SHOTS + 'mk-A-design-6.png')

// --- STEP 8: write + strip (PROSE: w write, Tab to chip, S strip, Esc save) ---
await d.press('w', 700)
await d.type('Conclusion: ', 250)
await d.press('Tab', 500)
await d.press('S', 500)
await d.press('Escape', 1000)
all = await nodes()
const docFinal = all.find(n => n.kind === 'document')
const wroteText = /Conclusion/.test(docFinal && docFinal.label || '')
const strippedRef = docFinal && !/\[\^/.test(docFinal.label || '')
step.writeStrip = !!(wroteText)
step.writeStrip_strippedChip = !!strippedRef
log('STEP8 write+strip:', step.writeStrip, 'strippedChip=', strippedRef, 'body=', JSON.stringify((docFinal && docFinal.label || '').slice(0, 160)))
await d.shot(SHOTS + 'mk-A-design-7.png')

log('\n=== SPINE RESULT ===')
log(JSON.stringify(step, null, 2))
log('CONSOLE ERRS:', JSON.stringify(d.errs))
const spineOk = step.workspace && step.seed && step.fork && step.operate &&
  step.promoteSurvivesReload && step.document && step.insertRef && step.writeStrip
log('SPINE_OK:', spineOk)
await d.close()
