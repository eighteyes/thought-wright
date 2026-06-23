// mk-A-insertref.mjs — isolate STEP 7 insertRef. Fresh corpus state already has nodes; build minimal repro.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const BASE = 'http://localhost:8811/'
const nodes = async () => (await fetch(BASE + 'nodes')).json()
const flash = async (d) => (await d.text()).split('\n').filter(Boolean).pop()

const d = await drive(BASE)
async function gotoNode(id){ await d.press('g',300); await d.type(id,150); await d.press('Enter',600) }

let all = await nodes()
const doc = all.find(n => n.kind === 'document')
const committed = all.find(n => n.status === 'committed' && n.kind !== 'workspace' && n.kind !== 'document')
console.log('doc:', doc && doc.id, JSON.stringify(doc && doc.label))
console.log('committed target:', committed && committed.id, committed && committed.status, committed && committed.kind)

// focus the committed node
await gotoNode(committed.id)
console.log('after goto, flash:', await flash(d))
// dump activeDoc / current / region from page
const dbg = await d.pg.evaluate(() => ({ activeDoc: window.activeDoc, current: window.current, region: window.region, docsLen: (window.docs||[]).length }))
console.log('page state (may be undefined if not global):', JSON.stringify(dbg))
// press I
await d.press('I', 1000)
console.log('after I, flash:', await flash(d))
all = await nodes()
const docAfter = all.find(n => n.kind === 'document')
console.log('doc body after I:', JSON.stringify(docAfter && docAfter.label))
console.log('ERRS:', d.errs)
await d.close()
