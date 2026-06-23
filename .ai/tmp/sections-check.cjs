const { chromium } = require('playwright-core');
const sleep = ms => new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch({headless:true}); const p=await b.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:3334/',{waitUntil:'networkidle'}); await sleep(400);
  const lib=()=>p.$eval('#augLibrary',e=>e.innerText.replace(/\n+/g,' | ').trim()).catch(()=>'?');
  const sel=()=>p.$eval('.aug-verb-row.selected .aug-key',e=>e.textContent.trim()).catch(()=>'(none)');
  await p.keyboard.press('Space'); await sleep(200);
  console.log('AUGMENT open — library sections:'); console.log('  '+await lib());
  console.log('  selected:', await sel());
  // press 4 = Critique
  await p.keyboard.press('4'); await sleep(200);
  console.log('after "4" (Critique filter):'); console.log('  '+await lib());
  console.log('  selected:', await sel());
  // ArrowDown a couple — should stay within filtered set
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await sleep(150);
  console.log('  selected after 2x Down:', await sel());
  // press 0 = clear
  await p.keyboard.press('0'); await sleep(200);
  console.log('after "0" (cleared):'); console.log('  '+await lib());
  console.log('errors:', errs.length?errs.join('|'):'(none)');
  await b.close();
})().catch(e=>console.error('crash',e.message));
