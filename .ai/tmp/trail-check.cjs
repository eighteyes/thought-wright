const { chromium } = require('playwright-core');
const sleep = ms => new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch({headless:true}); const p=await b.newPage();
  await p.goto('http://localhost:3334/',{waitUntil:'networkidle'}); await sleep(400);
  await p.keyboard.press('e'); await sleep(200);
  if(await p.$('#editTags')){ await p.focus('#editTags'); await p.keyboard.type(' #beta',{delay:20}); await p.keyboard.press('Meta+Enter'); await sleep(250);}
  await p.keyboard.press('t'); await sleep(250);
  const trail = await p.$eval('#hoistTrail', el=>el.classList.contains('hidden')?'(hidden)':el.innerText.replace(/\s+/g,' ').trim()).catch(()=>'?');
  console.log('trail after t:', trail);
  await b.close();
})().catch(e=>console.error('crash',e.message));
