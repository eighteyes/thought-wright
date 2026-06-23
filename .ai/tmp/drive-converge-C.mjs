// drive-converge-C.mjs — cold-drive the CLEAR->ADD2->MARK2->MERGE converge loop on stab-C, twice.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const URL = 'http://localhost:8813/'
const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'

// helpers to read app state directly (observation only — no app function calls to DRIVE)
const peek = (d) => d.pg.evaluate(() => ({
  marks: window.__S ? window.__S.marks.slice() : '(no __S)',
}))

async function main() {
  const d = await drive(URL)
  const log = (...a) => console.log(...a)

  // expose S for observation if not present
  await d.pg.evaluate(() => { /* noop, we read DOM instead */ })

  // ---- discover HUD (the only advertised key surface) ----
  await d.press('?', 400)
  const hud = await d.visible('#hud')
  log('=== HUD (verbatim) ===')
  log(hud)
  log('HUD mentions M clear-all? ', /(\bM\b.*clear|clear.*marks|\bM\b\s*clear)/i.test(hud || ''))
  await d.press('?', 300) // close

  // ---- create workspace ----
  await d.press('g', 200); await d.press('w', 400)
  await d.type('converge-test', 150); await d.press('Enter', 600)
  log('\n[ws created]')

  // count marks via /marks route (observation, allowed)
  const marksNow = async () => {
    return d.pg.evaluate(async () => (await (await fetch('/marks')).json()).marks)
  }
  // bench rows + which are marked (read DOM badges)
  const benchState = async () => d.pg.evaluate(() => {
    const rows = [...document.querySelectorAll('#bench-body .bench-row')]
    return rows.map(r => ({
      id: (r.querySelector('.badge')?.innerText||'').trim(),
      marked: (r.querySelector('.mk')?.innerText||'').trim() === '◆',
      status: r.className.includes('proposal') ? 'proposal' : (r.className.includes('committed') ? 'committed' : '?'),
      sel: r.className.includes('sel'),
      lbl: (r.querySelector('.lbl')?.innerText||'').slice(0,50),
    }))
  })

  async function runLoop(tag, a, b) {
    log(`\n========== RUN ${tag} ==========`)
    // CLEAR (human-invoked, M) — should empty the mark set
    await d.press('M', 400)
    log(`[${tag}] after M (clear): /marks =`, JSON.stringify(await marksNow()))

    // ADD 2x — two seed notes
    await d.press('n', 300); await d.type(a, 120); await d.press('Enter', 700)
    await d.press('n', 300); await d.type(b, 120); await d.press('Enter', 700)
    let bs = await benchState()
    log(`[${tag}] bench after add2 (${bs.length} rows):`, bs.map(r=>r.lbl))

    // MARK both — select each new node and toggle m. New notes are committed (●), sorted by created.
    // Navigate to top then mark the two committed rows by index.
    // Move selection to first committed, mark, move down, mark.
    // Find committed rows.
    bs = await benchState()
    const committedIdx = bs.map((r,i)=>r.status==='committed'?i:-1).filter(i=>i>=0)
    log(`[${tag}] committed row indices:`, committedIdx)
    // selection starts where augment/render left it; drive Up to top first
    for (let i=0;i<bs.length;i++) await d.press('ArrowUp', 80)
    // now at index 0; walk down marking the two newest committed (the ADD2 pair = last two committed by created)
    const pair = committedIdx.slice(-2)
    for (let i=0;i<bs.length;i++){
      if (pair.includes(i)) { await d.press('m', 350) }
      if (i < bs.length-1) await d.press('ArrowDown', 100)
    }
    const marksAfterMark = await marksNow()
    log(`[${tag}] /marks after mark-both:`, JSON.stringify(marksAfterMark), ' count=', marksAfterMark.length)
    bs = await benchState()
    log(`[${tag}] marked rows:`, bs.filter(r=>r.marked).map(r=>r.lbl))
    await d.shot(`${SHOT}/converge-${tag}-marked.png`)

    // MERGE — Space then a (adjudicate over marks). Capture marks at fire intent.
    await d.press(' ', 300)  // arm AUGMENT
    const marksAtFire = await marksNow()
    log(`[${tag}] /marks AT MERGE FIRE:`, JSON.stringify(marksAtFire), ' count=', marksAtFire.length)
    await d.press('a', 500)  // adjudicate — model runs ~20-40s
    log(`[${tag}] adjudicate fired; waiting for model...`)
    await d.wait(45000)
    bs = await benchState()
    const props = bs.filter(r=>r.status==='proposal')
    // find the adjudicate proposal — newest proposal, read its full body via /nodes
    const newest = await d.pg.evaluate(async () => {
      const ns = await (await fetch('/nodes')).json()
      const props = ns.filter(n=>n.status==='proposal').sort((x,y)=>(x.created||'').localeCompare(y.created||''))
      const p = props[props.length-1]
      return p ? { id:p.id, schema:p.schema, kind:p.kind, len:(p.label||'').length, body:(p.label||'').slice(0,400) } : null
    })
    log(`[${tag}] proposals on bench: ${props.length}`)
    log(`[${tag}] MERGE landed proposal:`, JSON.stringify(newest, null, 2))
    log(`[${tag}] body non-empty & not '(empty)':`, !!(newest && newest.len>10 && newest.body !== '(empty)'))
    await d.shot(`${SHOT}/converge-${tag}-merged.png`)
    return { marksAtFire, newest }
  }

  const r1 = await runLoop('1', 'Cache model responses to cut latency.', 'Never cache — freshness matters more than speed.')
  const r2 = await runLoop('2', 'Ship the CLI front-end first, it is simplest.', 'Ship the web front-end first, it demos better.')

  log('\n========== CONTAMINATION CHECK ==========')
  log('run1 marks-at-fire count:', r1.marksAtFire.length, '(expect 2)')
  log('run2 marks-at-fire count:', r2.marksAtFire.length, '(expect 2 — NOT 4)')
  log('run2 used exactly the run-2 pair:', r2.marksAtFire.length===2 && !r2.marksAtFire.some(id=>r1.marksAtFire.includes(id)))

  log('\nCONSOLE ERRORS:', JSON.stringify(d.errs))
  await d.close()
}
main().catch(e=>{ console.error('DRIVE FAIL', e); process.exit(1) })
