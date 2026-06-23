import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS='/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const url='http://localhost:8813/'
const focusPane=d=>d.pg.evaluate(()=>document.querySelector('.pane.focused')?.id||'')
const qbody=d=>d.pg.evaluate(()=>document.querySelector('#queue-body')?.innerText||'')
const fl=d=>d.pg.evaluate(()=>document.querySelector('#flash')?.textContent||'')
const rows=d=>d.pg.evaluate(()=>[...document.querySelectorAll('#work-body .col-row')].map(r=>({l:(r.querySelector('.lbl')?.innerText||''),sel:r.classList.contains('sel'),m:(r.querySelector('.mk')?.innerText||'').includes('◆')})))
const waitQ=async d=>{ for(let i=0;i<20;i++){ await d.wait(3000); const q=await qbody(d); const f=await fl(d); if(/◦/.test(q)||/→ \d|failed/.test(f))return {q,f,t:(i+1)*3} } return {q:await qbody(d),f:await fl(d),t:-1} }
const d = await drive(url)
async function ensureWork(){ for(let t=0;t<3;t++){ if(await focusPane(d)==='work-pane') break; await d.press('Tab',300) } }
async function note(t){ await ensureWork(); await d.press('n',300); await d.type(t,150); await d.press('Enter',400) }
async function markFresh(re){ await ensureWork(); let all=await rows(d); for(let i=0;i<all.length+2;i++) await d.press('ArrowUp',60); for(let i=0;i<all.length;i++){ const cur=await rows(d); const s=cur.find(r=>r.sel); if(s&&re.test(s.l)&&!s.m) await d.press('m',200); await d.press('ArrowDown',120) } }

// WS1: realistic first use
await d.press('g',150); await d.press('w',400); await d.type('one',150); await d.press('Enter',600)
await note('privacy is a right')
await note('transparency serves public')
await markFresh(/privacy|transparency/i)
console.log('WS1 marked:', (await rows(d)).filter(r=>r.m).map(r=>r.l.slice(0,18)))
await d.pg.keyboard.press('Space'); await d.wait(120); await d.pg.keyboard.press('a')
const w1 = await waitQ(d)
console.log('>>> WS1 merge: queuePopulated='+/◦/.test(w1.q)+' flash="'+w1.f+'" @'+w1.t+'s')

// WS2: cold user creates a SECOND workspace WITHOUT clearing marks, marks 2 fresh, merges
await d.press('g',150); await d.press('w',400); await d.type('two',150); await d.press('Enter',600)
await note('alignment is solvable')
await note('alignment is underspecified')
await markFresh(/alignment/i)
const r2=await rows(d)
console.log('WS2 marked (fresh):', r2.filter(r=>r.m).map(r=>r.l.slice(0,18)))
await d.pg.keyboard.press('Space'); await d.wait(120); await d.pg.keyboard.press('a')
const w2 = await waitQ(d)
console.log('>>> WS2 merge: queuePopulated='+/◦/.test(w2.q)+' flash="'+w2.f+'" @'+w2.t+'s')
console.log('>>> BUG: flash claims success but queue empty?', /→ \d/.test(w2.f) && !/◦/.test(w2.q))
await d.shot(SHOTS+'mk-C-3col-C-crossws-bug.png')
console.log('ERRS', JSON.stringify(d.errs))
await d.close()
