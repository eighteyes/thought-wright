import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.wait(150); await d.press('1'); await d.wait(400)

const flashLine = async () => { const t=await d.text(); const i=t.split('\n').indexOf('ws'); return t.split('\n')[i+2]; }
const active = () => d.active()

console.log('T7: D from DOC focus opens name prompt?')
await d.press('Tab'); await d.wait(250)  // DOC
console.log('  focus:', (await d.pg.evaluate(()=>document.querySelector("#focus-pill")?.innerText)))
await d.press('D'); await d.wait(400)
console.log('  ACTIVE after D:', JSON.stringify(await active()))
console.log('  flash:', await flashLine())
await d.shot(SHOTS + 'mk-C-newdoc-prompt.png')
// type a name and confirm
await d.type('second memo'); await d.wait(150)
await d.press('Enter'); await d.wait(500)
console.log('  after naming new doc — flash:', await flashLine())
console.log('  doc title now:', (await d.text()).match(/# [A-Z][^\n]*/)?.[0])
console.log('  guideposts (should reset for new blank doc):', (await d.text()).match(/guideposts:.*|metaboliz.*/)?.[0])

console.log('\nT8: ? HUD toggle symmetry (open then close)')
await d.press('Tab'); await d.wait(150) // back to bench
await d.press('?'); await d.wait(250)
const hudOn = (await d.text()).includes('OFFERS')
console.log('  ? once — HUD/OFFERS visible:', hudOn)
await d.press('?'); await d.wait(250)
const hudOff = (await d.text()).includes('OFFERS')
console.log('  ? again — HUD/OFFERS visible:', hudOff, '(toggle symmetry:', hudOn && !hudOff ? 'PASS':'FAIL/diff', ')')

console.log('\nT9: i (project) without a doc-target — already have doc, but test i while a proposal selected goes to active doc')
// test send [>N] flow quickly? skip — just confirm insert feedback once more
console.log('  (covered earlier)')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
