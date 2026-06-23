// verify-graph-layer.cjs — drive the REAL keydown path for S1-S5 via playwright-core + system Chrome.
// Each stage starts from a fresh reload (isolated). Server runs WK_MOCK=1 for deterministic titling.
const { chromium } = require('/Users/god/projects/ai-jank/thought-wright/src/node_modules/playwright-core');
const URL = 'http://localhost:3356/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: CHROME });
  const page = await browser.newPage();
  const pageErrors = [];
  const bad404 = [];
  page.on('pageerror', e => pageErrors.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) pageErrors.push('CONSOLE.ERROR: ' + m.text()); });
  page.on('response', r => { if (r.status() === 404 && !/favicon/.test(r.url())) bad404.push(r.url()); });

  const op        = () => page.$eval('#opTokens', el => el.innerText.replace(/\s+/g,' ').trim()).catch(()=>'(none)');
  const benchCnt  = () => page.$$eval('.bn', els => els.length).catch(()=>-1);
  const benchTxt  = () => page.$$eval('.bn', els => els.map(e=>e.innerText.replace(/\s+/g,' ').trim())).catch(()=>[]);
  const focusedRow= () => page.$eval('.bn.focused', el => el.innerText.replace(/\s+/g,' ').trim()).catch(()=>'(none)');
  const flash     = () => page.$eval('#flashBench, .flash', el => el.innerText.trim()).catch(()=>'');
  const activePan = () => page.$eval('#benchTitle', el => el.className.includes('active-pane') ? 'bench' : 'doc').catch(()=>'?');
  const docText   = () => page.$$eval('.CodeMirror-line', els => els.map(e=>e.textContent).join('\n')).catch(()=>'');
  const press = k => page.keyboard.press(k);
  const type  = t => page.keyboard.type(t, { delay: 25 });
  const fresh = async () => { await page.goto(URL, { waitUntil: 'networkidle' }); await sleep(400); };

  const results = [];
  const check = (name, ok, obs='') => { results.push({ name, ok, obs }); console.log(`${ok?'PASS':'FAIL'}  ${name}${obs?`  ‹${obs}›`:''}`); };

  // ── S1a: outline switcher ──
  await fresh();
  const c0 = await benchCnt();
  await press('F1'); await sleep(200);
  const sw = await op();
  check('S1a F1 opens OUTLINE switcher', /OUTLINE/i.test(sw), sw.slice(0,40));
  await type('scratch'); await sleep(150);
  await press('Enter'); await sleep(300);
  const cEmpty = await benchCnt();
  check('S1a create new outline → empty bench', cEmpty === 0, `was ${c0}, now ${cEmpty}; flash="${await flash()}"`);
  await press('F1'); await sleep(150); await type('att'); await sleep(150); await press('Enter'); await sleep(300);
  const cBack = await benchCnt();
  check('S1a switch back to existing outline', cBack === c0, `back to ${cBack} (orig ${c0})`);

  // ── S1b: doc switcher (kind-aware) ──
  await fresh();
  await press('Tab'); await sleep(300);            // into doc pane (CM focus)
  await press('F1'); await sleep(250);
  const swd = await op();
  check('S1b F1 in doc pane opens DOC switcher', /DOC/i.test(swd), swd.slice(0,40));
  await press('Escape');

  // ── S2: compile / I (outline → document) ──
  await fresh();
  await press('Shift+KeyI'); await sleep(400);     // compile focused (root) subtree
  const dt = await docText();
  check('S2 compile produces markdown headings', /(^|\n)#\s/.test(dt), dt.slice(0,50).replace(/\n/g,'⏎'));
  check('S2 compiled body is verbatim node content', /attention/i.test(dt) && !/MOCK/.test(dt), 'has body, zero model bytes');
  check('S2 switched to doc view', (await activePan()) === 'doc', `pane=${await activePan()}`);

  // ── S3: print-outline (document → new outline, ephemeral + mock titles) ──
  await fresh();
  await press('Tab'); await sleep(300);            // doc pane, CM focused
  await page.keyboard.press('Shift+Meta+Enter'); await sleep(1200);   // print-outline + async (mock) titling
  const c3 = await benchCnt(); const txt3 = await benchTxt();
  check('S3 print-outline spawns nodes', c3 >= 4, `bench rows=${c3}`);
  check('S3 nodes get model (MOCK) titles', txt3.some(t => /MOCK title/i.test(t)), txt3.find(t=>/MOCK/i.test(t))||'(no MOCK label)');

  // ── S4: harvest (doc chunk → node in active outline) ──
  await fresh();
  const c4before = await benchCnt();
  await press('Tab'); await sleep(300);            // doc pane, CM focused
  await page.click('.CodeMirror-line');            // cursor into first paragraph
  await page.keyboard.press('Meta+Enter'); await sleep(400);
  const c4after = await benchCnt();
  check('S4 harvest adds a node to active outline', c4after === c4before + 1, `${c4before} → ${c4after}`);

  // ── S5a: reference insert (pointer, not content) ──
  await fresh();
  await press('KeyR'); await sleep(300);           // insert ref to focused (root) into active doc
  const dt5 = await docText();
  check('S5a `r` inserts [^id] pointer (not body)', /\[\^attention-paradox-root\]/.test(dt5), (dt5.match(/\[\^[^\]]+\]/g)||[]).slice(0,2).join(' '));

  // ── S5b: Alt-Enter jump-to-follow ──
  await fresh();
  await press('KeyR'); await sleep(250);           // marker now at doc start
  await press('Tab'); await sleep(300);            // into doc
  await page.click('.CodeMirror-line');            // cursor on the marker line (line 0)
  await page.keyboard.press('Alt+Enter'); await sleep(300);
  const pan = await activePan(); const fr = await focusedRow();
  check('S5b Alt-Enter jumps to referenced node', pan === 'bench' && /Attention Paradox/i.test(fr), `pane=${pan} focus="${fr.slice(0,30)}"`);

  console.log('\n=== JS errors (real) ===');
  console.log(pageErrors.length ? pageErrors.join('\n') : '(none)');
  console.log('=== non-favicon 404s ===');
  console.log(bad404.length ? bad404.join('\n') : '(none — only benign favicon)');
  await browser.close();
  const fails = results.filter(r => !r.ok).length;
  console.log(`\n${fails || pageErrors.length || bad404.length ? 'FAIL' : 'PASS'}: ${results.length - fails}/${results.length} interactive checks; ${pageErrors.length} JS errors; ${bad404.length} real 404s`);
  process.exit(fails || pageErrors.length || bad404.length ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR:', e.message); process.exit(2); });
