import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const SH = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
async function counts(){ return await d.pg.evaluate(()=>{ const rows=[...document.querySelectorAll('.row')]; return { total:rows.length, proposals:rows.filter(r=>r.className.includes('proposal')).length, committed:rows.filter(r=>r.className.includes('committed')).length } }) }

console.log('BEFORE reload counts:', JSON.stringify(await counts()))
console.log('BEFORE reload bench:\n' + (await d.text()).split('\n').slice(6,12).join('\n'))
await d.shot(SH+'mk-B-persist-before.png')

// STEP 5 verify: reload the page
await d.pg.reload({ waitUntil:'load' })
await d.wait(1500)
console.log('\nAFTER reload counts:', JSON.stringify(await counts()))
console.log('AFTER reload bench:\n' + (await d.text()).split('\n').slice(6,16).join('\n'))
await d.shot(SH+'mk-B-persist-after.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
