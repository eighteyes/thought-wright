import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const show = async (label) => { console.log('\n===== ' + label + ' =====\n' + await d.text()) }
const settle = async (label, ms = 30000) => {
  const start = Date.now()
  let prev = ''
  while (Date.now() - start < ms) {
    const t = await d.text()
    if (/pending|…|thinking|working|augment/i.test(t) && t !== prev) { prev = t; await d.wait(1000); continue }
    await d.wait(1500)
    const t2 = await d.text()
    if (t2 === prev) break
    prev = t2
  }
  await show(label + ' (settled ' + Math.round((Date.now()-start)/1000) + 's)')
}

// seed
await d.press('a', 300); await d.type('Should we migrate the database to Postgres?', 200); await d.press('Enter', 800)
await show('SEED')

// enter augment, fork
await d.press('Space', 500); await show('AUGMENT palette')
await d.press('f', 800); await show('after f (fork) immediate')
await d.shot(S + 'mk-A-step3-fork-pending.png')
// poll for fork to resolve (model call)
let prev=''
for (let i=0;i<40;i++){ const t=await d.text(); if(t!==prev){prev=t} await d.wait(1500); const t2=await d.text(); if(t2===t && !/pending|spinner/i.test(t2)){break} }
await show('FORK RESOLVED')
await d.shot(S + 'mk-A-step3-fork-done.png')
console.log('ACTIVE:', JSON.stringify(await d.active()))
console.log('\nERRORS:', d.errs)
await d.close()
