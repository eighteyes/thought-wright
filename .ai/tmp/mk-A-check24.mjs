// mk-A-check24.mjs — CHECK 2 (persistence/partition, bidirectional, g-goto nav) + CHECK 4 (demote symmetry + block).
// Runs on the FRESH 8811 corpus. No model needed.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const BASE = 'http://localhost:8811/'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const nodes = async () => (await fetch(BASE + 'nodes')).json()
const flash = async (d) => (await d.text()).split('\n').filter(Boolean).pop()
const out = {}

const d = await drive(BASE)
async function gotoNode(id){ await d.press('g',300); await d.type(id,150); await d.press('Enter',700) }

// ================= CHECK 2: partition / persistence =================
// nodeA in Workspace 1 (boot-minted), seeded FIRST.
let all = await nodes()
const w1 = all.find(n => n.kind === 'workspace').id
await d.press('A', 300); await d.type('NODE-A-in-W1', 200); await d.press('Enter', 900)
all = await nodes()
const nodeA = all.find(n => /NODE-A-in-W1/.test(n.label))
// make space 2, seed nodeB there
await d.press('Control+n', 400); await d.type('W2', 150); await d.press('Enter', 900)
all = await nodes()
const wsList = all.filter(n => n.kind === 'workspace')
const w2 = wsList.find(w => w.id !== w1).id
await d.press('A', 300); await d.type('NODE-B-in-W2', 200); await d.press('Enter', 900)
all = await nodes()
const nodeB = all.find(n => /NODE-B-in-W2/.test(n.label))
out.c2_diskA_parent_w1 = nodeA && nodeA.parent === w1
out.c2_diskB_parent_w2 = nodeB && nodeB.parent === w2
console.log('CHECK2 disk membership: A.parent=', nodeA && nodeA.parent, '(w1=', w1, ') B.parent=', nodeB && nodeB.parent, '(w2=', w2, ')')
await d.close()

// FRESH session — navigate by g-goto (lands in node's own ws regardless of sort order)
const d2 = await drive(BASE)
await d2.wait(900)
async function goto2(id){ await d2.press('g',300); await d2.type(id,150); await d2.press('Enter',700) }
// land on nodeA's workspace
await goto2(nodeA.id)
let textW1 = await d2.text()
const A_on_w1 = /NODE-A-in-W1/.test(textW1)
const B_absent_w1 = !/NODE-B-in-W2/.test(textW1)
await d2.shot(SHOTS + 'mk-A-check2-w1.png')
// land on nodeB's workspace
await goto2(nodeB.id)
let textW2 = await d2.text()
const B_on_w2 = /NODE-B-in-W2/.test(textW2)
const A_absent_w2 = !/NODE-A-in-W1/.test(textW2)
await d2.shot(SHOTS + 'mk-A-check2-w2.png')
out.c2_A_present_w1 = A_on_w1
out.c2_B_absent_w1_noCollapse = B_absent_w1
out.c2_B_present_w2 = B_on_w2
out.c2_A_absent_w2_noCollapse = A_absent_w2
console.log('CHECK2 fresh-session partition: A-on-w1=', A_on_w1, 'B-absent-w1=', B_absent_w1, '| B-on-w2=', B_on_w2, 'A-absent-w2=', A_absent_w2)
console.log('  c2 errs:', JSON.stringify(d2.errs))
await d2.close()

// ================= CHECK 4: demote symmetry + block + footer advertise =================
const d3 = await drive(BASE)
await d3.wait(700)
async function goto3(id){ await d3.press('g',300); await d3.type(id,150); await d3.press('Enter',700) }
// footer advertises 'd demote'
const footer = await d3.pg.evaluate(() => document.getElementById('keyhint').innerText)
out.c4_footer_advertises_demote = /demote/i.test(footer)
console.log('CHECK4 footer keyhint:', JSON.stringify(footer))
// help overlay advertises demote too
await d3.press('?', 400)
const helpText = await d3.pg.evaluate(() => document.getElementById('peek').innerText)
out.c4_help_advertises_demote = /demote/i.test(helpText)
console.log('CHECK4 help has demote:', out.c4_help_advertises_demote)
await d3.press('Escape', 300)

// goto nodeA (committed). SYMMETRY: demote → bench proposal, then promote → committed again.
await goto3(nodeA.id)
await d3.press('d', 700)   // demote
console.log('flash after demote:', await flash(d3))
let s = (await nodes()).find(n => n.id === nodeA.id)
out.c4_demote_to_proposal = s && s.status === 'proposal'
await d3.shot(SHOTS + 'mk-A-check4-demoted.png')
// the demoted node should now read as a BENCH proposal — confirm via DOM that it's styled bench/proposal
const demotedClass = await d3.pg.evaluate((id) => { const els=[...document.querySelectorAll('.node')]; const el=els.find(e=>e.innerText.includes('NODE-A-in-W1')); return el?el.className:null }, nodeA.id)
out.c4_demoted_renders_bench = demotedClass && /bench/.test(demotedClass)
console.log('CHECK4 demoted node DOM class:', demotedClass)
// promote back (symmetry round-trip)
await goto3(nodeA.id)
await d3.press('p', 800)
console.log('flash after re-promote:', await flash(d3))
s = (await nodes()).find(n => n.id === nodeA.id)
out.c4_promote_back_committed = s && s.status === 'committed'
console.log('CHECK4 symmetry: demote→proposal=', out.c4_demote_to_proposal, 're-promote→committed=', out.c4_promote_back_committed)

// BLOCK: project nodeA into a doc, then try to demote → must be blocked.
// nodeA is in w1. Ensure we're on w1, mint a doc, insert ref to nodeA, then attempt demote.
await goto3(nodeA.id)   // lands on w1
await d3.press('D', 400); await d3.type('DocForBlock', 150); await d3.press('Enter', 900)
await goto3(nodeA.id)   // focus committed nodeA again
await d3.press('I', 900) // insert [^id] ref into active doc
console.log('flash after I (insert ref):', await flash(d3))
let docB = (await nodes()).find(n => n.kind === 'document')
out.c4_ref_inserted = docB && /\[\^/.test(docB.label || '')
console.log('CHECK4 ref inserted into doc:', out.c4_ref_inserted, JSON.stringify(docB && docB.label))
// now attempt demote on the referenced node
await goto3(nodeA.id)
await d3.press('d', 700)
const blockFlash = await flash(d3)
console.log('flash after demote-on-referenced:', JSON.stringify(blockFlash))
out.c4_demote_blocked_when_referenced = /demote blocked/i.test(blockFlash)
// confirm it stayed committed (block actually prevented the demote)
s = (await nodes()).find(n => n.id === nodeA.id)
out.c4_stayed_committed_after_block = s && s.status === 'committed'
await d3.shot(SHOTS + 'mk-A-check4-blocked.png')
console.log('CHECK4 block: blockedMsg=', out.c4_demote_blocked_when_referenced, 'stayedCommitted=', out.c4_stayed_committed_after_block)
console.log('  c4 errs:', JSON.stringify(d3.errs))
await d3.close()

console.log('\n=== CHECK 2 + 4 RESULT ===')
console.log(JSON.stringify(out, null, 2))
