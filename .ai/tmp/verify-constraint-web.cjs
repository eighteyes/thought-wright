// verify-constraint-web.cjs — real-keystroke browser verification for the constraint layer's web face (Phase 3).
// Drives Chrome via playwright-core against a WK_MOCK server: promote a node (g), audit the doc (A),
// assert the rail updates and findings land on the bench — with zero JS errors.
// Run: WK_MOCK=1 PORT=3941 node src/server.mjs &   then   PORT=3941 node .ai/tmp/verify-constraint-web.cjs
const { chromium } = require('/Users/god/projects/ai-jank/thought-wright/src/node_modules/playwright-core');
const PORT = process.env.PORT || 3941;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

(async () => {
  const errors = [];
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  // ignore resource-load 404s (favicon etc. — browser auto-fetches, pre-exists this feature); real JS exceptions arrive via 'pageerror'
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });

  await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // make sure we're on the bench with no CodeMirror focus stealing keys
  await page.evaluate(() => { activePan = 'bench'; try { docEditor && docEditor.getInputField().blur(); } catch {} document.body.focus(); });
  const nodeCount = await page.evaluate(() => (typeof visibleNodes === 'function' ? visibleNodes().length : -1));

  // g → promote the focused bench node to an inviolate
  await page.keyboard.press('g');
  await page.waitForTimeout(150);
  const railAfterG = await page.evaluate(() => document.getElementById('constraintRail').textContent);
  const consAfterG = await page.evaluate(() => (typeof constraints !== 'undefined' ? constraints.length : -1));

  // give the document content with violations, then audit (A) — WK_MOCK returns 2 mock findings
  await page.evaluate(() => { try { docEditor.setValue('Closing the tab is always the single best move and it costs nothing.'); } catch {} });
  await page.evaluate(() => { activePan = 'bench'; try { docEditor && docEditor.getInputField().blur(); } catch {} document.body.focus(); });
  await page.keyboard.press('Shift+A');
  await page.waitForTimeout(700);
  const benchText = await page.evaluate(() => document.body.innerText);
  const landed = (benchText.match(/MOCK finding/g) || []).length;

  // Phase 4 — constraint-mode toggle (backtick): rail shows "within", directive carries the block
  await page.keyboard.press('`');
  await page.waitForTimeout(150);
  const modeOn = await page.evaluate(() => (typeof constraintMode !== 'undefined' ? constraintMode : null));
  const railMode = await page.evaluate(() => document.getElementById('constraintRail').textContent);
  const dirHasBlock = await page.evaluate(() => (typeof constraintDirectiveWeb === 'function' ? /INVIOLATES/.test(constraintDirectiveWeb()) : false));

  let pass = true, notes = [];
  if (modeOn !== true && modeOn !== null) { pass = false; notes.push(`backtick did not turn constraint-mode on (got ${modeOn})`); }
  if (!railMode.includes('within')) { pass = false; notes.push('rail did not show "within" after mode toggle'); }
  if (!dirHasBlock) { pass = false; notes.push('constraintDirectiveWeb did not include the INVIOLATES block'); }
  if (nodeCount === 0) { pass = false; notes.push('no seed nodes to promote'); }
  if (!railAfterG.includes('◆')) { pass = false; notes.push(`rail missing inviolate glyph after g (got: ${JSON.stringify(railAfterG.slice(0, 60))})`); }
  if (consAfterG !== -1 && consAfterG !== 1) { pass = false; notes.push(`expected 1 constraint, got ${consAfterG}`); }
  if (landed < 1) { pass = false; notes.push('no MOCK audit findings landed on the bench after A'); }
  if (errors.length) { pass = false; notes.push('JS errors: ' + errors.join(' | ')); }

  console.log('seed nodes:', nodeCount);
  console.log('rail after g:', JSON.stringify(railAfterG.slice(0, 80)));
  console.log('constraints after g:', consAfterG);
  console.log('audit findings landed:', landed);
  console.log('constraint-mode after `:', modeOn, '· rail:', JSON.stringify(railMode.slice(0, 30)), '· directive carries block:', dirHasBlock);
  console.log(`${pass ? 'PASS' : 'FAIL'}${notes.length ? ' — ' + notes.join('; ') : ''}`);
  await browser.close();
  process.exit(pass ? 0 : 1);
})().catch(e => { console.error('HARNESS ERROR:', e.message); process.exit(2); });
