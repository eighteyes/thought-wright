// user-monkey.cjs — naive-user walk of the Workshop web UI via real browser keystrokes (playwright-core).
// Drives the REAL keydown path at http://localhost:3334; logs observed state + surprises. Read-only on the app.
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

  // observers — read what the USER sees
  const op = () => page.$eval('#opTokens', el => el.innerText.replace(/\s+/g, ' ').trim()).catch(() => '(no opTokens)');
  const focusedRow = () => page.$eval('.bn.focused', el => el.innerText.replace(/\s+/g, ' ').trim()).catch(() => '(none focused)');
  const detail = () => page.$eval('#nodeDetail', el => el.innerText.replace(/\s+/g, ' ').trim().slice(0, 160)).catch(() => '(no detail)');
  const helpOpen = () => page.$eval('#helpExpand', el => el.classList.contains('open')).catch(() => null);
  const augOpen = () => page.$eval('#augExpand', el => el.classList.contains('open')).catch(() => null);
  const benchCount = () => page.$$eval('.bn', els => els.length).catch(() => -1);
  const flash = () => page.$eval('#flashBench, .flash', el => el.innerText.trim()).catch(() => '');

  const log = [];
  const step = async (label, fn) => { await fn(); await sleep(180); log.push(`\n### ${label}\n  op:    ${await op()}\n  focus: ${await focusedRow()}`); };
  const press = k => page.keyboard.press(k);
  const type  = t => page.keyboard.type(t, { delay: 30 });

  log.push('=== COLD OPEN ===');
  log.push(`  op(idle hint): ${await op()}`);
  log.push(`  bench rows: ${await benchCount()}`);
  log.push(`  focused: ${await focusedRow()}`);
  log.push(`  detail: ${await detail()}`);

  await step('? (help toggle)', async () => press('?'));
  log.push(`  helpOpen=${await helpOpen()}`);
  await step('? again (help should close)', async () => press('?'));
  log.push(`  helpOpen=${await helpOpen()}`);

  await step('ArrowDown', async () => press('ArrowDown'));
  await step('ArrowDown', async () => press('ArrowDown'));
  await step('ArrowUp', async () => press('ArrowUp'));

  await step('m (mark)', async () => press('m'));
  log.push(`  detail: ${await detail()}`);
  await step('m (unmark — toggle test)', async () => press('m'));
  log.push(`  detail: ${await detail()}`);

  await step(', (collapse)', async () => press(','));
  log.push(`  flash: ${await flash()}`);
  await step('. (expand)', async () => press('.'));
  log.push(`  flash: ${await flash()}`);

  await step('Space (enter AUGMENT)', async () => press('Space'));
  log.push(`  augOpen=${await augOpen()}`);
  await step('type "inv" (narrow to invert)', async () => type('inv'));
  await step('Escape (leave AUGMENT)', async () => press('Escape'));
  log.push(`  augOpen=${await augOpen()}`);

  await step('e (edit panel — expect tags field)', async () => press('e'));
  const hasTags = await page.$('#editTags').then(Boolean);
  log.push(`  #editTags present? ${hasTags}`);
  if (hasTags) {
    await page.focus('#editTags').catch(() => {});
    await type(' #monkey-test #zeta');
    await page.keyboard.press('Meta+Enter');
    await sleep(250);
    log.push(`  after save — focus row: ${await focusedRow()}`);
    log.push(`  detail (look for #monkey-test): ${await detail()}`);
  }

  await step('q (unbound key — should be silent)', async () => press('q'));
  log.push(`  flash after q: ${await flash()}`);

  await step('Tab (switch to doc)', async () => press('Tab'));
  await step('Escape (back to bench)', async () => press('Escape'));

  // fire a real verb to test result + dispose cycle (model call)
  log.push('\n=== FIRE A VERB (dst) ===');
  await press('Space'); await sleep(150);
  await type('dst'); await sleep(150);
  log.push(`  palette before Enter: ${await op()}`);
  await press('Enter');
  log.push('  waiting for model…');
  await sleep(22000);
  log.push(`  bench rows after: ${await benchCount()}`);
  log.push(`  focus row: ${await focusedRow()}`);
  // navigate to the new ephemeral and dispose
  await press('ArrowDown'); await sleep(150);
  await step('p (promote ◇→●)', async () => press('p'));
  log.push(`  flash: ${await flash()}`);
  await step('P (demote ●→◇)', async () => press('P'));
  log.push(`  flash: ${await flash()}`);
  await step('x (remove ◇)', async () => press('x'));
  log.push(`  flash: ${await flash()}`);

  log.push('\n=== CONSOLE / PAGE ERRORS ===');
  log.push(errors.length ? errors.join('\n') : '  (none)');

  console.log(log.join('\n'));
  await browser.close();
})().catch(e => { console.error('MONKEY CRASHED:', e.message); process.exit(1); });
