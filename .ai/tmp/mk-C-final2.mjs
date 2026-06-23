import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOTS='/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'
const BASE='http://localhost:8813'
const log=(...a)=>console.log(...a)

async function rows(d){return await d.pg.evaluate(()=>[...document.querySelectorAll('.bench-row')].map((n,i)=>({i,cls:String(n.className).trim(),sel:n.className.includes('sel'),marked:n.innerText.includes('◆'),proposal:n.className.includes('proposal'),txt:n.innerText.replace(/\s+/g,' ').trim()})))}
async function markCount(d){return (await rows(d)).filter(r=>r.marked).length}
async function clearMarks(d){await d.pg.keyboard.down('Shift');await d.pg.keyboard.press('KeyM');await d.pg.keyboard.up('Shift');await d.pg.waitForTimeout(350)}
async function addNote(d,t){await d.press('n',350);const a=await d.active();if(a?.id!=='prompt-input')throw new Error('note focus fail '+JSON.stringify(a));await d.type(t,150);await d.press('Enter',650)}
// FIX 1: walk full list, mark EVERY row whose text matches a needle (position-independent, no wrap needed)
async function markMatching(d,needles){
  for(let i=0;i<12;i++)await d.press('ArrowUp',90) // reset to top
  const total=(await rows(d)).length
  for(let i=0;i<total;i++){
    const sel=await d.pg.evaluate(()=>{const e=document.querySelector('.bench-row.sel');return e?e.innerText.toLowerCase():''})
    if(needles.some(n=>sel.includes(n.toLowerCase()))) await d.press('m',220)
    await d.press('ArrowDown',150)
  }
}
async function adjudicate(d,ceiling=80000){
  await d.press(' ',400)
  const mode=await d.pg.evaluate(()=>document.body.innerText.match(/HUMAN|AUGMENT/)?.[0])
  if(mode!=='AUGMENT')throw new Error('Space did not enter AUGMENT')
  const before=(await rows(d)).filter(r=>r.proposal).length
  await d.press('a',1500)
  const t0=Date.now()
  while(Date.now()-t0<ceiling){
    if((await rows(d)).filter(r=>r.proposal).length>before)return{elapsed:Date.now()-t0}
    await d.pg.waitForTimeout(2500)
  }
  return{elapsed:Date.now()-t0,timeout:true}
}
// FIX 2: identify proposal by set-difference of /inbox ids
async function inboxIds(){const r=await fetch(BASE+'/inbox');const d=await r.json();return d.map(n=>n.id)}
async function inboxById(id){const r=await fetch(BASE+'/inbox');const d=await r.json();return d.find(n=>n.id===id)}

const R={stabId:'projection-cockpit',run1:[],run2Clean:null,mergeBodyReal:null,clearAdvertised:true,consoleErrors:[],regressions:[],flowOk:null}
const dbg={}
const d=await drive(BASE)
await d.press('g',150);await d.press('w',400);await d.type('converge',150);await d.press('Enter',650)

// ============ RUN 1 ============
log('=== RUN 1 ===')
await clearMarks(d)
R.run1.push({step:'CLEAR marks (M)',result:(await markCount(d))===0?'pass':'fail'})
await addNote(d,'remote work destroys company culture and erodes trust between colleagues')
R.run1.push({step:'ADD thought 1 (remote-culture)',result:(await rows(d)).some(r=>/remote/i.test(r.txt))?'pass':'fail'})
await addNote(d,'physical offices are obsolete; people are far more productive working from home')
R.run1.push({step:'ADD thought 2 (offices-obsolete)',result:(await rows(d)).some(r=>/obsolete/i.test(r.txt))?'pass':'fail'})

await clearMarks(d)
await markMatching(d,['remote work','physical offices'])
const marked1=(await rows(d)).filter(r=>r.marked).map(r=>r.txt.toLowerCase())
const mc1ok=marked1.length===2 && marked1.some(t=>/remote/.test(t)) && marked1.some(t=>/obsolete/.test(t))
R.run1.push({step:'MARK both (exactly 2: remote+offices)',result:mc1ok?'pass':'fail'})
log('run1 marked:',JSON.stringify(marked1))
await d.shot(`${SHOTS}/mk-C-converge-1.png`)

