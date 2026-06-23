import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const log = (l) => console.log('\n========== ' + l + ' ==========')
const mode = (t) => t.split('\n')[0].trim()
const docLine = (t) => (t.match(/doc .*/)||[''])[0]
const d = await drive('http://localhost:8812/')
// page loads against persisted corpus; committed node from prior run survives.
let t = await d.text()
console.log('cold (persisted corpus) head:')
console.log(t.split('\n').slice(0,12).join('\n'))
console.log('doc line:', docLine(t))

// STEP 6 new document — N, type title, Enter
log('STEP6 new document (N,title,Enter)')
await d.press('N', 400)
console.log('active after N:', JSON.stringify(await d.active()))
await d.type('repo-topology-memo', 300)
await d.press('Enter', 500)
t = await d.text()
console.log('mode:', mode(t), '| doc line:', docLine(t))
await d.shot(S + '/mk-B-verify-6-newdoc.png')

// STEP 7 insert [^id] — navigate to committed node, i
log('STEP7 insert->doc (navigate to committed node, i)')
// move cursor onto the committed child (depth1). Arrow down from root.
await d.press('ArrowDown', 250)  // onto first committed child
t = await d.text()
console.log('cursor focus check (which row is active) — DOC body before insert:')
console.log((t.match(/DOCUMENT BUFFER[\s\S]{0,200}/)||[''])[0])
await d.press('i', 600)
t = await d.text()
const docBuf = (t.match(/DOCUMENT BUFFER[\s\S]{0,300}/)||[''])[0]
console.log('after i — doc buffer region:')
console.log(docBuf)
console.log('has [^ marker:', /\[\^/.test(t) || /\^/.test(docBuf))
await d.shot(S + '/mk-B-verify-7-insert.png')

// STEP 8 write + strip — Enter WRITE-NORMAL, ] jump, i insert prose Esc, ] x strip
log('STEP8 write + strip (Enter -> WRITE)')
await d.press('Enter', 500)
t = await d.text()
console.log('mode after Enter:', mode(t), '| active:', JSON.stringify(await d.active()))
console.log('WRITE view head:')
console.log(t.split('\n').slice(0,14).join('\n'))
await d.shot(S + '/mk-B-verify-8a-write.png')
console.log('\nCONSOLE ERRORS:', JSON.stringify(d.errs))
await d.close()
