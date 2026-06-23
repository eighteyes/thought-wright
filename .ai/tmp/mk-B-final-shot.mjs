import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
await d.wait(800)
// confirm footer advertises clear gesture, and snapshot full bench state
const footer = await d.pg.evaluate(() => document.body.innerText)
const hasClear = /C\s*clear @/.test(footer) || /clear @/.test(footer)
console.log('CLEAR ADVERTISED IN FOOTER:', hasClear)
console.log('MATCH:', (footer.match(/C\s*clear @/)||footer.match(/clear @/)||[])[0])
const rows = await d.pg.evaluate(() => [...document.querySelectorAll('#bench .row')].map(r=>({
  rnum:r.querySelector('.rnum')?.textContent.trim(),
  body:(r.querySelector('.body')?.innerText||'').slice(0,70),
  proposal:r.classList.contains('proposal'),
  committed:r.classList.contains('committed'),
  badge:r.querySelector('.badge.prop')?.textContent.trim()||''
})))
console.log('BENCH ROWS:', JSON.stringify(rows,null,1))
console.log('ERRS:', JSON.stringify(d.errs))
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-B-converge-both-proposals.png')
await d.close()
