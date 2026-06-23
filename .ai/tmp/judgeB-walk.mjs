// judgeB-walk.mjs — adversarial keyboard walk of Stab B's 8-step spine, driven by REAL key events.
// Asserts DOM after each step; reloads at the end to prove persistence. No mouse used.
import pw from "/Users/god/projects/ai-jank/thought-wright/.ai/proto/node_modules/playwright-core/index.js";
const { chromium } = pw;

const BASE = "http://localhost:8799";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const log = (...a) => console.log(...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function modeText(page){ return page.$eval("#modetag", el=>el.textContent.trim()); }
async function benchHead(page){ return page.$eval("#ch-bench", el=>el.textContent.trim()); }

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage();
  const consoleErrors = [];
  page.on("console", m => { if (m.type()==="error") consoleErrors.push(m.text()); });
  page.on("pageerror", e => consoleErrors.push("PAGEERR: "+e.message));

  const results = {};
  // clear localStorage so workspace state is a clean slate
  await page.goto(BASE);
  await page.evaluate(()=>localStorage.clear());
  await page.goto(BASE);
  await page.waitForSelector("#modetag");
  await sleep(300);

  const press = async (k, wait=120) => { await page.keyboard.press(k); await sleep(wait); };
  const type  = async (t) => { await page.keyboard.type(t, {delay:8}); };

  // STEP 1 — new workspace (Ctrl-N → active space flips to lowest unused)
  const spaceBefore = await page.$eval("#ml-space", el=>el.textContent.trim());
  await press("Control+n", 200);
  const spaceAfter = await page.$eval("#ml-space", el=>el.textContent.trim());
  results.step1 = { ok: spaceAfter!==spaceBefore, before:spaceBefore, after:spaceAfter };
  log("STEP1 new workspace:", JSON.stringify(results.step1));

  // STEP 2 — note → seed/root (n, type, Enter). Input bar appears; type into it.
  await press("n", 250);
  const inputOpen = await page.$eval("#inputbar", el=>el.classList.contains("on"));
  await type("judge keyboard seed root");
  await press("Enter", 600);
  const benchAfterNote = await benchHead(page);
  const committedCount = await page.$$eval("#bench .row.committed", rows=>rows.length);
  results.step2 = { ok: committedCount>=1, inputOpen, benchHead:benchAfterNote, committedCount };
  log("STEP2 note→root:", JSON.stringify(results.step2));

  // STEP 3 — cast OR fork → N ephemeral angles on bench. Space (AUGMENT) then f (fork; deterministic, real model).
  await press(" ", 200);
  const augMode = await modeText(page);
  log("  mode after Space:", augMode);
  await press("f", 200); // fork — calls real model; wait for proposals to land
  // wait up to 60s for proposals to appear
  let propCount = 0;
  for (let i=0;i<120;i++){ propCount = await page.$$eval("#bench .row.proposal", r=>r.length); if(propCount>0) break; await sleep(500); }
  results.step3 = { ok: propCount>0, augModeEntered: augMode==="AUGMENT", propCount };
  log("STEP3 fork→ephemeral angles:", JSON.stringify(results.step3));

  // STEP 4 — ephemeral nodes carry full verb grammar: mark a proposal (m), confirm @-strip gains it.
  // move cursor to first proposal row
  const firstPropIdx = await page.$$eval("#bench .row", rows=>rows.findIndex(r=>r.classList.contains("proposal")));
  const curIdx = await page.$$eval("#bench .row", rows=>rows.findIndex(r=>r.classList.contains("cur")));
  log("  firstPropIdx", firstPropIdx, "curIdx", curIdx);
  // navigate cursor to the proposal
  let delta = firstPropIdx - curIdx;
  for (let i=0;i<Math.abs(delta);i++){ await press(delta>0?"ArrowDown":"ArrowUp", 80); }
  await press("m", 250); // mark
  const markCount = await page.$$eval("#markstrip .markitem", m=>m.length);
  results.step4 = { ok: markCount>=1, markCount };
  log("STEP4 ephemeral verb grammar (mark):", JSON.stringify(results.step4));

  // STEP 5 — promote → committed subnode (persists). cursor still on the proposal. p.
  const committedBefore = await page.$$eval("#bench .row.committed", r=>r.length);
  await press("p", 700);
  const committedAfterPromote = await page.$$eval("#bench .row.committed", r=>r.length);
  results.step5 = { ok: committedAfterPromote>committedBefore, before:committedBefore, after:committedAfterPromote };
  log("STEP5 promote→committed:", JSON.stringify(results.step5));

  // STEP 6 — a document exists (N, type title, Enter)
  await press("N", 250);
  await type("judge keyboard doc");
  await press("Enter", 500);
  const docName = await page.$eval("#ml-doc", el=>el.textContent.trim());
  results.step6 = { ok: docName && docName!=="—", docName };
  log("STEP6 document exists:", JSON.stringify(results.step6));

  // STEP 7 — insert a node as [^id]. cursor on a committed node → i projects into doc.
  // move cursor to the seed root (a committed node)
  // go to top of bench
  for (let i=0;i<10;i++){ await press("ArrowUp", 40); }
  await press("i", 500); // insert cursor node into active doc as [^id]
  const refChips = await page.$$eval("#write .chip.ref", c=>c.length);
  results.step7 = { ok: refChips>=1, refChips };
  log("STEP7 insert [^id]:", JSON.stringify(results.step7));

  // STEP 8 — write: enter WRITE, metabolize a guidepost, strip the marker.
  await press("Enter", 250); // HUMAN→WRITE-NORMAL (doc active)
  const writeMode = await modeText(page);
  await press("]", 200);     // jump to next marker
  const refsBeforeStrip = await page.$$eval("#write .chip.ref", c=>c.length);
  // metabolize: enter INSERT, type prose, Esc, then strip the ref
  await press("i", 150);
  await type("the metabolized human sentence ");
  await press("Escape", 150);
  await press("]", 200);     // re-find a marker (insert may have moved cursor)
  await press("x", 400);     // strip the [^id] guidepost
  const refsAfterStrip = await page.$$eval("#write .chip.ref", c=>c.length);
  // verify prose text present in the buffer
  const writeText = await page.$eval("#write", el=>el.textContent);
  results.step8 = {
    ok: writeMode==="WRITE-NORMAL" && refsAfterStrip < refsBeforeStrip,
    writeMode, refsBeforeStrip, refsAfterStrip,
    proseInBuffer: writeText.includes("metabolized human sentence")
  };
  log("STEP8 write/metabolize/strip:", JSON.stringify(results.step8));

  // PERSISTENCE — reload, confirm promoted committed node + document survive.
  await press("Escape", 300); // leave WRITE (saves)
  await sleep(400);
  await page.reload();
  await page.waitForSelector("#modetag");
  await sleep(600);
  const committedAfterReload = await page.$$eval("#bench .row.committed", r=>r.length);
  const docAfterReload = await page.$eval("#ml-doc", el=>el.textContent.trim());
  results.persistence = {
    ok: committedAfterReload>=1 && docAfterReload!=="—",
    committedAfterReload, docAfterReload
  };
  log("PERSIST reload survives:", JSON.stringify(results.persistence));

  results.consoleErrors = consoleErrors;
  log("\nCONSOLE ERRORS:", JSON.stringify(consoleErrors));
  log("\n=== SUMMARY ===");
  const steps = ["step1","step2","step3","step4","step5","step6","step7","step8","persistence"];
  let pass=0; for(const s of steps){ const ok=results[s]?.ok; if(ok)pass++; log(`${ok?"PASS":"FAIL"}  ${s}`); }
  log(`\n${pass}/${steps.length} steps reachable by keyboard`);
  await browser.close();
})().catch(e=>{ console.error("WALK ERROR:", e); process.exit(2); });
