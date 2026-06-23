import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const status = async () => (await d.text()).split('\n').slice(-1)[0]
const dump = async (l) => { console.log('\n## '+l+' ##  STATUS:', await status(), ' ACTIVE:', JSON.stringify(await d.active())) }
await dump('cold (same corpus)')

// STEP 6: create a document -> D doc
await d.press('D', 500); await dump('6a after D')
await d.shot(S+'mk-A-s6-doc.png')
console.log('SCREEN after D:\n'+await d.text())

// STEP 7: pull a node into the document as a reference -> I insert
await d.press('I', 500); await dump('7a after I (insert)')
await d.shot(S+'mk-A-s7-insert.png')
console.log('SCREEN after I:\n'+await d.text())

console.log('\nERRORS:', d.errs)
await d.close()
