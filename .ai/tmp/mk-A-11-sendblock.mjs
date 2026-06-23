import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
async function settle(d, ms = 90000) {
  const t0 = Date.now(); let last = ''
  while (Date.now() - t0 < ms) {
    const pending = await d.pg.evaluate(() => document.querySelectorAll('.pending').length)
    const txt = await d.text()
    if (pending === 0 && txt === last) return txt
    last = txt; await d.pg.waitForTimeout(700)
  }
  return await d.text()
}
const flash = d => d.pg.evaluate(() => (document.getElementById('msg')||{}).textContent)
const marked = async d => { const m = (await d.text()).match(/@(\d+) marked/); return m ? +m[1] : -1 }
const region = async d => (await d.text()).split('\n').filter(l=>/^(HUMAN|AUGMENT|TREE|BENCH|DOC|PROSE|DOCUMENT)$/.test(l.trim())).join('/')
const promptQ = d => d.pg.evaluate(() => { const p=document.querySelector('#prompt'); return (p&&getComputedStyle(p).display!=='none')?(document.querySelector('#promptq')||{}).innerText:null })
const docBody = d => d.pg.evaluate(() => (document.querySelector('.doccol.active .dbody, .dbody')||{}).innerText?.slice(0,260))
const chipInfo = d => d.pg.evaluate(() => ({ all: document.querySelectorAll('.dbody .chip').length, ref: document.querySelectorAll('.dbody .chip.ref').length, back: document.querySelectorAll('.dbody .chip.back').length, atcaret: document.querySelectorAll('.dbody .chip.atcaret').length }))

const d = await drive('http://localhost:8811/')
// build a 2nd workspace FIRST so send-block has a target
await d.press('Control+n', 500); await d.type('Sink'); await d.press('Enter', 700); await settle(d, 5000)
await d.press('Control+1', 500)   // back to ws1
console.log('workspaces ready:', ((await d.text()).match(/ws \d+\/\d+[^\n]*/)||[''])[0])

// note -> augment(skip) -> fork -> adjudicate -> promote -> mark crux -> doc -> insertRef chip
await d.press('a'); await d.type('Should remote work be the default for our team?'); await d.press('Enter', 700); await settle(d, 8000)
await d.press('Space', 400); await d.press('f'); await settle(d, 90000)
await d.press('ArrowRight', 300); await d.press('m', 300); await d.press('ArrowDown', 300); await d.press('m', 300)
await d.press('Space', 400); await d.press('j'); await settle(d, 90000)
await d.press('p', 700); await settle(d, 8000)
await d.press('m', 400) // mark crux while current
console.log('crux marked:', await marked(d))
await d.press('D', 400); await d.type('Remote Work Decision'); await d.press('Enter', 700); await settle(d, 5000)
await d.press('I', 700)
console.log('insertRef flash:', await flash(d))
await d.press('w', 500)  // PROSE
await d.type('Informal coordination is the crux. ')
await d.press('Tab', 600)
console.log('Tab -> caret on chip:', JSON.stringify(await chipInfo(d)), 'flash:', await flash(d))

// === TEST A: caret ON chip + Alt+s  (expect STRIP per line 983 precedence) ===
// (skip — we already characterized this as strip in prior run; instead go for SEND)

// === TEST B: move caret OFF the chip, then Alt+s -> sendBlock prompt ===
await d.press('ArrowRight', 400)  // move caret to text token after chip (off chip)
console.log('after ArrowRight, atcaret:', (await chipInfo(d)).atcaret)
await d.press('Alt+s', 700)
const pq = await promptQ(d)
console.log('Alt+s (off chip) -> prompt:', JSON.stringify(pq), '| flash:', await flash(d))
await d.shot(`${SHOTS}/mk-A-verify-7b-sendblock-prompt.png`)
if (pq && /send block/i.test(pq)) {
  await d.type('2'); await d.press('Enter', 700); await settle(d, 6000)
  console.log('SEND-BLOCK result flash:', await flash(d))
  console.log('docBody after send:', await docBody(d))
  console.log('chips after send:', JSON.stringify(await chipInfo(d)))
  // verify seed landed in ws2
  await d.press('Escape', 300)
  await d.press('Control+2', 600)
  console.log('ws2 region:', await region(d))
  console.log('ws2 body sample:', (await d.text()).split('\n').filter(l=>l.trim()).slice(0,3).join(' | '))
  await d.shot(`${SHOTS}/mk-A-verify-7c-sendblock-landed.png`)
} else {
  console.log('NO send-block prompt — Alt+s did not invoke sendBlock')
}

console.log('\nERRS:', JSON.stringify(d.errs))
await d.close()
