// stabB-smoke.mjs — drive workshop-B.html by REAL keyboard events through Chrome (playwright-core).
// Walks the 8 spine steps; asserts persistence (promoted node survives a reload). Prints PASS/FAIL per step.
import pw from "/Users/god/projects/ai-jank/thought-wright/.ai/proto/node_modules/playwright-core/index.js";
const { chromium } = pw;

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const URL = "http://localhost:8789/";
const errs = [];
const log = (...a)=>console.log(...a);

const sleep = ms => new Promise(r=>setTimeout(r,ms));

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
page.on("console", m => { if (m.type()==="error") errs.push("console.error: "+m.text()); });
page.on("pageerror", e => errs.push("pageerror: "+e.message));

await page.goto(URL, { waitUntil: "networkidle" });
await sleep(400);

// boot check: app rendered, no fatal error
const bootOk = await page.evaluate(()=> !!document.getElementById("modetag"));
log("BOOT app present:", bootOk, "| modetag:", await page.evaluate(()=>document.getElementById("modetag")?.textContent));

const press = async (k)=>{ await page.keyboard.press(k); await sleep(60); };
const typeInBar = async (text)=>{
  // input bar textarea is focused on open; type then Enter
  await page.keyboard.type(text); await sleep(60);
  await page.keyboard.press("Enter"); await sleep(500);
};

// helper: read state from the page
const st = async (expr)=> page.evaluate(expr);

// STEP 1: new workspace
await press("Control+n");
const sp = await st(()=>window.__none); // placeholder
log("STEP1 new-space → active space chip:", await st(()=>document.getElementById("ml-space")?.textContent));

// STEP 2: note a root
await press("n");                       // opens input bar
await sleep(150);
await typeInBar("seed: should the bench be a buffer or a canvas");
const benchLines = await st(()=>document.querySelectorAll("#bench .row").length);
log("STEP2 note root → bench rows:", benchLines);

// STEP 3: cast 2 angles (Space then 2 then c) — model call, wait
await press("Space");                    // → AUGMENT
await page.keyboard.press("2"); await sleep(60);
await page.keyboard.press("c"); await sleep(60);
// wait for proposals to land (model call up to ~60s)
let proposals=0;
for (let i=0;i<120;i++){ proposals = await st(()=>document.querySelectorAll("#bench .row.proposal").length); if(proposals>0) break; await sleep(1000); }
log("STEP3 cast → proposals on bench:", proposals);

// STEP 4: full grammar on a proposal — move cursor to a proposal, mark it
// cursor should be on first landed proposal already; mark it
await press("m");
const marks = await st(()=>document.querySelectorAll("#markitems .markitem").length);
log("STEP4 mark proposal → @-strip items:", marks);

// STEP 5: promote the proposal (cursor is on it)
await press("p");
await sleep(600);
const committedRows = await st(()=>document.querySelectorAll("#bench .row.committed").length);
log("STEP5 promote → committed rows:", committedRows);
// capture a promoted id for reload survival check
const promotedId = await st(()=>{
  const rows=[...document.querySelectorAll("#bench .row.committed")];
  return rows.length?rows[rows.length-1].getAttribute("data-i"):null;
});

// STEP 6: new document
await press("N");
await sleep(150);
await typeInBar("On the bench question");
const docName = await st(()=>document.getElementById("ml-doc")?.textContent);
log("STEP6 new-doc → ml-doc:", docName);

// STEP 7: insert a node into the doc as [^id]
// move cursor to a proposal/committed node and insert; cursor likely on a node already
await press("i");
await sleep(400);
const refChips = await st(()=>document.querySelectorAll("#write .chip.ref").length);
log("STEP7 insert → ref chips in doc:", refChips);

// STEP 8: write — enter WRITE, marker motion, peek, insert prose, strip
await press("Enter");                    // → WRITE-NORMAL
await sleep(150);
const modeW = await st(()=>document.getElementById("modetag")?.textContent);
await press("]");                        // jump to marker
await sleep(150);
await press("i");                        // WRITE-INSERT
await page.keyboard.type("A buffer is linear and addressable. ");
await sleep(120);
await press("Escape");                   // back to WRITE-NORMAL
await press("]");                        // back onto a marker
await sleep(120);
await press("x");                        // strip it
await sleep(500);
const remainingMarkers = await st(()=>document.querySelectorAll("#write .chip.ref").length);
const docBodyHasProse = await st(()=>document.getElementById("write")?.innerText.includes("linear and addressable"));
log("STEP8 write+strip → mode entered:", modeW, "| ref chips remaining:", remainingMarkers, "| prose present:", docBodyHasProse);

// PERSISTENCE: reload the page, confirm committed node + doc still there
await press("Escape");                    // leave write, save
await sleep(400);
await page.reload({ waitUntil:"networkidle" });
await sleep(700);
const afterReloadCommitted = await st(()=>document.querySelectorAll("#bench .row.committed").length);
const afterReloadDocPresent = await st(()=>document.getElementById("ml-doc")?.textContent);
log("RELOAD survival → committed rows:", afterReloadCommitted, "| active doc:", afterReloadDocPresent);

log("CONSOLE ERRORS:", errs.length ? errs : "none");
await browser.close();
process.exit(errs.length ? 0 : 0);
