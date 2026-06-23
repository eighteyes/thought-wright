const { chromium } = require('playwright-core');
const sleep = ms => new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch({headless:true}); const p=await b.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:3334/',{waitUntil:'networkidle'}); await sleep(400);
  const rows=()=>p.$$eval('.bn',e=>e.length);
  const focus=()=>p.$eval('.bn.focused',e=>e.innerText.replace(/\s+/g,' ').trim()).catch(()=>'(none)');
  const flash=()=>p.$eval('#flashBench,.flash',e=>e.innerText.trim()).catch(()=>'');
  // navigate to an ephemeral (row 3 = eph fork framing)
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await sleep(150);
  console.log('focus (expect ◇ eph):', await focus());
  const before=await rows();
  await p.keyboard.press('x'); await sleep(200);
  console.log(`x → rows ${before}->${await rows()} · flash: ${await flash()}`);
  await p.keyboard.press('z'); await sleep(200);
  console.log(`z (undo x) → rows ${await rows()} (expect back to ${before}) · focus: ${await focus()}`);
  // cast with N=2
  console.log('--- cast N=2 ---');
  await p.keyboard.press('ArrowUp'); await sleep(100); // a node with focus
  const pre=await rows();
  await p.keyboard.press('Space'); await sleep(120);
  await p.keyboard.type('cast',{delay:25}); await sleep(120);
  await p.keyboard.press('Tab'); await sleep(120);   // operandHint → lock
  await p.keyboard.type('2',{delay:25}); await sleep(120);
  await p.keyboard.press('Enter'); await sleep(20000);
  console.log(`cast → rows ${pre}->${await rows()} (expect +~2 angle nodes)`);
  console.log('errors:', errs.length?errs.join('|'):'(none)');
  await b.close();
})().catch(e=>console.error('crash',e.message));
