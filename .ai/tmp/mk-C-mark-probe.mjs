import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const log=(...a)=>console.log(...a)
async function rows(d){return await d.pg.evaluate(()=>[...document.querySelectorAll('.bench-row')].map((n,i)=>({i,cls:String(n.className).trim(),sel:n.className.includes('sel'),marked:n.innerText.includes('◆'),txt:n.innerText.replace(/\s+/g,' ').trim()})))}
async function clear(d){await d.pg.keyboard.down('Shift');await d.pg.keyboard.press('KeyM');await d.pg.keyboard.up('Shift');await d.pg.waitForTimeout(300)}
const d=await drive('http://localhost:8813/')
await d.press('g',150);await d.press('w',400);await d.type('mtest',150);await d.press('Enter',600)
// add 2 notes
await d.press('n',350);await d.type('alpha thought one',150);await d.press('Enter',600)
await d.press('n',350);await d.type('beta thought two',150);await d.press('Enter',600)
log('rows after 2 notes:');log(JSON.stringify(await rows(d),null,2))
// Mark current (top) then arrow down then mark
await clear(d)
await d.press('m',300)
log('after mark #1:');log(JSON.stringify((await rows(d)).map(r=>({i:r.i,sel:r.sel,marked:r.marked,t:r.txt.slice(0,30)})),null,2))
await d.press('ArrowDown',300)
log('after ArrowDown sel:',JSON.stringify((await rows(d)).map(r=>({i:r.i,sel:r.sel,marked:r.marked}))))
await d.press('m',300)
log('after mark #2:');log(JSON.stringify((await rows(d)).map(r=>({i:r.i,sel:r.sel,marked:r.marked,t:r.txt.slice(0,30)})),null,2))
const mc=(await rows(d)).filter(r=>r.marked).length
log('MARK COUNT =',mc)
// Now adjudicate and watch ALL dom changes
log('firing a (adjudicate)...')
await d.press('a',1500)
// poll full body text + all bench rows + any status text for 50s
for(let s=0;s<20;s++){
  await d.pg.waitForTimeout(2500)
  const all=await d.pg.evaluate(()=>{
    const bench=[...document.querySelectorAll('.bench-row')].map(n=>({cls:String(n.className).trim(),txt:n.innerText.replace(/\s+/g,' ').slice(0,120)}))
    const status=document.querySelector('.keys')?.innerText.slice(0,0)
    const pending=[...document.querySelectorAll('[class*=pend],[class*=pulse],[class*=propos],[class*=work],[class*=run]')].map(n=>String(n.className))
    const wsline=document.querySelector('[class*=ws],.ws')?.innerText||''
    return {bench,pending,wsline:wsline.slice(0,80)}
  })
  log(`t=${(s+1)*2.5}s`,JSON.stringify(all))
  if(all.bench.some(b=>!b.cls.includes('committed'))) {log('NON-COMMITTED ROW APPEARED');break}
}
log('FINAL bench:');log(JSON.stringify(await rows(d),null,2))
log('ERRS',d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-C-mark-probe.png')
await d.close()
