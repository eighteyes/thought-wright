import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
await d.press('a', 300); await d.type('Should we migrate the database to Postgres?', 200); await d.press('Enter', 800)
await d.press('Space', 500)
await d.press('f', 800)
console.log('fork issued, polling up to 90s...')
let last=''
for (let i=0;i<45;i++){
  await d.wait(2000)
  const t = await d.text()
  const statusLine = t.split('\n').slice(-1)[0]
  const benchCount = (t.match(/PROPOSAL/g)||[]).length
  if (t !== last) { console.log(`[${i*2}s] status="${statusLine}" proposals=${benchCount}`); last=t }
}
console.log('\n=== FINAL SCREEN ===\n' + await d.text())
await d.shot(S + 'mk-A-fork-final.png')
console.log('\nERRORS:', d.errs)
await d.close()
