import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const status = async () => (await d.text()).split('\n').slice(-1)[0]
const dump = async (l) => { console.log('\n## '+l+' ##  STATUS:', await status(), ' ACTIVE:', JSON.stringify(await d.active())) }
const waitModel = async () => { for(let i=0;i<45;i++){ await d.wait(2000); const s=await status(); if(!/…/.test(s)) return s } return 'TIMEOUT' }

// 2 seed, 3 fork, 4 operate, 5 promote
await d.press('a', 300); await d.type('Should we migrate the database to Postgres?', 200); await d.press('Enter', 800); await dump('2 seed')
await d.press('Space', 500); await d.press('f', 800); console.log('fork:', await waitModel())
await d.press('ArrowRight', 400); await d.press('Space', 500); await d.press('2', 800); console.log('steelman:', await waitModel()); await dump('4 operate')
await d.press('p', 700); await dump('5 promote')

// ---- TOGGLE TEST: mark / unmark
await d.press('ArrowLeft', 300)  // back toward tree
await d.press('m', 400); await dump('TOGGLE m (mark)')
await d.shot(S+'mk-A-mark.png')
await d.press('m', 400); await dump('TOGGLE m again (unmark?)')

// ---- STEP 6: create document with title
await d.press('D', 500); await dump('6a after D (title prompt)')
await d.type('Decision Memo', 250); await d.press('Enter', 600); await dump('6b doc created')
await d.shot(S+'mk-A-s6-doc.png')
console.log('SCREEN after doc:\n'+(await d.text()).split('\n').slice(0,6).join('\n')+'\n...')

// ---- STEP 7: insert a node reference into doc
await d.press('I', 500); await dump('7a after I')
await d.shot(S+'mk-A-s7-insert.png')
console.log('FULL after I:\n'+await d.text())

console.log('\nERRORS:', d.errs)
await d.close()
