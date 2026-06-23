// converge-B.mjs — cold keyboard drive of the CLEAR->ADD2->MARK2->MERGE loop, run TWICE, on stab-B.
// Asserts: clear is discoverable (footer) + keyboard-invoked; add2/mark2 work; merge lands a non-empty
// reconciled proposal; run-2 operates on exactly the 2nd pair (no contamination from run-1 marks).
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const URL = 'http://localhost:8812/'

const marks = (d) => d.pg.evaluate(async () => (await (await fetch('/marks')).json()).marks)
const nodes = (d) => d.pg.evaluate(async () => (await (await fetch('/nodes')).json()))
const footer = (d) => d.pg.evaluate(() => document.getElementById('hud')?.innerText || '')
const toast  = (d) => d.pg.evaluate(() => document.getElementById('toast')?.innerText || '')

async function addSeed(d, text){
  await d.press('n', 300)            // open note input (empty space => root seed)
  await d.type(text, 250)
  await d.press('Enter', 600)        // commit
}
async function markCursor(d){ await d.press('m', 400) }
async function merge(d){
  await d.press(' ', 250)            // -> AUGMENT
  await d.press('a', 1500)           // adjudicate @  (real model call)
}

const out = {}
const d = await drive(URL)
try {
  // ---- discoverability: CLEAR must be in the persistent footer (HUMAN mode) ----
  const f0 = await footer(d)
  out.footerHasClear = /clear/i.test(f0)
  out.footerSample = f0.replace(/\s+/g,' ').slice(0,200)

  // ---- CLEAR with no marks: feedback, not silence ----
  await d.press('C', 400)
  out.clearEmptyToast = await toast(d)

  // ================= RUN 1 =================
  await addSeed(d, 'centralize state in one store')
  await addSeed(d, 'keep state local to each component')
  // cursor is on seed 2 after add; mark it, then move up and mark seed 1
  await markCursor(d)                // mark seed2 (cursor)
  await d.press('ArrowUp', 300)
  await markCursor(d)                // mark seed1
  out.run1_marksBeforeMerge = await marks(d)
  await merge(d)
  // wait for the real model call to land the proposal
  await d.wait(38000)
  await d.shot(`${SHOTS}/converge-B-run1.png`)
  const n1 = await nodes(d)
  const merge1 = n1.find(n => n.schema==='adjudicate' && (n.kind==='merge'))
  out.run1_mergeProposalFound = !!merge1
  out.run1_mergeStatus = merge1?.status
  out.run1_mergeBodyLen = (merge1?.label||'').trim().length
  out.run1_mergeBodyHead = (merge1?.label||'').replace(/\s+/g,' ').slice(0,120)
  out.run1_mergeParents = merge1?.parents || merge1?.parent
  out.run1_marksAfterMerge = await marks(d)   // expect: still the run-1 pair (NOT auto-cleared)

  // ================= RUN 2 =================
  // HUMAN-invoked CLEAR wipes run-1 leftover marks (this is step 1 of the loop)
  await d.press('C', 500)
  out.run2_clearToast = await toast(d)
  out.run2_marksAfterClear = await marks(d)    // expect: []

  await addSeed(d, 'ship the MVP this week')
  await addSeed(d, 'delay launch to harden tests')
  await markCursor(d)
  await d.press('ArrowUp', 300)
  await markCursor(d)
  out.run2_marksBeforeMerge = await marks(d)   // expect EXACTLY the 2 new seeds
  await merge(d)
  await d.wait(38000)
  await d.shot(`${SHOTS}/converge-B-run2.png`)
  const n2 = await nodes(d)
  const merges = n2.filter(n => n.schema==='adjudicate' && n.kind==='merge')
  out.run2_totalMergeProposals = merges.length
  const merge2 = merges[merges.length-1]
  out.run2_mergeBodyLen = (merge2?.label||'').trim().length
  out.run2_mergeBodyHead = (merge2?.label||'').replace(/\s+/g,' ').slice(0,120)
  out.run2_mergeParents = merge2?.parents || merge2?.parent

  out.errs = d.errs
} catch(e){
  out.FATAL = String(e.stack||e)
} finally {
  console.log(JSON.stringify(out, null, 2))
  await d.close()
}
