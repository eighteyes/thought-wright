// mk-B-recheck-78.mjs — focused re-verification of spine steps 7 (insert ref marker) + 8 (write+strip).
// Uses server doc label as source of truth (the [^id] marker is persisted via saveDoc), not just window.S timing.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const BASE = 'http://localhost:8812/'
const all = async () => (await (await fetch(BASE + 'nodes')).json())
const node = async id => (await (await fetch(BASE + 'nodes/' + id)).json())
const d = await drive(BASE)
try {
  // seed a note so we have a node to reference
  await d.press('n'); await d.type('ref target alpha'); await d.press('Enter', 600)
  const seed = (await all()).find(n => /ref target alpha/i.test(n.label))
  // mint a doc
  await d.press('N'); await d.type('marker memo'); await d.press('Enter', 800)
  let doc = (await all()).find(n => n.kind === 'document' && /marker memo/i.test(n.label))
  console.log('DOC minted', doc?.id, 'label=', JSON.stringify(doc?.label))
  // put cursor on the seed node, then insert ref into doc
  await d.pg.evaluate(sid => { const i=window.S.buffer.findIndex(r=>r.node.id===sid); if(i>=0){window.S.cursor=i; window.render();} }, seed.id)
  // confirm window.S.doc + wlines are present BEFORE insert
  const pre = await d.pg.evaluate(() => ({ hasS: !!window.S, doc: window.S?.doc?.id, wlines: window.S?.wlines?.length, activeDoc: window.S?.activeDoc }))
  console.log('PRE-INSERT', JSON.stringify(pre))
  await d.press('i', 700) // insert→doc
  const postInsertToast = await d.pg.evaluate(() => { const t=document.querySelector('#toast,.toast'); return t?t.innerText:null })
  doc = await node(doc.id)
  const wlinesAfter = await d.pg.evaluate(() => window.S?.wlines?.map(l=>l.tokens.map(t=>t.raw).join('')) )
  console.log('INSERT toast=', JSON.stringify(postInsertToast))
  console.log('DOC label after insert=', JSON.stringify(doc.label))
  console.log('wlines after insert=', JSON.stringify(wlinesAfter))
  const refInLabel = /\[\^/.test(doc.label || '')
  await d.shot(`${SHOTS}/mk-B-recheck-7-insert.png`)

  // STEP 8: Enter → WRITE-NORMAL, ] to marker, x strip
  await d.press('Enter', 500)
  const wmode = await d.pg.evaluate(() => document.querySelector('#modetag')?.textContent.trim())
  const refsBefore = await d.pg.evaluate(() => window.S.wlines.reduce((a,l)=>a+l.tokens.filter(t=>t.type!=='text').length,0))
  await d.press(']', 300)
  await d.press('x', 600) // strip
  const stripToast = await d.pg.evaluate(() => { const t=document.querySelector('#toast,.toast'); return t?t.innerText:null })
  const refsAfter = await d.pg.evaluate(() => window.S.wlines.reduce((a,l)=>a+l.tokens.filter(t=>t.type!=='text').length,0))
  const docAfterStrip = await node(doc.id)
  await d.shot(`${SHOTS}/mk-B-recheck-8-strip.png`)
  console.log('WRITE mode=', wmode, 'refsBefore=', refsBefore, 'refsAfter=', refsAfter)
  console.log('strip toast=', JSON.stringify(stripToast))
  console.log('DOC label after strip=', JSON.stringify(docAfterStrip.label))
  console.log('RESULT', JSON.stringify({
    s7_refmarker_ok: refInLabel,
    s8_writestrip_ok: (wmode||'').startsWith('WRITE') && refsAfter < refsBefore,
  }))
  console.log('ERRS', JSON.stringify(d.errs))
} catch (e) { console.log('FATAL', String(e?.stack||e)) } finally { await d.close() }
