// mk-test-A.mjs — deterministic test harness for STAB A ("spatial-canvas", three-column DOCUMENT|WORKBENCH|QUEUE).
// One line: spawn server.mjs in WK_MOCK mode against a fresh temp corpus, drive it by keystroke, assert the 8 invariants.
// Responsibilities:
//   - Own the server lifecycle (spawn with WK_MOCK=1 + isolated WK_CORPUS + PORT; wait for ready; kill at end)
//   - Drive the keyboard-only UI via mk-driver.drive() and assert on the .current selection class + column membership
//   - Identify nodes by LABEL text (the mock embeds the input gist), never by id (ids are random)
//   - Print "PASS <name>" / "FAIL <name> — <detail>"; exit nonzero if any assertion fails
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const STAB = '/Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-A'
const PORT = 8833
const URL = `http://localhost:${PORT}/`

let failed = 0
const results = []
function pass(name) { console.log('PASS ' + name); results.push({ name, ok: true }) }
function fail(name, detail) { console.log('FAIL ' + name + ' — ' + detail); results.push({ name, ok: false, detail }); failed++ }
function assert(cond, name, detail) { cond ? pass(name) : fail(name, detail) }

// ---- fresh isolated corpus (wiped per run; no leftover marks or fork-*.md) ----
const CORPUS = mkdtempSync(join(tmpdir(), 'wk-stabA-'))

