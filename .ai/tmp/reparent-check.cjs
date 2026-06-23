const { chromium } = require('playwright-core');
const sleep = ms => new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch({headless:true}); const p=await b.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:3334/',{waitUntil:'networkidle'}); await sleep(400);
  const dump=()=>p.$$eval('.bn',els=>els.map(e=>e.innerText.replace(/\s+/g,' ').trim()));
  // focus attention-cost (row 2, committed, has children) — ArrowDown once
  await p.keyboard.press('ArrowDown'); await sleep(120);
  await p.keyboard.press('P'); await sleep(180);   // demote → ephemeral
  await p.keyboard.press('x'); await sleep(220);   // remove → children should lift to grandparent
  const rows=await dump();
  console.log('after P+x on a parent — bench:');
  rows.forEach(r=>console.log('  '+r));
  // a re-rooted orphan would show with NO connector (top-level); a lifted child keeps a connector under root
  const framing = rows.find(r=>/Tool complexity as cognitive tax/.test(r));
  console.log('framing row present:', !!framing, '| has connector (nested, not orphaned):', framing ? /[├└│─]/.test(framing) : 'n/a');
  console.log('errors:', errs.length?errs.join('|'):'(none)');
  await b.close();
})().catch(e=>console.error('crash',e.message));
