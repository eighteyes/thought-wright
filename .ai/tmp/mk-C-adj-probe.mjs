import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const log=(...a)=>console.log(...a)
async function rows(d){return await d.pg.evaluate(()=>[...document.querySelectorAll('.bench-row')].map((n,i)=>({i,cls:String(n.className).trim(),sel:n.className.includes('sel'),marked:n.innerText.includes('◆'),txt:n.innerText.replace(/\s+/g,' ').trim()})))}
async function clear(d){await d.pg.keyboard.down('Shift');await d.pg.keyboard.press('KeyM');await d.pg.keyboard.up('Shift');await d.pg.waitForTimeout(300)}
async function markTopTwo(d){
  // reset selection to top
  for(let i=0;i<8;i++) await d.press('ArrowUp',120)
  await d.press('m',250); await d.press('ArrowDown',250); await d.press('m',250)
}
const d=await drive('http://localhost:8813/')
await d.press('g',150);await d.press('w',400);await d.type('adjp',150);await d.press('Enter',600)
await d.press('n',350);await d.type('cats make better pets because they are independent',150);await d.press('Enter',600)
await d.press('n',350);await d.type('dogs make better pets because they are loyal and social',150);await d.press('Enter',600)
await clear(d); await markTopTwo(d)
log('marked count:',(await rows(d)).filter(r=>r.marked).length, JSON.stringify((await rows(d)).map(r=>({m:r.marked,t:r.txt.slice(0,28)}))))
// Space -> a
await d.press(' ',400)
log('mode after Space:', await d.pg.evaluate(()=>document.body.innerText.match(/HUMAN|AUGMENT/)?.[0]))
await d.press('a',1500)
log('fired Space->a, polling 60s...')
let landed=null
for(let s=0;s<24;s++){
  await d.pg.waitForTimeout(2500)
  const snap=await d.pg.evaluate(()=>{
    const bench=[...document.querySelectorAll('.bench-row')].map(n=>({cls:String(n.className).trim(),txt:n.innerText.replace(/\s+/g,' ')}))
    const docpane=document.querySelector('.outline,[class*=outline],[class*=doc]')?.innerText.slice(0,200)||''
    const flash=document.querySelector('[class*=flash],[class*=toast],[class*=msg]')?.innerText||''
    return {bench,docpane:docpane.slice(0,120),flash}
  })
  const newRow=snap.bench.find(b=>!b.cls.includes('committed'))
  log(`t=${(s+1)*2.5}s rows=${snap.bench.length} flash="${snap.flash.slice(0,40)}" newRow=${newRow?newRow.cls:'-'}`)
  if(newRow){landed=newRow;log('=== PROPOSAL LANDED ===');break}
}
log('\nFULL BENCH after adj:')
log(JSON.stringify(await rows(d),null,2))
// dump full innerText of any non-committed row + full page for body location
const detail=await d.pg.evaluate(()=>{
  const prop=[...document.querySelectorAll('.bench-row')].find(n=>!n.className.includes('committed'))
  return { propClass: prop?String(prop.className):null, propFullText: prop?prop.innerText:null, propHTML: prop?prop.outerHTML.slice(0,600):null }
})
log('\nPROPOSAL DETAIL:'); log(JSON.stringify(detail,null,2))
log('ERRS',d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/mk-C-adj-probe.png')
await d.close()