const ids1Before=await inboxIds()
const adj1=await adjudicate(d)
log('run1 adj elapsed',adj1.elapsed,'timeout?',!!adj1.timeout)
const ids1After=await inboxIds()
const newId1=ids1After.find(id=>!ids1Before.includes(id))
const prop1=newId1?await inboxById(newId1):null
const body1=prop1?.label||''
dbg.body1=body1
const b1=body1.toLowerCase()
const body1Real=body1.replace(/\s/g,'').length>120 && /(remote|office|home|cultur|trust|crux|both|productiv)/.test(b1)
const notConcat1=/(crux|assum|disagree|reconcil|buried|both|tension|diverge|actually|real question|what.*(mean|for))/i.test(body1)
R.run1.push({step:'MERGE/adjudicate → real reconciled proposal',result:(!adj1.timeout && body1Real && notConcat1)?'pass':'fail'})
await d.shot(`${SHOTS}/mk-C-converge-1-merged.png`)
log('RUN1 proposal id:',newId1,'class:',(await rows(d)).find(r=>r.proposal)?.cls)
log('RUN1 BODY:',body1.slice(0,260))

// ============ RUN 2 — SAME workspace ============
log('\n=== RUN 2 (same workspace) ===')
await clearMarks(d)
const afterClear=await markCount(d)
R.run1.push({step:'[run2] CLEAR zeroes run1 marks',result:afterClear===0?'pass':'fail'})
log('marks after clear:',afterClear)
await addNote(d,'tabs are unequivocally superior to spaces for source code indentation')
await addNote(d,'spaces beat tabs because code renders identically in every editor and font')

await clearMarks(d)
await markMatching(d,['tabs are unequivocally','spaces beat tabs'])
const marked2=(await rows(d)).filter(r=>r.marked).map(r=>r.txt.toLowerCase())
const onlyTabsSpaces=marked2.length===2 && marked2.every(t=>/tabs|spaces/.test(t)) && !marked2.some(t=>/remote|office|home|adjudic/.test(t))
log('run2 marked:',JSON.stringify(marked2),'onlyTabsSpaces=',onlyTabsSpaces)
await d.shot(`${SHOTS}/mk-C-converge-2.png`)

const ids2Before=await inboxIds()
const adj2=await adjudicate(d)
log('run2 adj elapsed',adj2.elapsed,'timeout?',!!adj2.timeout)
const ids2After=await inboxIds()
const newId2=ids2After.find(id=>!ids2Before.includes(id))
const prop2=newId2?await inboxById(newId2):null
const body2=prop2?.label||''
dbg.body2=body2
const b2=body2.toLowerCase()
const refsTabsSpaces=/tab|space|indent|editor|render|font/.test(b2)
const bleedsRun1=/remote|office|work from home|company cultur/.test(b2)
const body2Real=body2.replace(/\s/g,'').length>120 && refsTabsSpaces
const notConcat2=/(crux|assum|disagree|reconcil|buried|both|tension|diverge|actually|real question|what.*(mean|for))/i.test(body2)

R.run2Clean=onlyTabsSpaces && refsTabsSpaces && !bleedsRun1 && !!newId2
R.mergeBodyReal=(body1Real && notConcat1) && (body2Real && notConcat2)
await d.shot(`${SHOTS}/mk-C-converge-2-merged.png`)
log('RUN2 proposal id:',newId2)
log('RUN2 BODY:',body2.slice(0,260))
log('run2 refsTabsSpaces=',refsTabsSpaces,'bleedsRun1=',bleedsRun1,'onlyTabsSpaces=',onlyTabsSpaces)

R.consoleErrors=d.errs
R.flowOk=R.run1.every(s=>s.result==='pass') && R.run2Clean && R.mergeBodyReal && !adj1.timeout && !adj2.timeout
log('\n=== FINAL ===');log(JSON.stringify(R,null,2))
await d.close()
