// verify-converge-C.mjs — post-fix smoke: HUD advertises M, GET/ 200, one converge loop completes, no console errs.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const URL = 'http://localhost:8813/'
const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots'

async function main(){
  const d = await drive(URL)
  const log = (...a)=>console.log(...a)
  const marksNow = ()=>d.pg.evaluate(async()=>(await(await fetch('/marks')).json()).marks)
  const benchState = ()=>d.pg.evaluate(()=>[...document.querySelectorAll('#bench-body .bench-row')].map(r=>({
    marked:(r.querySelector('.mk')?.innerText||'').trim()==='◆',
    status:r.className.includes('proposal')?'proposal':(r.className.includes('committed')?'committed':'?'),
    lbl:(r.querySelector('.lbl')?.innerText||'').slice(0,40),
  })))

  // HUD now shows M?
  await d.press('?',400)
  const hud = await d.visible('#hud')
  log('=== HUD (post-fix) ===\n'+hud)
  const mAdvertised = /Mclear-marks|M\s*clear-marks|clear-marks/i.test(hud||'')
  log('HUD advertises M clear-marks?', mAdvertised)
  await d.shot(`${SHOT}/converge-hud-fixed.png`)
  await d.press('?',300)

  // one full loop
  await d.press('g',150); await d.press('w',300); await d.type('verify-ws',100); await d.press('Enter',600)
  await d.press('M',300); log('after M:', JSON.stringify(await marksNow()))
  await d.press('n',250); await d.type('Use SQLite for storage.',100); await d.press('Enter',700)
  await d.press('n',250); await d.type('Use flat files for storage.',100); await d.press('Enter',700)
  let bs = await benchState()
  const committed = bs.map((r,i)=>r.status==='committed'?i:-1).filter(i=>i>=0)
  for(let i=0;i<bs.length;i++) await d.press('ArrowUp',60)
  const pair = committed.slice(-2)
  for(let i=0;i<bs.length;i++){ if(pair.includes(i)) await d.press('m',300); if(i<bs.length-1) await d.press('ArrowDown',90) }
  log('marks after mark-both:', JSON.stringify(await marksNow()))
  await d.press(' ',250)
  const atFire = await marksNow()
  log('marks at merge fire:', JSON.stringify(atFire), 'count', atFire.length)
  await d.press('a',400); await d.wait(45000)
  const newest = await d.pg.evaluate(async()=>{ const ns=await(await fetch('/nodes')).json(); const p=ns.filter(n=>n.status==='proposal').sort((x,y)=>(x.created||'').localeCompare(y.created||'')); const l=p[p.length-1]; return l?{id:l.id,schema:l.schema,len:(l.label||'').length,head:(l.label||'').slice(0,120)}:null })
  log('merged proposal:', JSON.stringify(newest))
  log('real reconciliation (len>10, not (empty)):', !!(newest&&newest.len>10&&newest.head!=='(empty)'))

  // GET / status
  const httpOk = await d.pg.evaluate(async()=>(await fetch('/')).status)
  log('GET / status:', httpOk)
  log('CONSOLE ERRORS:', JSON.stringify(d.errs))
  log('SMOKE_OK:', mAdvertised && httpOk===200 && d.errs.length===0 && atFire.length===2 && !!(newest&&newest.len>10))
  await d.close()
}
main().catch(e=>{console.error('FAIL',e);process.exit(1)})
