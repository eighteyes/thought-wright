// mk-A-spine-kbd.mjs — ONE continuous 8-step spine, ENTIRELY by keyboard. No fetch-writes, no curl mutations.
// Between operate(adjudicate) and insertRef, UNMARK the two fork marks BY KEYBOARD (m toggle) so insertRef
// honors the focused committed node. The only fetch() calls here are READ-ONLY assertions against the corpus.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const BASE = 'http://localhost:8811/'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const nodes = async () => (await fetch(BASE + 'nodes')).json()   // READ-ONLY
const marksGet = async () => (await (await fetch(BASE + 'marks')).json()).marks  // READ-ONLY
const flash = async (d) => (await d.text()).split('\n').filter(Boolean).pop()
const step = {}

const d = await drive(BASE)
async function gotoNode(id){ await d.press('g',300); await d.type(id,150); await d.press('Enter',700) }

// STEP 1: workspace exists
let all = await nodes()
step.workspace = all.filter(n => n.kind === 'workspace').length >= 1

// STEP 2: seed (A → committed root) — keyboard
await d.press('A', 300); await d.type('Should we adopt event sourcing for the ledger', 200); await d.press('Enter', 1100)
all = await nodes()
const seed = all.find(n => n.kind === 'root' && /event sourcing/i.test(n.label) && n.status==='committed')
step.seed = !!seed
await d.shot(SHOTS + 'mk-A-design-1.png')

// STEP 3: fork (Space, f) — keyboard, model
await d.press('Space', 300); await d.press('f', 400)
let forks = []
for (let i=0;i<40;i++){ await d.wait(2000); all = await nodes(); forks = all.filter(n=>n.status==='proposal'&&n.schema==='fork'); if(forks.length>=2) break }
step.fork = forks.length >= 2
await d.shot(SHOTS + 'mk-A-design-2.png')

// STEP 4: operate = adjudicate. Mark 2 forks by keyboard (m), then Space+j.
await gotoNode(forks[0].id); await d.press('m', 400)
await gotoNode(forks[1].id); await d.press('m', 400)
console.log('marks after marking 2 forks:', await marksGet())
await d.press('Space', 300); await d.press('j', 400)
let adj = []
for (let i=0;i<40;i++){ await d.wait(2000); all = await nodes(); adj = all.filter(n=>n.schema==='adjudicate'); if(adj.length>=1) break }
step.operate = adj.length >= 1
const adjId = adj[0] && adj[0].id
await d.shot(SHOTS + 'mk-A-design-3.png')

// STEP 5: promote (p) the adjudicate proposal → committed; verify survives fresh-context reload
await gotoNode(adjId); await d.press('p', 1000)
all = await nodes()
step.promoteImmediate = !!(all.find(n=>n.id===adjId)?.status === 'committed')

// STEP 4b (the FIX, by keyboard): UNMARK the two fork marks so insertRef won't be hijacked by stale marks.
// There is no clear-all key → toggle each off with m.
await gotoNode(forks[0].id); await d.press('m', 400)
await gotoNode(forks[1].id); await d.press('m', 400)
const marksNow = await marksGet()
step.marksClearedByKeyboard = marksNow.length === 0
console.log('marks after keyboard-unmark:', marksNow)

// STEP 6: document (D) — keyboard
await gotoNode(seed.id)
await d.press('D', 400); await d.type('Decision record', 150); await d.press('Enter', 1000)
all = await nodes()
const doc = all.find(n => n.kind === 'document')
step.document = !!doc
await d.shot(SHOTS + 'mk-A-design-5.png')

// STEP 7: insert reference marker (I) — focus the committed adjudicate node, NO marks set now
await gotoNode(adjId)
console.log('flash after goto adj:', await flash(d))
await d.press('I', 1000)
console.log('flash after I:', await flash(d))
all = await nodes()
let docAfter = all.find(n => n.kind === 'document')
step.insertRef = !!(docAfter && /\[\^/.test(docAfter.label||''))
console.log('STEP7 insertRef doc body:', JSON.stringify(docAfter && docAfter.label))
await d.shot(SHOTS + 'mk-A-design-6.png')

// STEP 8: write + strip (w, type, Tab to chip, S strip, Esc save) — keyboard
await d.press('w', 700)
await d.type('Conclusion is recorded. ', 250)
await d.press('Tab', 600); console.log('flash after Tab:', await flash(d))
await d.press('S', 600); console.log('flash after S strip:', await flash(d))
await d.press('Escape', 1100)
all = await nodes()
const docFinal = all.find(n => n.kind === 'document')
step.writeStrip = /Conclusion is recorded/.test(docFinal && docFinal.label||'')
step.writeStrip_chipStripped = docFinal && !/\[\^/.test(docFinal.label||'')
console.log('STEP8 doc body:', JSON.stringify(docFinal && docFinal.label))
await d.shot(SHOTS + 'mk-A-design-7.png')

// STEP 5b: promote-survives-reload via fresh context
await d.close()
const d2 = await drive(BASE); await d2.wait(900)
const all2 = await nodes()
step.promoteSurvivesReload = !!(all2.find(n=>n.id===adjId)?.status === 'committed')
step.docSurvivesReload = !!all2.find(n=>n.kind==='document' && /Conclusion is recorded/.test(n.label||''))
await d2.shot(SHOTS + 'mk-A-design-4.png')

const spineOk = step.workspace && step.seed && step.fork && step.operate &&
  step.promoteSurvivesReload && step.document && step.insertRef && step.writeStrip
console.log('\n=== KEYBOARD-ONLY SPINE RESULT ===')
console.log(JSON.stringify(step, null, 2))
console.log('SPINE_OK (all keyboard):', spineOk)
console.log('CONSOLE ERRS d2:', JSON.stringify(d2.errs))
await d2.close()
