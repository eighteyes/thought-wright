import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const show = async (label) => { console.log('\n===== ' + label + ' =====\n' + await d.text()) }
const waitFork = async () => { for(let i=0;i<45;i++){ await d.wait(2000); const t=await d.text(); if(/fan out on BENCH/.test(t)) return i*2 } return -1 }

// seed + fork
await d.press('a', 300); await d.type('Should we migrate the database to Postgres?', 200); await d.press('Enter', 800)
await d.press('Space', 500); await d.press('f', 800)
const took = await waitFork(); console.log('fork took ~'+took+'s')
await show('AFTER FORK')

// STEP 4: navigate INTO bench (hint says "→ into bench"), select an angle
await d.press('ArrowRight', 400); await show('after ArrowRight (into bench?)')
console.log('ACTIVE:', JSON.stringify(await d.active()))
await d.shot(S + 'mk-A-step4-nav-bench.png')

// try ArrowDown to move between proposals
await d.press('ArrowDown', 400); await show('after ArrowDown in bench')

// STEP 4: operate on this angle — enter augment and run drill-down (palette item) or steelman
await d.press('Space', 500); await show('augment on angle')
await d.shot(S + 'mk-A-step4-augment-angle.png')
// pick palette item 2 (steelman) — numbered suggest
await d.press('2', 800); await show('after pressing 2 (palette)')
for(let i=0;i<30;i++){ await d.wait(2000); const t=await d.text(); if(!/real model|…/.test(t.split('\n').slice(-1)[0])) break }
await show('STEP4 operate resolved')
await d.shot(S + 'mk-A-step4-done.png')

console.log('\nERRORS:', d.errs)
await d.close()
