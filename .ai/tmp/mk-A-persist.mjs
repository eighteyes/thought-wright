// mk-A-persist.mjs — CHECK 2: persistence hard test. Seed in space 1, make space 2, switch, then a SECOND
// drive() (fresh context) reloads and must show the seed STILL in space 1 and ABSENT from space 2 (no collapse).
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const BASE = 'http://localhost:8811/'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const nodes = async () => (await fetch(BASE + 'nodes')).json()
const flash = async (d) => (await d.text()).split('\n').filter(Boolean).pop()

// Use a DEDICATED fresh corpus for this check so spaces are unambiguous.
// (We can't reset 8811's corpus from here; instead we add a NEW workspace + seed and verify membership cross-space.)
const d = await drive(BASE)
async function gotoNode(id){ await d.press('g',300); await d.type(id,150); await d.press('Enter',600) }

// snapshot existing workspaces
let all = await nodes()
let wsBefore = all.filter(n => n.kind === 'workspace')
console.log('workspaces before:', wsBefore.map(w=>w.id))

// Make space 2 via Ctrl+n (clean slate)
await d.press('Control+n', 400)
await d.type('Space Two', 150)
await d.press('Enter', 1000)
all = await nodes()
let ws = all.filter(n => n.kind === 'workspace')
console.log('workspaces after Ctrl+n:', ws.map(w=>w.id))
const space2 = ws[ws.length - 1].id
const space1 = ws[0].id

// We are now ON space 2 (newWorkspace switches activeWs). Seed a node HERE in space 2.
await d.press('A', 300)
await d.type('SEED-IN-SPACE-2-unique-marker', 200)
await d.press('Enter', 1000)
all = await nodes()
const seed2 = all.find(n => /SEED-IN-SPACE-2-unique-marker/.test(n.label) && n.status==='committed')
console.log('seed2:', seed2 && seed2.id, 'parent=', seed2 && seed2.parent, 'expected parent space2=', space2)
const seedParentIsSpace2 = seed2 && seed2.parent === space2

// switch back to space 1
await d.press('Control+1', 800)
console.log('flash after Ctrl+1:', await flash(d))
await d.shot(SHOTS + 'mk-A-persist-space1.png')
// the seed2 marker should NOT be visible on space 1 plane
const onSpace1Text = await d.text()
const seedVisibleOnSpace1 = /SEED-IN-SPACE-2-unique-marker/.test(onSpace1Text)
console.log('seed2 visible while on space 1?', seedVisibleOnSpace1, '(want false)')
await d.close()

// SECOND drive = fresh browser context (cleared in-memory/localStorage). Boot lands on workspaces[0]=space1.
const d2 = await drive(BASE)
await d2.wait(900)
const freshSpace1Text = await d2.text()
const seedVisibleFreshSpace1 = /SEED-IN-SPACE-2-unique-marker/.test(freshSpace1Text)
console.log('FRESH reload lands on space1. seed2 visible?', seedVisibleFreshSpace1, '(want false — no collapse)')
await d2.shot(SHOTS + 'mk-A-persist-fresh-space1.png')
// now switch fresh session to space 2 → seed2 must appear (membership preserved on disk)
// find the space-2 index
all = await nodes()
ws = all.filter(n => n.kind === 'workspace').sort((a,b)=>(a.created||'').localeCompare(b.created||'')||a.id.localeCompare(b.id))
const space2Idx = ws.findIndex(w => w.id === space2) + 1
console.log('space2 index for Ctrl+:', space2Idx)
await d2.press('Control+' + space2Idx, 900)
const freshSpace2Text = await d2.text()
const seedVisibleFreshSpace2 = /SEED-IN-SPACE-2-unique-marker/.test(freshSpace2Text)
console.log('FRESH session on space2. seed2 visible?', seedVisibleFreshSpace2, '(want true)')
await d2.shot(SHOTS + 'mk-A-persist-fresh-space2.png')

// verify on disk: seed2.parent === space2 (corpus owns membership)
all = await nodes()
const seed2Disk = all.find(n => /SEED-IN-SPACE-2-unique-marker/.test(n.label))
console.log('DISK: seed2.parent=', seed2Disk && seed2Disk.parent, '=== space2?', seed2Disk && seed2Disk.parent === space2)

console.log('\n=== CHECK2 RESULT ===')
console.log(JSON.stringify({
  seedParentIsSpace2,
  notVisibleOnSpace1_sameSession: !seedVisibleOnSpace1,
  notVisibleFreshSpace1_noCollapse: !seedVisibleFreshSpace1,
  visibleFreshSpace2_membershipPreserved: seedVisibleFreshSpace2,
  diskMembershipCorrect: !!(seed2Disk && seed2Disk.parent === space2),
}, null, 2))
console.log('ERRS d2:', JSON.stringify(d2.errs))
await d2.close()
