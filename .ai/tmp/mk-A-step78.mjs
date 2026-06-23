// mk-A-step78.mjs — re-run STEP 7 (insertRef) + STEP 8 (write+strip) cleanly: unmark the stale fork marks first.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const BASE = 'http://localhost:8811/'
const nodes = async () => (await fetch(BASE + 'nodes')).json()
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const flash = async (d) => (await d.text()).split('\n').filter(Boolean).pop()

// clear stale marks via the corpus route (toggle each off)
let marks = (await (await fetch(BASE + 'marks')).json()).marks
for (const id of marks) await fetch(BASE + 'marks/' + encodeURIComponent(id), { method: 'POST' })
console.log('marks after clear:', (await (await fetch(BASE + 'marks')).json()).marks)

const d = await drive(BASE)
async function gotoNode(id){ await d.press('g',300); await d.type(id,150); await d.press('Enter',600) }
let all = await nodes()
const committed = all.find(n => n.id.startsWith('adjudicate'))
const doc = all.find(n => n.kind === 'document')
console.log('target committed:', committed.id, committed.status, 'doc:', doc.id, JSON.stringify(doc.label))

// STEP 7: focus committed node, I to insert ref into active doc
await gotoNode(committed.id)
console.log('flash after goto:', await flash(d))
await d.press('I', 1200)
console.log('flash after I:', await flash(d))
all = await nodes()
let docAfter = all.find(n => n.kind === 'document')
const hasRef = /\[\^/.test(docAfter.label || '')
console.log('STEP7 insertRef:', hasRef, 'body=', JSON.stringify(docAfter.label))
await d.shot(SHOTS + 'mk-A-design-6.png')

// STEP 8: write + strip
await d.press('w', 800)
console.log('flash after w (enter PROSE):', await flash(d))
await d.type('Conclusion is recorded. ', 250)
await d.press('Tab', 600)
console.log('flash after Tab (jump to chip):', await flash(d))
await d.press('S', 600)
console.log('flash after S (strip):', await flash(d))
await d.press('Escape', 1200)
all = await nodes()
const docFinal = all.find(n => n.kind === 'document')
const wrote = /Conclusion is recorded/.test(docFinal.label || '')
const stripped = !/\[\^/.test(docFinal.label || '')
console.log('STEP8 write:', wrote, 'strippedChip:', stripped, 'body=', JSON.stringify(docFinal.label))
await d.shot(SHOTS + 'mk-A-design-7.png')
console.log('ERRS:', JSON.stringify(d.errs))
await d.close()
