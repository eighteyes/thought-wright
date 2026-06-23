import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
const t = () => d.text()

await d.press('g'); await d.press('w', 400)
await d.type('xform', 150); await d.press('Enter', 500)
await d.press('n', 300); await d.type('Cities should ban cars from downtown cores', 150); await d.press('Enter', 500)
await d.press('n', 300); await d.type('Remote work makes downtown cores obsolete anyway', 150); await d.press('Enter', 500)

// ensure focus on BENCH (cold landing focus is BENCH; no Tab needed)
const f0 = (await t()).split('\n')
console.log('focus:', f0[3])

// select first node, cross into AUGMENT, run distill (d)
await d.press(' ', 400)  // Space -> AUGMENT
const aug = (await t()).split('\n')
console.log('mode after Space:', aug[1])
await d.shot(SHOT + 'mk-C-verify-07a-augment.png')

await d.press('d', 800)  // distill
console.log('--- right after pressing d (pending?) ---')
const pend = await t()
console.log(pend.split('\n').slice(0,10).join('\n'))
await d.shot(SHOT + 'mk-C-verify-07b-pending.png')

// POLL for async model result up to ~70s
let resolved = false
for (let i = 0; i < 35; i++) {
  await d.wait(2000)
  const tx = await t()
  if (/proposal|distill|PROPOSAL|status/i.test(tx) && !/running|pending|working|thinking|…/i.test(tx.split('\n').slice(0,12).join(' '))) {
    // heuristic: look for new content
  }
  if (i % 3 === 0) console.log(`poll ${i*2}s:`, tx.split('\n').filter(l=>/proposal|pending|running|working|distill|augment/i.test(l)).slice(0,3).join(' || '))
  if (/proposal/i.test(tx)) { resolved = true; console.log(`RESOLVED at ~${i*2}s`); break }
}
const finalTx = await t()
console.log('\n=== FINAL TEXT ===')
console.log(finalTx)
await d.shot(SHOT + 'mk-C-verify-07c-resolved.png')

console.log('\nCONSOLE ERRORS:', d.errs)
console.log('REQFAILs:', d.errs.filter(e=>/structure|REQFAIL/i.test(e)))
await d.close()
