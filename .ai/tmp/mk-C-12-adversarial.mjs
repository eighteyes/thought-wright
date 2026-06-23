import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')
await d.press('g'); await d.wait(150); await d.press('1'); await d.wait(400)

const foot = async () => (await d.text()).split('\n').slice(0,2).join(' ') + ' || flash: ' + ((await d.text()).match(/(noted|inserted|distill →|fork…|marker stripped|select a|empty|discard|promot|nothing|no offers|workspace \d)[^\n]*/i)?.[0]||'(none)')
const pills = () => d.pg.evaluate(()=>({focus:document.querySelector('#focus-pill')?.innerText, mode:document.body.innerText.split('\n')[1], n:document.querySelectorAll('.bench-row').length, sel:(document.querySelector('.bench-row.sel')||{}).className}))

console.log('T1: AUGMENT then Esc (symmetry — arm Space, cancel with Esc, should NOT run model)')
await d.press('Space'); await d.wait(250)
console.log('  after Space:', JSON.stringify(await pills()))
await d.press('Escape'); await d.wait(300)
console.log('  after Esc:', JSON.stringify(await pills()), '| flash:', (await d.text()).split('\n')[ (await d.text()).split('\n').indexOf('ws')+2 ])

console.log('\nT2: WRONG — bare verb without Space (press f, a, d alone on bench)')
for (const k of ['f','a','d','y','c']) {
  await d.press(k); await d.wait(250)
  console.log(`  bare '${k}':`, await foot())
}

console.log('\nT3: WRONG — unbound key (press q, z, 0)')
for (const k of ['q','z','0']) {
  await d.press(k); await d.wait(200)
  console.log(`  '${k}':`, (await d.text()).split('\n')[ (await d.text()).split('\n').indexOf('ws')+2 ])
}

console.log('\nT4: un-promote? select committed node, press p again / x to discard')
// select a committed node
await d.press('ArrowUp'); await d.press('ArrowUp'); await d.wait(200)
let s = await pills(); console.log('  selected:', s.sel)
await d.press('p'); await d.wait(300)
console.log('  after p on committed:', (await d.text()).split('\n')[ (await d.text()).split('\n').indexOf('ws')+2 ])
console.log('  pills:', JSON.stringify(await pills()))

console.log('\nT5: discard (x) toggle — does it remove a proposal? Esc to undo?')
// select a proposal (fork-ca, a ◦). Arrow down to one.
await d.press('ArrowDown'); await d.press('ArrowDown'); await d.press('ArrowDown'); await d.wait(200)
s = await pills(); console.log('  selected for discard:', s.sel)
const nBefore = (await pills()).n
await d.press('x'); await d.wait(400)
console.log('  after x:', (await d.text()).split('\n')[ (await d.text()).split('\n').indexOf('ws')+2 ], '| n', nBefore, '->', (await pills()).n)
await d.press('Escape'); await d.wait(200)
console.log('  after Esc (undo discard?):', (await pills()).n)

console.log('\nT6: D from BENCH focus vs DOC focus (new-doc discoverability)')
console.log('  focus now:', (await pills()).focus)
await d.press('D'); await d.wait(300)
console.log('  D on BENCH:', (await d.text()).split('\n')[ (await d.text()).split('\n').indexOf('ws')+2 ])
await d.press('Tab'); await d.wait(250)
console.log('  focus:', (await pills()).focus)
await d.press('D'); await d.wait(400)
console.log('  D on DOC:', (await d.text()).split('\n')[ (await d.text()).split('\n').indexOf('ws')+2 ])
console.log('  doc title:', (await d.text()).match(/# [A-Z][^\n]*/)?.[0])
await d.shot(SHOTS + 'mk-C-D-on-doc.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
