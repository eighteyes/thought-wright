const { chromium } = require('playwright-core');
const sleep = ms => new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch({headless:true}); const p=await b.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:3334/',{waitUntil:'networkidle'}); await sleep(400);
  const rowsTop=()=>p.$$eval('.bn',e=>e.slice(0,4).map(x=>x.innerText.replace(/\s+/g,' ').trim()));
  // focus root (row 1) — it has children. Fire dst.
  console.log('before — top rows:'); (await rowsTop()).forEach(r=>console.log('  '+r));
  await p.keyboard.press('Space'); await sleep(120);
  await p.keyboard.type('dst',{delay:25}); await sleep(120);
  await p.keyboard.press('Enter');
  console.log('firing dst on root…'); await sleep(22000);
  console.log('after — top rows (result should be row 2, right under root):');
  (await rowsTop()).forEach(r=>console.log('  '+r));
  console.log('errors:', errs.length?errs.join('|'):'(none)');
  await b.close();
})().catch(e=>console.error('crash',e.message));