// ---- spawn the server, wait for the ready line ----
function startServer() {
  return new Promise((resolve, reject) => {
    const srv = spawn('node', ['server.mjs'], {
      cwd: STAB,
      env: { ...process.env, WK_MOCK: '1', WK_CORPUS: CORPUS, PORT: String(PORT) },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let ready = false
    srv.stdout.on('data', d => { if (!ready && String(d).includes('workshop substrate')) { ready = true; resolve(srv) } })
    srv.stderr.on('data', d => process.stderr.write('[srv] ' + d))
    srv.on('exit', c => { if (!ready) reject(new Error('server exited before ready, code ' + c)) })
    setTimeout(() => { if (!ready) reject(new Error('server start timeout')) }, 10000)
  })
}

// ---- page-side helpers (run in the browser) ----
const SNAP = () => ({
  // column headers
  headers: [...document.querySelectorAll('#regions .hdr')].map(e => e.className.replace('hdr ', '').trim() + ':' + e.innerText),
  // node labels per column
  workbench: [...document.querySelectorAll('.node.workbench:not(.satellite)')].map(e => (e.querySelector('.label')?.innerText || '').replace(/\s+/g, ' ').trim()),
  queue: [...document.querySelectorAll('.node.queue')].map(e => (e.querySelector('.label')?.innerText || '').replace(/\s+/g, ' ').trim()),
  // the SELECTION = .current class (this app's focus is the JS `current` var → .current CSS, NOT activeElement)
  current: (() => { const c = document.querySelector('.node.current'); return c ? { kind: c.className.includes('queue') ? 'queue' : 'workbench', label: (c.querySelector('.label')?.innerText || '').replace(/\s+/g, ' ').trim() } : null })(),
  currentDoc: (() => { const c = document.querySelector('.doccol.current'); return c ? (c.querySelector('.dt')?.innerText || '') : null })(),
  region: document.getElementById('region-ind')?.innerText,
  wsind: document.getElementById('wsind')?.innerText,
  docBody: document.querySelector('.doccol.active .dbody')?.innerText || '',
  msg: document.getElementById('msg')?.innerText,
})

// helper: enter a value into the prompt overlay (a/A/D/g all open it), then Enter
async function promptType(d, key, text, wait = 400) {
  await d.press(key, 250)
  await d.type(text, 200)
  await d.press('Enter', wait)
}

// ============================================================================
async function run() {
  const srv = await startServer()
  await new Promise(r => setTimeout(r, 400))
  try {
    let d = await drive(URL)
    await d.wait(700)

    // ---- 1. LAYOUT: three columns ----
    {
      const s = await d.pg.evaluate(SNAP)
      const h = s.headers.join(' | ')
      const ok = /doc/.test(h) && /wb/.test(h) && /queue/.test(h)
        && /DOCUMENT/i.test(h) && /WORKBENCH/i.test(h) && /QUEUE/i.test(h)
      assert(ok, 'LAYOUT three columns', 'headers=' + h)
    }

    // ---- seed two human notes (origin split: land in WORKBENCH) ----
    await promptType(d, 'A', 'alpha thought')
    await promptType(d, 'A', 'beta thought')

    // ---- 2. ORIGIN SPLIT ----
    {
      const s = await d.pg.evaluate(SNAP)
      const humanInWb = s.workbench.some(l => l.includes('alpha thought')) && s.workbench.some(l => l.includes('beta thought'))
      const humanNotInQueue = !s.queue.some(l => l.includes('alpha thought'))
      assert(humanInWb && humanNotInQueue, 'ORIGIN SPLIT human→workbench',
        'wb=' + JSON.stringify(s.workbench) + ' q=' + JSON.stringify(s.queue))

      // now a MODEL verb: fork the focused workbench node → output lands in QUEUE
      // focus a workbench node (ensure not on a doc), then Space→AUGMENT, f→fork
      await d.press(' ', 250)   // HUMAN→AUGMENT
      await d.press('f', 800)   // fork (mock, instant)
      await d.wait(400)
      const s2 = await d.pg.evaluate(SNAP)
      const mockInQueue = s2.queue.some(l => l.includes('MOCK framing 1'))
      assert(mockInQueue, 'ORIGIN SPLIT model→queue (MOCK text in right column)',
        'queue=' + JSON.stringify(s2.queue))
    }

    // ---- 3. ACCEPT: focus a queue item, ENTER → workbench; survives reload ----
    {
      // after fork, current is the first framing proposal in the queue. Accept it.
      let s = await d.pg.evaluate(SNAP)
      if (!s.current || s.current.kind !== 'queue') {
        // navigate into the queue
        await d.press('ArrowRight', 300)
        s = await d.pg.evaluate(SNAP)
      }
      const acceptedLabel = s.current?.label || ''
      await d.press('Enter', 600)   // accept → promote
      await d.wait(400)
      const s2 = await d.pg.evaluate(SNAP)
      const nowInWb = s2.workbench.some(l => l.includes('MOCK framing 1'))
      assert(nowInWb, 'ACCEPT proposal→workbench',
        'accepted=' + acceptedLabel + ' wb=' + JSON.stringify(s2.workbench))

      // reload: a second drive() against the SAME running server
      await d.close()
      d = await drive(URL)
      await d.wait(800)
      const s3 = await d.pg.evaluate(SNAP)
      const stillInWb = s3.workbench.some(l => l.includes('MOCK framing 1'))
      assert(stillInWb, 'ACCEPT survives reload',
        'wb-after-reload=' + JSON.stringify(s3.workbench))
    }

    // ---- 5. ARROWS / NAVIGATION (hard assertion: .current changes) ----
    // Do this BEFORE insert/write so columns are well-populated. We need >=2 wb nodes and >=1 queue node.
    {
      // ensure a queue node exists: fork a workbench node again
      // focus first workbench node
      await d.press('ArrowLeft', 200); await d.press('ArrowLeft', 200) // bias toward leftmost (doc) then come back
      await d.press('ArrowRight', 250) // into workbench
      let s = await d.pg.evaluate(SNAP)
      if (!s.current || s.current.kind !== 'workbench') {
        // force focus into workbench
        await d.press('ArrowRight', 250)
        s = await d.pg.evaluate(SNAP)
      }
      // make a queue node
      await d.press(' ', 250); await d.press('f', 700); await d.wait(400)
      // start: focus into workbench (left from queue), then walk to the TOP of the column.
      // (ArrowDown is a deliberate no-op at the column BOTTOM — landing there gives a false RED. Probe
      //  proved up/down/left/right all move; assert from the top so down has somewhere to go.)
      await d.press('ArrowLeft', 300)
      for (let i = 0; i < 6; i++) await d.press('ArrowUp', 130)
      const before = await d.pg.evaluate(SNAP)

      // UP/DOWN within workbench column should change current.label (we have >=2 wb nodes)
      await d.press('ArrowDown', 300)
      const afterDown = await d.pg.evaluate(SNAP)
      const downMoved = JSON.stringify(before.current) !== JSON.stringify(afterDown.current)
      assert(downMoved, 'ARROWS down moves within column',
        'before=' + JSON.stringify(before.current) + ' after=' + JSON.stringify(afterDown.current))

      await d.press('ArrowUp', 300)
      const afterUp = await d.pg.evaluate(SNAP)
      const upMoved = JSON.stringify(afterDown.current) !== JSON.stringify(afterUp.current)
      assert(upMoved, 'ARROWS up moves within column',
        'down=' + JSON.stringify(afterDown.current) + ' up=' + JSON.stringify(afterUp.current))

      // RIGHT crosses workbench→queue (queue populated)
      const beforeRight = await d.pg.evaluate(SNAP)
      await d.press('ArrowRight', 300)
      const afterRight = await d.pg.evaluate(SNAP)
      const rightCrossed = afterRight.current?.kind === 'queue' && beforeRight.current?.kind !== 'queue'
      assert(rightCrossed, 'ARROWS right crosses to queue column',
        'before=' + JSON.stringify(beforeRight.current) + ' after=' + JSON.stringify(afterRight.current))

      // LEFT crosses queue→workbench
      await d.press('ArrowLeft', 300)
      const afterLeft = await d.pg.evaluate(SNAP)
      const leftCrossed = afterLeft.current?.kind === 'workbench'
      assert(leftCrossed, 'ARROWS left crosses to workbench column',
        'after=' + JSON.stringify(afterLeft.current))
    }

    // ---- 4. INSERT+WRITE: insert a workbench node → [^ref] in DOCUMENT; write prose; strip ----
    {
      // mint a document
      await promptType(d, 'D', 'Findings')
      await d.wait(300)
      // move into workbench, focus a committed node, insert ref
      await d.press('ArrowRight', 300)   // doc → workbench
      let s = await d.pg.evaluate(SNAP)
      if (!s.current || s.current.kind !== 'workbench') { await d.press('ArrowRight', 300); s = await d.pg.evaluate(SNAP) }
      await d.press('I', 600)            // insert [^ref] into active doc
      await d.wait(300)
      const afterInsert = await d.pg.evaluate(SNAP)
      const hasRef = /▸/.test(afterInsert.docBody) || /\[\^/.test(afterInsert.docBody)
      assert(hasRef, 'INSERT [^ref] appears in DOCUMENT', 'docBody=' + JSON.stringify(afterInsert.docBody.slice(0, 120)))

      // write prose: focus doc, w → PROSE, type, Esc saves
      // move left to the document
      await d.press('ArrowLeft', 300)
      await d.press('w', 400)           // enter PROSE
      await d.type(' written prose here', 300)
      await d.press('Escape', 500)      // save + exit prose
      await d.wait(300)
      const afterWrite = await d.pg.evaluate(SNAP)
      const wroteProse = afterWrite.docBody.includes('written prose here')
      assert(wroteProse, 'WRITE prose into DOCUMENT', 'docBody=' + JSON.stringify(afterWrite.docBody.slice(0, 160)))

      // strip the marker: enter PROSE, Tab jumps to the chip, S strips it
      await d.press('w', 400)           // PROSE
      await d.press('Tab', 350)         // jump to [^ref] chip
      await d.press('S', 350)           // strip
      await d.press('Escape', 500)      // save + exit
      await d.wait(300)
      const afterStrip = await d.pg.evaluate(SNAP)
      const stripped = !/▸/.test(afterStrip.docBody) && !/\[\^/.test(afterStrip.docBody)
      assert(stripped, 'STRIP marker from DOCUMENT', 'docBody=' + JSON.stringify(afterStrip.docBody.slice(0, 160)))
    }

    // ---- 6. CONVERGE SINGLE-WS: clear → add 2 → mark both → merge → proposal in QUEUE; repeat clean ----
    {
      // fresh workspace to avoid contamination from earlier nodes
      await d.pg.evaluate(() => {})  // noop
      // new workspace (Ctrl+n)
      await newWorkspaceViaKeys(d, 'converge one')
      await d.wait(300)

      // clear marks
      await d.press('M', 300)
      // add two seeds
      await promptType(d, 'A', 'converge-A-one')
      await promptType(d, 'A', 'converge-B-one')
      // mark both: focus first (up), m, down, m
      await focusWorkbenchTop(d)
      await markCurrent(d)
      await d.press('ArrowDown', 300)
      await markCurrent(d)
      const marked1 = await d.pg.evaluate(() => document.querySelectorAll('.node.marked').length)
      // merge (adjudicate): Space → AUGMENT, j
      await d.press(' ', 250)
      await d.press('j', 700)
      await d.wait(500)
      const s = await d.pg.evaluate(SNAP)
      const crux1 = s.queue.filter(l => l.includes('MOCK crux'))
      assert(marked1 >= 2 && crux1.length === 1, 'CONVERGE single-ws merge → 1 proposal in queue',
        'marked=' + marked1 + ' cruxProposals=' + crux1.length + ' queue=' + JSON.stringify(s.queue))

      // repeat once in a SECOND fresh single workspace → its own clean pair
      await newWorkspaceViaKeys(d, 'converge two')
      await d.wait(300)
      await d.press('M', 300)
      await promptType(d, 'A', 'converge-A-two')
      await promptType(d, 'A', 'converge-B-two')
      await focusWorkbenchTop(d)
      await markCurrent(d)
      await d.press('ArrowDown', 300)
      await markCurrent(d)
      await d.press(' ', 250); await d.press('j', 700); await d.wait(500)
      const s2 = await d.pg.evaluate(SNAP)
      const crux2 = s2.queue.filter(l => l.includes('MOCK crux'))
      // exactly one crux proposal, derived from the '-two' pair (gist proves provenance — not contaminated
      // by run-one), and run-two's workspace does not show run-one's nodes.
      const cleanRepeat = crux2.length === 1 && /converge-[AB]-two/.test(crux2[0]) &&
        !s2.workbench.some(l => l.includes('converge-A-one')) // run-two ws does not show run-one nodes
      assert(cleanRepeat, 'CONVERGE repeat is its own clean pair (no contamination)',
        'crux2=' + JSON.stringify(crux2) + ' wb=' + JSON.stringify(s2.workbench))
    }

    // ---- 7. CONVERGE MULTI-WS: marks in WS1 must not bleed into WS2's merge ----
    {
      // workspace ONE
      await newWorkspaceViaKeys(d, 'multi one')
      await d.wait(300)
      await d.press('M', 300)
      await promptType(d, 'A', 'WS1-node-X')
      await promptType(d, 'A', 'WS1-node-Y')
      await focusWorkbenchTop(d)
      await markCurrent(d)
      await d.press('ArrowDown', 300)
      await markCurrent(d)
      // merge in WS1
      await d.press(' ', 250); await d.press('j', 700); await d.wait(500)
      const ws1 = await d.pg.evaluate(SNAP)
      const ws1Crux = ws1.queue.filter(l => l.includes('MOCK crux'))
      assert(ws1Crux.length === 1, 'CONVERGE multi-ws: WS1 merge produced a proposal',
        'ws1queue=' + JSON.stringify(ws1.queue))

      // workspace TWO — DO NOT clear marks (the bug class: WS1 marks must not contaminate WS2)
      await newWorkspaceViaKeys(d, 'multi two')
      await d.wait(300)
      await promptType(d, 'A', 'WS2-node-P')
      await promptType(d, 'A', 'WS2-node-Q')
      await focusWorkbenchTop(d)
      await markCurrent(d)
      await d.press('ArrowDown', 300)
      await markCurrent(d)
      // merge in WS2
      await d.press(' ', 250); await d.press('j', 700); await d.wait(600)
      const ws2 = await d.pg.evaluate(SNAP)
      const ws2Crux = ws2.queue.filter(l => l.includes('MOCK crux'))
      // The proposal MUST appear in WS2's VISIBLE queue (not misrouted to WS1, not a false success over empty queue),
      // and it must be derived from WS2's nodes (gist contains WS2 content), not WS1's.
      const visibleInWs2 = ws2Crux.length === 1
      const derivedFromWs2 = ws2Crux.some(l => /WS2-node-[PQ]/.test(l))
      const notContaminatedByWs1 = !ws2Crux.some(l => /WS1-node-[XY]/.test(l))
      assert(visibleInWs2 && derivedFromWs2 && notContaminatedByWs1, 'CONVERGE multi-ws: WS2 proposal visible & uncontaminated',
        'ws2queue=' + JSON.stringify(ws2.queue) + ' wsind=' + ws2.wsind)
    }

    // ---- 8. DEMOTE: accept→demote returns to QUEUE; blocked when document [^ref]-references it ----
    {
      // fresh workspace for a clean demote test
      await newWorkspaceViaKeys(d, 'demote ws')
      await d.wait(300)
      await d.press('M', 300)
      await promptType(d, 'A', 'demoteSeed')
      // fork it → queue, accept → workbench
      await focusWorkbenchTop(d)
      await d.press(' ', 250); await d.press('f', 700); await d.wait(400)
      // current should be a queue proposal; accept it
      let s = await d.pg.evaluate(SNAP)
      if (s.current?.kind !== 'queue') { await d.press('ArrowRight', 300) }
      await d.press('Enter', 600); await d.wait(400)  // accept → workbench
      let sAcc = await d.pg.evaluate(SNAP)
      const acceptedInWb = sAcc.workbench.some(l => l.includes('MOCK framing 1'))
      // focus the accepted node in workbench, demote it
      // navigate to workbench, find the MOCK framing node
      await d.press('ArrowLeft', 300)  // queue→workbench (if we were in queue)
      // ensure current is the MOCK framing committed node
      await focusLabel(d, 'MOCK framing 1')
      await d.press('d', 500); await d.wait(400)   // demote
      const sDem = await d.pg.evaluate(SNAP)
      const backInQueue = sDem.queue.some(l => l.includes('MOCK framing 1'))
      assert(acceptedInWb && backInQueue, 'DEMOTE returns node to queue',
        'wbAcc=' + acceptedInWb + ' queueAfterDemote=' + JSON.stringify(sDem.queue))

      // now: accept again, insert a doc [^ref] to it, then demote must be BLOCKED
      await focusLabel(d, 'MOCK framing 1') // it's now a queue proposal
      let sQ = await d.pg.evaluate(SNAP)
      if (sQ.current?.kind !== 'queue') await d.press('ArrowRight', 300)
      await focusLabel(d, 'MOCK framing 1')
      await d.press('Enter', 600); await d.wait(400)  // accept back to workbench
      // mint a doc, insert ref
      await promptType(d, 'D', 'DemoteDoc')
      await d.press('ArrowRight', 300)  // doc → workbench
      await focusLabel(d, 'MOCK framing 1')
      await d.press('I', 600); await d.wait(300)   // insert [^ref] into doc
      // try to demote → must be blocked (referencing doc)
      await focusLabel(d, 'MOCK framing 1')
      await d.press('d', 500); await d.wait(300)
      const sBlocked = await d.pg.evaluate(SNAP)
      const stillCommitted = sBlocked.workbench.some(l => l.includes('MOCK framing 1'))
      const blockedMsg = /blocked/i.test(sBlocked.msg || '')
      assert(stillCommitted && blockedMsg, 'DEMOTE blocked when document references node',
        'stillCommitted=' + stillCommitted + ' msg=' + JSON.stringify(sBlocked.msg))
    }

    await d.close()
  } finally {
    srv.kill('SIGKILL')
    try { rmSync(CORPUS, { recursive: true, force: true }) } catch {}
  }

  console.log('\n==== ' + (failed ? failed + ' FAILED' : 'ALL PASS') + ' (' + results.length + ' assertions) ====')
  process.exit(failed ? 1 : 0)
}

// ---- keyboard macros (operate via the real keymap) ----
async function newWorkspaceViaKeys(d, name) {
  // Ctrl+n opens the new-workspace prompt
  await d.pg.keyboard.down('Control'); await d.pg.keyboard.press('n'); await d.pg.keyboard.up('Control')
  await d.wait(300)
  await d.type(name, 200)
  await d.press('Enter', 500)
}
async function focusWorkbenchTop(d) {
  // bias focus to the top of the workbench column
  await d.press('ArrowLeft', 150); await d.press('ArrowLeft', 150) // toward document
  await d.press('ArrowRight', 250) // into workbench
  // walk up to the top
  for (let i = 0; i < 6; i++) await d.press('ArrowUp', 120)
}
async function markCurrent(d) { await d.press('m', 300) }
async function focusLabel(d, needle) {
  // walk the current selection to the node whose label contains needle, scanning both columns
  for (let col = 0; col < 2; col++) {
    for (let i = 0; i < 10; i++) {
      const s = await d.pg.evaluate(() => { const c = document.querySelector('.node.current'); return c ? (c.querySelector('.label')?.innerText || '') : '' })
      if (s.includes(needle)) return true
      await d.press('ArrowDown', 130)
    }
    // jump to the other column and scan from top
    await d.press(col === 0 ? 'ArrowRight' : 'ArrowLeft', 200)
    for (let i = 0; i < 8; i++) await d.press('ArrowUp', 110)
  }
  return false
}

run().catch(e => { console.error('HARNESS ERROR', e); try { } finally { process.exit(2) } })
