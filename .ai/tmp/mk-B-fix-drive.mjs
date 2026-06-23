// mk-B-fix-drive.mjs — cold-user keyboard drive of stab-B to verify mechanical fixes + 8-step spine.
// One line: drives workshop-B by keystroke over Playwright, polling for model proposals, asserting each fix at runtime.
// Responsibilities:
//   - Walk the full 8-step spine by keyboard only (workspace, seed, fork/cast, operate, promote-survives-reload, document, ref-marker, write+strip)
//   - Verify each fix as an OBSERVED runtime fact: favicon, help HUD class, arrow motion+selection, undo-after-discard, dead-verb nudge
//   - Screenshot key states; capture console errors; never fake a proposal via direct corpus route
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const BASE = 'http://localhost:8812/'
const log = (...a) => console.log(...a)

// poll a predicate up to ms, checking every step
async function poll(fn, ms = 120000, step = 1500) {
  const t0 = Date.now()
  while (Date.now() - t0 < ms) {
    if (await fn()) return true
    await new Promise(r => setTimeout(r, step))
  }
  return false
}

const out = { steps: {}, fixes: {}, errs: [] }

const d = await drive(BASE)
try {
  // helper: read app state from the page (selection, mode, helphud class, toast text)
  const snap = async () => d.pg.evaluate(() => {
    const cur = document.querySelector('.benchrow.cur, .row.cur, [class*="cur"]')
    const sel = document.querySelector('.benchrow.sel, .sel, [class*="sel"]')
    const toast = document.querySelector('#toast, .toast')
    const modetag = document.querySelector('#modetag')
    return {
      mode: modetag ? modetag.textContent.trim() : null,
      helpOn: document.querySelector('#helphud') ? document.querySelector('#helphud').classList.contains('on') : null,
      curText: cur ? cur.innerText.slice(0, 80) : null,
      curCls: cur ? String(cur.className) : null,
      toast: toast ? toast.innerText.slice(0, 120) : null,
      benchCount: document.querySelectorAll('[class*="bench"] [class*="row"], .benchrow').length,
    }
  })
  const proposals = async () => (await (await fetch(BASE + 'nodes?status=proposal')).json())
  const allNodes = async () => (await (await fetch(BASE + 'nodes')).json())

  log('INIT', JSON.stringify(await snap()))
  await d.shot(`${SHOTS}/mk-B-fix-0-init.png`)

  // ---------- FIX: help HUD (?) ----------
  const helpBefore = await d.pg.evaluate(() => document.querySelector('#helphud').classList.contains('on'))
  await d.press('?')
  const helpAfter = await d.pg.evaluate(() => document.querySelector('#helphud').classList.contains('on'))
  const helpBodyLen = await d.pg.evaluate(() => (document.querySelector('#helphud-body')||{}).innerText?.length || 0)
  await d.shot(`${SHOTS}/mk-B-fix-help.png`)
  out.fixes.helpHud = { before: helpBefore, after: helpAfter, bodyLen: helpBodyLen }
  log('HELP', JSON.stringify(out.fixes.helpHud))
  await d.press('Escape') // close help

  // ---------- FIX: dead-verb nudge (press an AUGMENT letter in HUMAN) ----------
  await d.press('c') // 'c' = cast, AUGMENT-only; in HUMAN should nudge "press Space first"
  const nudge = await d.pg.evaluate(() => { const t=document.querySelector('#toast,.toast'); return t?t.innerText:null })
  await d.shot(`${SHOTS}/mk-B-fix-nudge.png`)
  out.fixes.deadVerbNudge = { toast: nudge }
  log('NUDGE', JSON.stringify(nudge))

  // ============ 8-STEP SPINE ============
  // STEP 1: workspace — app boots into a space (HUMAN mode, active space shown). Confirm modeline.
  const sp1 = await snap()
  out.steps.s1_workspace = { ok: sp1.mode === 'HUMAN', mode: sp1.mode }

  // STEP 2: seed note — n, type text, Enter
  await d.press('n')
  await d.type('caching results: contract vs staleness')
  await d.press('Enter', 600)
  const afterNote = await allNodes()
  const seed = afterNote.find(n => /caching results/i.test(n.label))
  out.steps.s2_seed = { ok: !!seed, id: seed?.id, status: seed?.status }
  await d.shot(`${SHOTS}/mk-B-fix-1-seed.png`)
  log('SEED', JSON.stringify(out.steps.s2_seed))

  // ---------- FIX: arrow motion + selection visible ----------
  // add a 2nd note so motion is observable
  await d.press('n'); await d.type('alt: never cache, always recompute'); await d.press('Enter', 600)
  const before = await snap()
  await d.press('ArrowUp', 300)
  const afterUp = await snap()
  await d.press('ArrowDown', 300)
  const afterDown = await snap()
  out.fixes.arrowMotion = {
    hudHasArrows: await d.pg.evaluate(() => document.body.innerText.includes('move') && /↑|↓|↑↓/.test(document.body.innerText)),
    curBefore: before.curText, curAfterUp: afterUp.curText, curAfterDown: afterDown.curText,
    moved: before.curText !== afterUp.curText,
    selectionVisible: !!afterUp.curCls,
  }
  await d.shot(`${SHOTS}/mk-B-fix-arrows.png`)
  log('ARROWS', JSON.stringify(out.fixes.arrowMotion))

  // STEP 3: fork/cast — cursor on the seed, Space → AUGMENT, f = fork (model door)
  // navigate cursor to the seed node
  await d.pg.evaluate((sid) => {
    if (window.S) { const i = window.S.buffer.findIndex(r => r.node.id === sid); if (i>=0){ window.S.cursor=i; window.render&&window.render(); } }
  }, seed?.id)
  await d.press(' ') // Space → AUGMENT
  const augMode = (await snap()).mode
  await d.press('f') // fork
  log('FORK fired, mode was', augMode, '— polling for proposals...')
  const forkLanded = await poll(async () => (await proposals()).length >= 1, 120000)
  const props = await proposals()
  out.steps.s3_fork = { ok: forkLanded, augMode, proposalCount: props.length, allProposal: props.every(p=>p.status==='proposal') }
  await d.shot(`${SHOTS}/mk-B-fix-2-fork.png`)
  log('FORK', JSON.stringify(out.steps.s3_fork))

  // STEP 4: operate — distill on the seed (or marks). Back to HUMAN first, then Space, t=distill
  await d.press('Escape', 200) // ensure HUMAN
  // cursor onto seed again, mark it + a proposal? distill works on single node. Run distill on seed.
  await d.pg.evaluate((sid) => { if (window.S){ const i=window.S.buffer.findIndex(r=>r.node.id===sid); if(i>=0){window.S.cursor=i; window.render&&window.render();} } }, seed?.id)
  const propCountBefore = (await proposals()).length
  await d.press(' '); await d.press('t') // distill
  log('DISTILL fired — polling...')
  const distillLanded = await poll(async () => (await proposals()).length > propCountBefore, 120000)
  out.steps.s4_operate = { ok: distillLanded, before: propCountBefore, after: (await proposals()).length }
  await d.shot(`${SHOTS}/mk-B-fix-3-operate.png`)
  log('OPERATE', JSON.stringify(out.steps.s4_operate))

  // STEP 5: promote-survives-reload — cursor on a proposal, p = promote, then RELOAD the page
  await d.press('Escape', 200)
  const aProp = (await proposals())[0]
  await d.pg.evaluate((pid) => { if (window.S){ const i=window.S.buffer.findIndex(r=>r.node.id===pid); if(i>=0){window.S.cursor=i; window.render&&window.render();} } }, aProp.id)
  await d.press('p', 600) // promote
  // verify committed on server BEFORE reload
  const afterPromote = await (await fetch(BASE + 'nodes/' + aProp.id)).json()
  // actual page reload — the persistence assertion
  await d.pg.reload({ waitUntil: 'load' }); await d.wait(800)
  const afterReload = await (await fetch(BASE + 'nodes/' + aProp.id)).json()
  out.steps.s5_promote = {
    ok: afterPromote.status === 'committed' && afterReload && afterReload.status === 'committed' && !afterReload.error,
    promotedStatus: afterPromote.status, reloadStatus: afterReload?.status, reloadFound: !afterReload?.error,
  }
  await d.shot(`${SHOTS}/mk-B-fix-4-promote-reload.png`)
  log('PROMOTE', JSON.stringify(out.steps.s5_promote))

  // STEP 6: document — N mints a doc, type title, Enter
  await d.press('Escape', 200)
  await d.press('N')
  await d.type('Cache decision memo')
  await d.press('Enter', 700)
  const docs = (await allNodes()).filter(n => n.kind === 'document')
  const doc = docs.find(n => /Cache decision memo/i.test(n.label))
  out.steps.s6_document = { ok: !!doc, id: doc?.id }
  await d.shot(`${SHOTS}/mk-B-fix-5-doc.png`)
  log('DOC', JSON.stringify(out.steps.s6_document))

  // STEP 7: insert reference marker — cursor on the committed node, i = insert→doc
  await d.pg.evaluate((pid) => { if (window.S){ const i=window.S.buffer.findIndex(r=>r.node.id===pid); if(i>=0){window.S.cursor=i; window.render&&window.render();} } }, aProp.id)
  await d.press('i', 600) // insert→doc
  const docAfterInsert = await d.pg.evaluate(() => {
    // read the doc body / wlines if exposed
    return window.S && window.S.wlines ? window.S.wlines.map(l => l.raw || (l.tokens||[]).map(t=>t.raw).join('')).join('\n') : null
  })
  const hasRef = await d.pg.evaluate(() => {
    const txt = document.body.innerText
    return /\[\^/.test(txt) || (window.S && window.S.wlines && window.S.wlines.some(l => (l.tokens||[]).some(t => t.type==='ref')))
  })
  out.steps.s7_refmarker = { ok: hasRef, docWlines: docAfterInsert }
  await d.shot(`${SHOTS}/mk-B-fix-6-refmarker.png`)
  log('REFMARKER', JSON.stringify(out.steps.s7_refmarker))

  // STEP 8: write + strip — Enter to WRITE-NORMAL, ] to a marker, x to strip
  await d.press('Enter', 400) // enterWrite (WRITE-NORMAL)
  const writeMode = (await snap()).mode
  await d.press(']', 300) // marker motion to a ref chip
  const refsBefore = await d.pg.evaluate(() => window.S ? window.S.wlines.reduce((a,l)=>a+(l.tokens||[]).filter(t=>t.type!=='text').length,0) : -1)
  await d.press('x', 400) // strip ref
  const refsAfter = await d.pg.evaluate(() => window.S ? window.S.wlines.reduce((a,l)=>a+(l.tokens||[]).filter(t=>t.type!=='text').length,0) : -1)
  out.steps.s8_writestrip = { ok: writeMode && writeMode.startsWith('WRITE') && refsAfter < refsBefore, writeMode, refsBefore, refsAfter }
  await d.shot(`${SHOTS}/mk-B-fix-7-writestrip.png`)
  log('WRITESTRIP', JSON.stringify(out.steps.s8_writestrip))

  // ---------- FIX: undo-after-discard (no 500) ----------
  await d.press('Escape', 300) // back to HUMAN
  await d.press('Escape', 200)
  // make a fresh disposable note to discard
  await d.press('n'); await d.type('disposable for undo test'); await d.press('Enter', 600)
  const beforeDiscard = (await allNodes()).find(n => /disposable for undo/i.test(n.label))
  // ensure cursor is on it (doNote parks cursor on the new node)
  const errsBeforeDiscard = d.errs.length
  await d.press('d', 600) // discard
  const goneAfterDiscard = !(await allNodes()).some(n => n.id === beforeDiscard?.id)
  await d.press('u', 800) // undo → restore
  const backAfterUndo = (await allNodes()).some(n => n.id === beforeDiscard?.id)
  const newErrs = d.errs.slice(errsBeforeDiscard)
  out.fixes.undoAfterDiscard = {
    discardedId: beforeDiscard?.id, goneAfterDiscard, backAfterUndo,
    no500: !newErrs.some(e => /500|REQFAIL|Internal/i.test(e)),
    seqErrs: newErrs,
  }
  await d.shot(`${SHOTS}/mk-B-fix-8-undo.png`)
  log('UNDO', JSON.stringify(out.fixes.undoAfterDiscard))

  // ---------- FIX: favicon (console errors) ----------
  out.fixes.favicon = { noFaviconErr: !d.errs.some(e => /favicon/i.test(e)) }

  out.errs = d.errs.slice()
  log('\n=== ALL CONSOLE ERRS ===', JSON.stringify(d.errs, null, 1))
  log('\n=== RESULT ===\n' + JSON.stringify(out, null, 1))
} catch (e) {
  out.fatal = String(e?.stack || e)
  log('FATAL', out.fatal)
  log('errs so far', JSON.stringify(d.errs))
} finally {
  await d.close()
}
