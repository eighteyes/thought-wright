// mk-B-probe.mjs — inspect exact rendered text + server state to fix spine assertions.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')
const dump = async (label) => { console.log('===',label,'==='); console.log(await d.text()); }
try {
  await dump('COLD')
  await d.press('n', 400); await d.type('caching strategy for the edge', 300); await d.press('Enter', 1200)
  console.log('--- bench header line after seed ---')
  let t = await d.text()
  console.log(JSON.stringify(t.split('\n').filter(l=>/bench|lines/.test(l))))
  // fork
  await d.press('Space', 300); await d.press('f', 800)
  let t0=Date.now(); let landed=false
  while(Date.now()-t0<75000){ const r=await(await fetch('http://localhost:8812/nodes?status=proposal')).json(); if(r.length>=1){landed=true;break} await d.wait(1500) }
  await d.wait(1500)
  await dump('AFTER FORK (full text)')
  const props = await(await fetch('http://localhost:8812/nodes?status=proposal')).json()
  console.log('PROPS spaces:', props.map(p=>({id:p.id.slice(0,12), space:p.space, status:p.status, schema:p.schema})))
  console.log('ERRS', JSON.stringify(d.errs))
} finally { await d.close() }
