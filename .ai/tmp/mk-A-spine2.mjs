import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const status = async () => (await d.text()).split('\n').slice(-1)[0]
const dump = async (l) => { console.log('\n## '+l+' ##  STATUS:', await status(), ' ACTIVE:', JSON.stringify(await d.active())) }
const waitModel = async () => { for(let i=0;i<45;i++){ await d.wait(2000); const s=await status(); if(!/…/.test(s)) return s } return 'TIMEOUT' }

// STEP 2 seed (step 1 = ws 1/1 already fresh)
await d.press('a', 300); await d.type('Should we migrate the database to Postgres?', 200); await d.press('Enter', 800)
await dump('2 seed')

// STEP 3 fork (seed should be auto-focused)
await d.press('Space', 500); await d.press('f', 800)
console.log('fork:', await waitModel()); await dump('3 fork')
await d.shot(S+'mk-A-s3.png')

// STEP 4 operate: into bench, augment, steelman(2)
await d.press('ArrowRight', 400); await dump('4-nav into bench')
await d.shot(S+'mk-A-s4-selected.png')
await d.press('Space', 500); await d.press('2', 800)
console.log('steelman:', await waitModel()); await dump('4 steelman')
await d.shot(S+'mk-A-s4.png')

// STEP 5 promote the focused proposal, then reload
await dump('5pre')
await d.press('p', 700); await dump('5 promote')
await d.shot(S+'mk-A-s5-promote.png')
await d.pg.reload({waitUntil:'load'}); await d.wait(1500)
await dump('5 reload')
console.log('RELOAD TEXT:\n'+await d.text())
await d.shot(S+'mk-A-s5-reload.png')

console.log('\nERRORS:', d.errs)
await d.close()
