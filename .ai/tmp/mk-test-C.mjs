// mk-test-C.mjs — DETERMINISTIC test harness for STAB C (projection-cockpit, three-column DOCUMENT|WORKBENCH|QUEUE).
// One line: spawn the stab-C server in WK_MOCK mode on a fresh port + fresh corpus, drive it keyboard-only via Playwright,
//           and assert the 7 behaviors (layout, origin-split, accept-persist, insert+write, arrow-nav, converge single/multi-ws).
// Responsibilities:
//   - Own the deterministic test environment: child server with WK_MOCK=1, PORT=<fresh>, WK_CORPUS=<temp dir> (no clock/no random in model)
//   - Assert per-column (#doc-outline/#work-body/#queue-body) and per-selection (.pane.focused .name, .col-row.sel badge) — never activeElement
//   - Print "PASS <name>" / "FAIL <name> — <detail>"; exit nonzero if any FAIL
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
import { spawn, execSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import net from 'node:net'

const STAB = '/Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-C'
const PORT = 8899
const URL = `http://localhost:${PORT}/`

// free the port before we bind it — a SIGKILL'd prior run can leave a lingering listener (EADDRINUSE on
// back-to-back runs). Kill any owner, then poll until the port is actually free, so the harness is rerunnable.
function freePort(port){ try { execSync(`lsof -ti tcp:${port} | xargs kill -9`, { stdio:'ignore' }) } catch {} }
function portFree(port){
  return new Promise(res => {
    const s = net.createServer();
    s.once('error', () => res(false));
    s.once('listening', () => s.close(() => res(true)));
    s.listen(port, '0.0.0.0');
  });
}
async function waitPortFree(port, tries=40){
  for (let i=0;i<tries;i++){ if (await portFree(port)) return true; await new Promise(r=>setTimeout(r,150)) }
  return false
}

// ---- result tracking ----
let failures = 0
function PASS(name){ console.log('PASS ' + name) }
function FAIL(name, detail){ failures++; console.log('FAIL ' + name + ' — ' + detail) }
function check(name, cond, detail){ cond ? PASS(name) : FAIL(name, detail) }

// ---- DOM accessors injected into the page (read SELECTION state, not activeElement) ----
// The app expresses focus/selection via CSS classes, so we read those:
//   focused column  = `.pane.focused .name`
//   selected row id = badge text of `.sel` in the focused column
const PROBE = `(() => {
  const q = s => document.querySelector(s);
  const text = s => { const e = q(s); return e ? e.innerText.trim() : null; };
  const focusedPane = (() => { const e = q('.pane.focused .name'); return e ? e.innerText.trim() : null; })();
  // selected row WITHIN the focused column: capture its index + full label so two same-prefix ids don't collide.
  const selInfo = (() => {
    const pane = q('.pane.focused');
    if (!pane) return null;
    const rows = [...pane.querySelectorAll('.col-row')];
    if (rows.length){
      const i = rows.findIndex(r => r.classList.contains('sel'));
      if (i < 0) return null;
      const lbl = rows[i].querySelector('.lbl');
      return { idx: i, label: lbl ? lbl.innerText.trim() : rows[i].innerText.trim() };
    }
    const orows = [...pane.querySelectorAll('.out-row')];
    if (orows.length){
      const i = orows.findIndex(r => r.classList.contains('sel'));
      if (i < 0) return null;
      return { idx: i, label: orows[i].innerText.trim() };
    }
    return null;
  })();
  const selBadge = selInfo ? (selInfo.idx + ':' + selInfo.label) : null;
  return {
    focusedPane,
    selBadge,
    selIdx: selInfo ? selInfo.idx : null,
    headNames: [...document.querySelectorAll('.pane-head .name')].map(e=>e.innerText.trim()),
    doc:  text('#doc-outline'),
    work: text('#work-body'),
    queue: text('#queue-body'),
    guide: text('#guide-count'),
    wsList: text('#ws-list'),
    markCount: document.querySelectorAll('.pane.focused .col-row .mk').length
      ? [...document.querySelectorAll('.col-row .mk')].filter(e=>e.innerText.trim()==='◆').length : 0,
  };
})()`
async function probe(d){ return await d.pg.evaluate(PROBE) }

// count rows currently rendered in a column body (deterministic settle point after async note/accept)
async function rowCount(d, sel){ return await d.pg.evaluate(s => document.querySelectorAll(`${s} .col-row`).length, sel) }
async function waitWorkRows(d, n, tries=24){
  for (let i=0;i<tries;i++){ if (await rowCount(d, '#work-body') >= n) return true; await d.pg.waitForTimeout(150) }
  return false
}

// mark the top two workbench nodes, then fire adjudicate — but only AFTER the server confirms 2 marks,
// so the synchronous `S.marks.length>=2` guard in the `a` handler never trips on an in-flight mark.
async function markTwoAndMerge(d){
  await focusWorkbench(d)
  // move selection to the top, mark, move down, mark
  await d.press('ArrowUp', 200); await d.press('ArrowUp', 200)   // clamp to index 0
  await d.press('m', 350)
  await d.press('ArrowDown', 250)
  await d.press('m', 350)
  // wait until exactly the 2 marks are visible (◆) before merging
  for (let i=0;i<20;i++){ if ((await probe(d)).markCount >= 2) break; await d.pg.waitForTimeout(150) }
  await d.press(' ', 250)        // AUGMENT
  await d.press('a', 700)        // adjudicate over marks → proposal in QUEUE
}

// ---- inline-prompt entry: open via key, type into the prompt input, Enter ----
async function answerPrompt(d, value, wait=400){
  // the prompt input owns its own keydown; type into it directly then Enter
  await d.pg.waitForSelector('#prompt.on', { timeout: 4000 })
  await d.pg.fill('#prompt-input', value)
  await d.pg.keyboard.press('Enter')
  await d.pg.waitForTimeout(wait)
}
async function promptOpen(d){ return await d.pg.evaluate(() => document.querySelector('#prompt')?.classList.contains('on')) }

// create a workspace named `name` (g w → prompt). newWorkspace auto-creates a default document + lands focus on WORKBENCH.
// The g-chord can be dropped if a prior async render is mid-flight, so retry until the prompt actually opens.
async function makeWorkspace(d, name){
  for (let attempt=0; attempt<3; attempt++){
    await d.press('g', 200)
    await d.press('w', 250)
    if (await promptOpen(d)) break
    await d.pg.waitForTimeout(250)
  }
  await answerPrompt(d, name, 600)
}
// ensure the WORKBENCH column is the focused one (note/mark only fire there)
async function focusWorkbench(d){
  for (let i=0;i<4 && (await probe(d)).focusedPane !== 'WORKBENCH'; i++){ await d.press('Tab', 120) }
}
// note a seed thought into the WORKBENCH. Focus may be on QUEUE after a prior verb (augment auto-jumps),
// so re-home to WORKBENCH first, then n → prompt. The n keypress can be dropped if an async render is
// mid-flight, so retry until the prompt actually opens (same pattern as makeWorkspace).
async function note(d, text){
  await focusWorkbench(d)
  for (let attempt=0; attempt<3; attempt++){
    await d.press('n', 250)
    if (await promptOpen(d)) break
    await focusWorkbench(d)
    await d.pg.waitForTimeout(250)
  }
  await answerPrompt(d, text, 500)
}

// =====================================================================
//  MAIN
// =====================================================================
const corpus = mkdtempSync(join(tmpdir(), 'wk-stabC-'))
let server
async function startServer(){
  freePort(PORT)
  await waitPortFree(PORT)
  return new Promise((resolve, reject) => {
    server = spawn('node', ['server.mjs'], {
      cwd: STAB,
      env: { ...process.env, WK_MOCK: '1', PORT: String(PORT), WK_CORPUS: corpus },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let booted = false
    const onData = (b) => { if (!booted && /workshop substrate/.test(String(b))) { booted = true; resolve() } }
    server.stdout.on('data', onData)
    server.stderr.on('data', (b)=>{ const s=String(b); if (/EADDRINUSE/.test(s)) reject(new Error('port busy: '+s)) })
    setTimeout(()=>{ if (!booted) reject(new Error('server boot timeout')) }, 8000)
  })
}
function stopServer(){ try { server?.kill('SIGKILL') } catch {} }
// Per-assertion ISOLATION: wipe the shared corpus so each block starts from a clean graph (one server,
// one temp dir, but zero leftover nodes/workspaces/marks). This kills cross-assertion contamination AND
// the nondeterministic workspaces[0]/defaultWs fold (date-only `created` + random-nonce ids make sort order
// vary run-to-run). corpus.mjs re-ensures the dir on the next write; allNodes()→[] when the dir is missing;
// the server caches nothing (reads files per call); .wk/marks.json dies with the dir → global marks reset free.
// Call BETWEEN d.close() and the next drive() — never mid-flight. NOT called before a reload-continuity drive.
function resetCorpus(){ try { rmSync(corpus, { recursive: true, force: true }) } catch {} }

try {
  await startServer()
  console.log(`# server up: ${URL} (WK_MOCK, corpus=${corpus})`)

  // ============ Assertion 1 — LAYOUT: three columns DOCUMENT | WORKBENCH | QUEUE ============
  {
    const d = await drive(URL)
    const p = await probe(d)
    const names = p.headNames
    check('1-LAYOUT-three-columns',
      names.length === 3 && names[0] === 'DOCUMENT' && names[1] === 'WORKBENCH' && names[2] === 'QUEUE',
      `head names = ${JSON.stringify(names)}`)
    await d.close()
  }

  // ============ Assertion 2 — ORIGIN SPLIT: human note → WORKBENCH; model verb → QUEUE ============
  {
    resetCorpus()
    const d = await drive(URL)
    await makeWorkspace(d, 'origin')
    // human note lands in WORKBENCH
    await note(d, 'human seed alpha thought')
    let p = await probe(d)
    const noteInWork = /human seed alpha/.test(p.work || '')
    const noteNotInQueue = !/human seed alpha/.test(p.queue || '')
    check('2a-ORIGIN-note-in-workbench', noteInWork && noteNotInQueue,
      `work=${JSON.stringify(p.work)} queue=${JSON.stringify(p.queue)}`)
    // model verb: fork the selected workbench node → output lands in QUEUE (mock text appears in right column)
    await d.press(' ', 200)        // Space → AUGMENT
    await d.press('f', 600)        // f → fork
    p = await probe(d)
    const mockInQueue = /MOCK framing 1 — human seed alpha/.test(p.queue || '')
    const mockNotInWork = !/MOCK framing/.test(p.work || '')
    check('2b-ORIGIN-model-fork-in-queue', mockInQueue && mockNotInWork,
      `queue=${JSON.stringify(p.queue)} work=${JSON.stringify(p.work)}`)
    await d.close()
  }

  // ============ Assertion 3 — ACCEPT: ENTER on QUEUE item → WORKBENCH; survives reload ============
  {
    resetCorpus()                       // wipe BEFORE the first drive only; the reload drive (d2) reuses this same corpus
    const d = await drive(URL)
    await makeWorkspace(d, 'accept')
    await note(d, 'accept seed beta')
    await d.press(' ', 200); await d.press('f', 600)   // fork → 3 framings in QUEUE, focus auto-jumps to QUEUE
    let p = await probe(d)
    const focusedQueue = p.focusedPane === 'QUEUE'
    // ENTER accepts the focused queue item → moves to WORKBENCH
    await d.press('Enter', 600)
    p = await probe(d)
    const movedToWork = /MOCK framing 1 — accept seed beta/.test(p.work || '')
    check('3a-ACCEPT-enter-moves-to-workbench', focusedQueue && movedToWork,
      `focused=${p.focusedPane} work=${JSON.stringify(p.work)}`)
    await d.close()

    // reload (a SECOND drive, fresh page/localStorage) against the SAME corpus → it is STILL in workbench
    const d2 = await drive(URL)
    // pick the 'accept' workspace by index (find it in ws-list)
    const wsList = (await probe(d2)).wsList || ''
    const idx = wsList.split(/\s+/).find(tok => /accept/.test(tok))?.split(':')[0]
    await d2.press('g', 150); await d2.press(String(idx || '1'), 600)
    const p2 = await probe(d2)
    check('3b-ACCEPT-survives-reload', /MOCK framing 1 — accept seed beta/.test(p2.work || ''),
      `after-reload work=${JSON.stringify(p2.work)} (ws=${idx})`)
    await d2.close()
  }

  // ============ Assertion 4 — INSERT+WRITE: insert node → [^ref] in DOCUMENT; write prose; strip marker ============
  {
    resetCorpus()
    const d = await drive(URL)
    await makeWorkspace(d, 'insert')
    await note(d, 'insert seed gamma')
    // focus is WORKBENCH, the seed is selected. i = insert as sibling ref into the doc.
    await d.press('i', 500)
    // verify a [^ref] guidepost is now in the DOCUMENT (outline shows the chip; guide-count rises)
    let p = await probe(d)
    const refPresent = /guideposts: 1/.test(p.guide || '') && /insert seed gamma/.test(p.doc || '')
    check('4a-INSERT-ref-in-document', refPresent,
      `guide=${JSON.stringify(p.guide)} doc=${JSON.stringify(p.doc)}`)
    // go write: Tab to DOCUMENT, \\ to enter WRITE (caret parks at end-of-body, just after the [^id] ref line)
    await d.press('Tab', 200)      // WORKBENCH → QUEUE
    await d.press('Tab', 200)      // QUEUE → DOCUMENT
    p = await probe(d)
    await d.press('\\', 300)       // OUTLINE → WRITE (caret at end, after the ref token)
    // write prose then strip the marker: Backspace just-after [^id] strips the token
    await d.type(' metabolized prose', 300)
    // move caret back to just after the ref token to strip it: simplest is select-all is risky; instead
    // re-enter outline and re-do via a clean strip. Use End/Home navigation: place caret after ref line.
    // The ref line is its own line; prose we typed is on the SAME end line as ref since enterWriteFresh parks at end.
    // Strip: put caret immediately after the closing ']' of the ref. We typed AFTER it, so move Home then to end of ref.
    // Simpler deterministic strip: clear textarea, write a fresh body WITHOUT the marker via Backspacing the whole ref.
    // Place caret right after the marker by pressing Home (start of current line) — the ref+prose share the end line.
    // Instead: select all and retype clean, then assert marker count 0.
    await d.pg.evaluate(() => {
      const ta = document.querySelector('#doc-textarea');
      // position caret immediately after the first [^...] token so Backspace strips it
      const m = ta.value.match(/\[\^[a-zA-Z0-9_-]+\]/);
      if (m) { const pos = ta.value.indexOf(m[0]) + m[0].length; ta.setSelectionRange(pos, pos); }
    })
    await d.press('Backspace', 300)   // strip the marker (caret sits just after it)
    await d.press('\\', 400)          // WRITE → OUTLINE (commits)
    p = await probe(d)
    const stripped = /metabolized prose/.test(p.doc || '') && (/no guideposts/.test(p.guide || '') || /guideposts: 0/.test(p.guide || ''))
    check('4b-WRITE-prose-and-strip-marker', stripped,
      `guide=${JSON.stringify(p.guide)} doc=${JSON.stringify(p.doc)}`)
    await d.close()
  }

  // ============ Assertion 5 — ARROWS actually change focus (cross columns L/R; within column U/D) ============
  {
    resetCorpus()
    const d = await drive(URL)
    await makeWorkspace(d, 'arrows')
    await note(d, 'arrow node one')
    await note(d, 'arrow node two')   // 2 nodes so Down can move within the column
    // DETERMINISTIC settle: both notes must be rendered before we test motion (else Down clamps at the only row)
    check('5-pre-two-work-rows', await waitWorkRows(d, 2), `work rows = ${await rowCount(d,'#work-body')} (need 2)`)
    // re-home selection to the top so ArrowDown has somewhere to go
    await d.press('ArrowUp', 200); await d.press('ArrowUp', 200)
    // focus starts on WORKBENCH; selection should be index 0
    let before = await probe(d)
    // --- UP/DOWN within a column: ArrowDown moves the selected ROW INDEX 0 → 1 (label-independent) ---
    await d.press('ArrowDown', 250)
    let afterDown = await probe(d)
    check('5a-ARROW-down-moves-selection-within-column',
      before.focusedPane === 'WORKBENCH' && afterDown.focusedPane === 'WORKBENCH'
        && before.selIdx === 0 && afterDown.selIdx === 1,
      `before.idx=${before.selIdx} after.idx=${afterDown.selIdx} (focus ${before.focusedPane}→${afterDown.focusedPane})`)
    await d.press('ArrowUp', 250)
    let afterUp = await probe(d)
    check('5b-ARROW-up-moves-selection-within-column',
      afterUp.selIdx === 0 && afterUp.focusedPane === 'WORKBENCH',
      `up.idx=${afterUp.selIdx} expected=0`)
    // --- LEFT/RIGHT cross columns: focused pane must change ---
    const fp0 = (await probe(d)).focusedPane          // WORKBENCH
    await d.press('ArrowRight', 250)
    const fpR = (await probe(d)).focusedPane           // should be QUEUE
    check('5c-ARROW-right-crosses-column',
      fp0 === 'WORKBENCH' && fpR === 'QUEUE',
      `right: ${fp0} → ${fpR} (expected WORKBENCH → QUEUE)`)
    await d.press('ArrowLeft', 250)
    const fpL = (await probe(d)).focusedPane            // should be WORKBENCH again
    await d.press('ArrowLeft', 250)
    const fpLL = (await probe(d)).focusedPane           // should be DOCUMENT
    check('5d-ARROW-left-crosses-column',
      fpL === 'WORKBENCH' && fpLL === 'DOCUMENT',
      `left: ${fpR} → ${fpL} → ${fpLL} (expected QUEUE → WORKBENCH → DOCUMENT)`)
    await d.close()
  }

  // ============ Assertion 6 — CONVERGE SINGLE-WS: clear → add 2 → mark both → merge → proposal in QUEUE; repeat clean ============
  {
    resetCorpus()
    const d = await drive(URL)
    await makeWorkspace(d, 'conv1')
    await note(d, 'conv first thought')
    await note(d, 'conv second thought')
    await markTwoAndMerge(d)         // mark both + adjudicate → proposal in QUEUE
    let p = await probe(d)
    const firstProposal = /MOCK crux —/.test(p.queue || '')
    check('6a-CONVERGE-single-ws-proposal-in-queue', firstProposal,
      `queue=${JSON.stringify(p.queue)}`)
    const queueCount1 = (p.queue || '').match(/MOCK crux —/g)?.length || 0
    // repeat once: the app keeps marks after a merge, so clear them, then mark the same pair fresh and merge again.
    // A clean repeat = exactly +1 proposal (the second pair is its own merge, no contamination from the first).
    await focusWorkbench(d)
    await d.press('M', 300)          // clear marks (M = clear-marks)
    await markTwoAndMerge(d)
    p = await probe(d)
    const queueCount2 = (p.queue || '').match(/MOCK crux —/g)?.length || 0
    check('6b-CONVERGE-single-ws-repeat-clean', queueCount2 === queueCount1 + 1,
      `proposals after 1st=${queueCount1}, after 2nd=${queueCount2} (expected +1, no contamination)`)
    await d.close()
  }

  // ============ Assertion 7 — CONVERGE MULTI-WS: marks must not span workspaces / misroute ============
  {
    resetCorpus()                       // clean graph → assertion 7 builds exactly wsONE + wsTWO; no cross-assertion debris
    const d = await drive(URL)
    // workspace ONE: 2 fresh nodes, mark both, merge → proposal in ws ONE
    await makeWorkspace(d, 'wsONE')
    await note(d, 'ONE alpha')
    await note(d, 'ONE beta')
    await markTwoAndMerge(d)
    let p1 = await probe(d)
    const oneOk = /MOCK crux — ONE/.test(p1.queue || '')
    // workspace TWO: create fresh, 2 fresh nodes, mark both, merge → proposal MUST appear in ws TWO's queue
    await makeWorkspace(d, 'wsTWO')
    await note(d, 'TWO gamma')
    await note(d, 'TWO delta')
    await markTwoAndMerge(d)
    let p2 = await probe(d)
    // The proposal must be VISIBLE in ws TWO's queue, derived from ws TWO's content (TWO gamma), NOT ws ONE.
    const twoVisible = /MOCK crux — TWO/.test(p2.queue || '')
    const noContamination = !/ONE alpha|ONE beta/.test(p2.queue || '')   // ws ONE content must not leak into ws TWO merge
    const notFalseSuccessOverEmpty = (p2.queue || '').trim().length > 0 && !/empty queue/.test(p2.queue || '')
    check('7a-CONVERGE-multi-ws-proposal-in-ws-two',
      twoVisible && notFalseSuccessOverEmpty,
      `ws2 queue=${JSON.stringify(p2.queue)} (focus=${p2.focusedPane})`)
    check('7b-CONVERGE-multi-ws-no-cross-ws-contamination',
      noContamination,
      `ws2 queue leaked ws1 content: queue=${JSON.stringify(p2.queue)}`)
    // and ws ONE's queue must still hold ONLY its own proposal (no misroute of the ws TWO merge into ws ONE)
    const wsList = (await probe(d)).wsList || ''
    const idx1 = wsList.split(/\s+/).find(tok => /wsONE/.test(tok))?.split(':')[0] || '1'
    await d.press('g', 150); await d.press(String(idx1), 600)
    const p1b = await probe(d)
    const oneStillOwn = /MOCK crux — ONE/.test(p1b.queue || '') && !/MOCK crux — TWO/.test(p1b.queue || '')
    check('7c-CONVERGE-multi-ws-no-misroute-to-ws-one',
      oneOk && oneStillOwn,
      `ws1 queue=${JSON.stringify(p1b.queue)} (must contain ONE crux, must NOT contain TWO crux)`)
    await d.close()
  }

} catch (e) {
  console.log('HARNESS ERROR — ' + (e?.stack || e?.message || e))
  failures++
} finally {
  stopServer()
  try { rmSync(corpus, { recursive: true, force: true }) } catch {}
}

console.log(`\n# ${failures === 0 ? 'ALL PASS' : failures + ' FAILURE(S)'}`)
process.exit(failures === 0 ? 0 : 1)
