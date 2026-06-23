import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const d = await drive('http://localhost:8812/')
// rebuild to step 2 (fresh page each run)
await d.press('n', 400)
await d.type('monorepo or polyrepo?', 300)
await d.press('Enter', 600)
console.log('=== at step2 ===\n' + await d.text())

// STEP 3: Space (AUGMENT) then f (fork)
console.log('\n=== press Space (AUGMENT) ===')
await d.press(' ', 500)
console.log(await d.text())
await d.shot(S + '/mk-B-verify-3a-augment.png')

console.log('\n=== press f (fork) — waiting for model... ===')
await d.press('f', 1000)
// poll up to ~60s for proposals to land
let landed = false
for (let i = 0; i < 30; i++) {
  await d.wait(2000)
  const t = await d.text()
  if (/ON BENCH/.test(t)) {
    const m = t.match(/(\d+) ON BENCH/)
    if (m && Number(m[1]) > 0) { landed = true; console.log(`bench populated after ~${(i+1)*2}s`); break }
  }
}
console.log('landed:', landed)
console.log(await d.text())
await d.shot(S + '/mk-B-verify-3-fork.png')
console.log('\nCONSOLE ERRORS:', JSON.stringify(d.errs))
await d.close()
