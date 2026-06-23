// user-monkey-2.cjs — focused naive-user walk of recent features: ':' add-verb, t/T tag-collect, doc harvest.
const { chromium } = require('playwright-core');
const URL = 'http://localhost:3334/';
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE.ERROR: ' + m.text()); });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await sleep(500);

  const op = () => page.$eval('#opTokens', el => el.innerText.replace(/\s+/g, ' ').trim()).catch(() => '?');
  const focusedRow = () => page.$eval('.bn.focused', el => el.innerText.replace(/\s+/g, ' ').trim()).catch(() => '(none)');
  const trail = () => page.$eval('#hoistTrail', el => el.classList.contains('hidden') ? '(hidden)' : el.innerText.replace(/\s+/g,' ').trim()).catch(()=>'?');
  const benchCount = () => page.$$eval('.bn', els => els.length).catch(() => -1);
  const flash = () => page.$eval('#flashBench, .flash', el => el.innerText.trim()).catch(() => '');
  const log = [];
  const press = k => page.keyboard.press(k);
  const type  = t => page.keyboard.type(t, { delay: 25 });

  // ---- ':' add a verb the RIGHT way ----
  log.push('=== : ADD VERB (name, shorthand, action) ===');
  await press('Space'); await sleep(150);
  await type(':'); await sleep(120);
  log.push(`  cmd line: ${await op()}`);
  await type('reframe, rfr, recast in a new frame'); await sleep(120);
  log.push(`  typed: ${await op()}`);
  await press('Enter'); await sleep(400);
  log.push(`  flash: ${await flash()}`);
  await press('Escape'); await sleep(120);
  await press('Space'); await sleep(150);
  log.push(`  palette (look for rfr): ${await op()}`);
  await press('Escape'); await sleep(120);

  // ---- ':' add a verb the WRONG way the user hit (phrase as shorthand) ----
  log.push('\n=== : ADD VERB the broken way (invert, turn this phrase around) ===');
  await press('Space'); await sleep(120);
  await type(':invert, turn this phrase around'); await sleep(120);
  await press('Enter'); await sleep(300);
  log.push(`  flash (expect rejection): ${await flash()}`);
  await press('Escape'); await sleep(120);

  // ---- tag two nodes via edit, then t/T collect ----
  log.push('\n=== TAG via edit, then t / T collect ===');
  // node 1 (root) — add #alpha
  await press('e'); await sleep(200);
  if (await page.$('#editTags')) { await page.focus('#editTags'); await type(' #alpha'); await page.keyboard.press('Meta+Enter'); await sleep(250); }
  log.push(`  node1 tagged. focus: ${await focusedRow()}`);
  // node 2 — add #alpha too
  await press('ArrowDown'); await sleep(120);
  await press('e'); await sleep(200);
  if (await page.$('#editTags')) { await page.focus('#editTags'); await type(' #alpha'); await page.keyboard.press('Meta+Enter'); await sleep(250); }
  log.push(`  node2 tagged. focus: ${await focusedRow()}`);
  // t = collect by focused node's tag
  await press('t'); await sleep(200);
  log.push(`  after t — bench rows (expect 2 if filter works): ${await benchCount()}`);
  log.push(`  trail: ${await trail()}`);
  log.push(`  flash: ${await flash()}`);
  // t again = cycle/clear
  await press('t'); await sleep(200);
  log.push(`  after t again — bench rows: ${await benchCount()} · trail: ${await trail()}`);
  // T picker
  await press('Shift+T'); await sleep(200);
  log.push(`  after T (picker): ${await op()}`);
  await type('al'); await sleep(150);
  log.push(`  picker narrowed: ${await op()}`);
  await press('Enter'); await sleep(200);
  log.push(`  after pick — bench rows: ${await benchCount()} · trail: ${await trail()}`);
  await press('Escape'); await sleep(150);
  log.push(`  after Esc — bench rows: ${await benchCount()} · trail: ${await trail()}`);

  // ---- doc harvest ----
  log.push('\n=== DOC HARVEST (Cmd+Enter in doc) ===');
  const before = await benchCount();
  await press('Tab'); await sleep(200);             // to doc
  await page.click('.CodeMirror').catch(()=>{});
  await sleep(150);
  // put cursor in the first paragraph
  await page.keyboard.press('Control+Home').catch(()=>{});
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Meta+Enter'); await sleep(400);
  const after = await benchCount();
  log.push(`  bench rows ${before} -> ${after} (expect +1 if harvest landed)`);
  log.push(`  doc has [^ marker? ${await page.$eval('.CodeMirror', el => /\[\^/.test(el.innerText)).catch(()=>'?')}`);

  log.push('\n=== ERRORS ===');
  log.push(errors.length ? errors.join('\n') : '  (none)');
  console.log(log.join('\n'));
  await browser.close();
})().catch(e => { console.error('MONKEY2 CRASHED:', e.message); process.exit(1); });
