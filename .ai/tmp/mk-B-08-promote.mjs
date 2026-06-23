import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
async function settle(maxMs = 70000) {
  const start = Date.now(); let prev=''; let stable=0
  while (Date.now() - start < maxMs) {
    const t = await d.text()
    if (t === prev) { stable++; if (stable >= 2 && !/pending|…|fork…|cast…|distill…/i.test(t)) return t }
    else stable = 0
    prev = t; await d.wait(2000)
  }
  return await d.text()
}
async function curRow(){ return await d.pg.evaluate(()=>{ const e=document.querySelector('.row.cur'); return e?e.innerText.replace(/\s+/g,' ').slice(0,90):null }) }
// how many committed (non-proposal) rows are there? proposals have class 'proposal'
async function counts(){ return await d.pg.evaluate(()=>{ const rows=[...document.querySelectorAll('.row')]; return { total:rows.length, proposals:rows.filter(r=>r.className.includes('proposal')).length, committed:rows.filter(r=>r.className.includes('committed')).length } }) }

// State already has fork+distill from prior run (same corpus). Navigate to a proposal and promote.
console.log('counts on load:', JSON.stringify(await counts()))
console.log('cur:', await curRow())
// move cursor down to first child angle
await d.press('ArrowDown')
console.log('cur after down:', await curRow())
const before = await counts()
console.log('counts before promote:', JSON.stringify(before))

// STEP 5: promote
await d.press('p')
await settle(8000)
console.log('toast/status:\n' + (await d.text()).split('\n').filter(l=>/promot|commit|struck|strike/i.test(l)).join(' | '))
console.log('counts after promote:', JSON.stringify(await counts()))
console.log('cur after promote:', await curRow())
await d.shot(SH+'mk-B-spine-promoted.png')

// TOGGLE TEST: can we un-promote? try u
await d.press('u')
await settle(6000)
console.log('\n=== after u (undo promote?) ===')
console.log('status:\n' + (await d.text()).split('\n').filter(l=>/undo|undid|promot|commit/i.test(l)).join(' | '))
console.log('counts after undo:', JSON.stringify(await counts()))

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
