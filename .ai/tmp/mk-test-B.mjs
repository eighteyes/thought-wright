// mk-test-B.mjs — deterministic acceptance harness for STAB B (modal-buffer, three-column DOCUMENT|WORKBENCH|QUEUE).
// One line: spawn the stab-B server under WK_MOCK (no model), drive it by keystroke via mk-driver, assert the 7 behaviors, exit nonzero on any FAIL.
// Responsibilities:
//   - Own a dedicated PORT + fresh WK_CORPUS so it never collides with the real-model dev servers
//   - Read the app's REAL state-based focus model (.colfocus column + .row.cur data-i) — NOT activeElement
//   - Assert origin split / accept-survives-reload / insert+write / arrow navigation / single-ws + multi-ws converge by TEXT (ids/dates are nondeterministic)
import { drive } from "/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs";
import { spawn, execSync } from "node:child_process";
import { rmSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const STAB = "/Users/god/projects/ai-jank/thought-wright/.ai/proto-stabs/stab-B";
const PORT = 8899;
const URL = `http://localhost:${PORT}/`;
const CORPUS = "/tmp/wkB-mktest";

// ---- corpus reset (no in-app clear-all; we own this dir) ----
function clearCorpus() {
  try { rmSync(CORPUS, { recursive: true, force: true }); } catch {}
  mkdirSync(CORPUS, { recursive: true });
}

// ---- server lifecycle ----
let srv;
// free the port before starting — a prior crashed run can leave an orphan holding it (EADDRINUSE).
function freePort() {
  try {
    const pids = execSync(`lsof -ti:${PORT} 2>/dev/null || true`).toString().trim();
    if (pids) { execSync(`kill -9 ${pids.split("\n").join(" ")} 2>/dev/null || true`); }
  } catch {}
}
function startServer() {
  freePort();
  return new Promise((res, rej) => {
    srv = spawn("node", ["server.mjs"], {
      cwd: STAB,
      env: { ...process.env, WK_MOCK: "1", PORT: String(PORT), WK_CORPUS: CORPUS },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let ready = false;
    srv.stdout.on("data", d => { if (String(d).includes("workshop substrate") && !ready) { ready = true; res(); } });
    srv.stderr.on("data", d => process.stderr.write("[srv] " + d));
    srv.on("exit", c => { if (!ready) rej(new Error("server exited early code " + c)); });
    setTimeout(() => { if (!ready) rej(new Error("server start timeout")); }, 8000);
  });
}
function stopServer() { try { srv?.kill("SIGTERM"); } catch {} }

// ---- assertion bookkeeping ----
let failed = 0;
function ok(name) { console.log("PASS " + name); }
function bad(name, detail) { console.log("FAIL " + name + " — " + detail); failed++; }
function check(name, cond, detail) { cond ? ok(name) : bad(name, detail || "condition false"); return cond; }

// ---- app state readers (the REAL focus model is state-based, not activeElement) ----
// returns { col: 'document'|'workbench'|'queue'|null, benchCur, queueCur } where *Cur is data-i of .row.cur or null
async function focusState(d) {
  return await d.pg.evaluate(() => {
    const colOf = () => {
      if (document.getElementById("writecol")?.classList.contains("colfocus")) return "document";
      if (document.getElementById("workbenchcol")?.classList.contains("colfocus")) return "workbench";
      if (document.getElementById("queuecol")?.classList.contains("colfocus")) return "queue";
      return null;
    };
    const di = sel => { const r = document.querySelector(sel + " .row.cur"); return r ? Number(r.getAttribute("data-i")) : null; };
    return { col: colOf(), benchCur: di("#bench"), queueCur: di("#queue") };
  });
}
// poll until #queue has at least n rows (augment is async: reload() after the model call)
async function waitQueue(d, n, ms = 4000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const c = await d.pg.evaluate(() => document.querySelectorAll("#queue .row").length);
    if (c >= n) return true;
    await d.wait(60);
  }
  return false;
}
// poll until the #queue contains the expected substring — sound even when stale proposals already sit in the queue
// (a plain row-count wait returns instantly on leftovers and races the async runStructure→reload→re-park cycle).
async function waitQueueText(d, substr, ms = 4000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const q = (await d.visible("#queue")) || "";
    if (q.includes(substr)) return true;
    await d.wait(60);
  }
  return false;
}
// poll until the parked queue cursor (.row.cur, keyed by id post-augment) carries the expected substring.
async function waitQueueCur(d, substr, ms = 4000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const t = await d.pg.evaluate(() => { const r = document.querySelector("#queue .row.cur .body"); return r ? r.innerText : ""; });
    if (t.includes(substr)) return true;
    await d.wait(60);
  }
  return false;
}
async function waitBench(d, n, ms = 4000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const c = await d.pg.evaluate(() => document.querySelectorAll("#bench .row").length);
    if (c >= n) return true;
    await d.wait(60);
  }
  return false;
}
// poll an in-page predicate (fn returns bool) until true or timeout. Avoids fixed-wait flake on async saveDoc round-trips.
async function pollDom(d, fn, ms = 3000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (await d.pg.evaluate(fn)) return true;
    await d.wait(60);
  }
  return false;
}
const colText = async (d, sel) => (await d.visible(sel)) || "";
const benchText = d => colText(d, "#bench");
const queueText = d => colText(d, "#queue");

// add a HUMAN note (lands committed in the WORKBENCH). Assumes HUMAN mode, no input bar open.
async function note(d, text) {
  await d.press("n", 200);            // open note input
  await d.type(text, 120);
  await d.press("Enter", 350);        // commit → POST /nodes → reload
  await waitBench(d, 1);
}
// cross into AUGMENT and fire a verb key
async function augment(d, key, waitMs = 300) {
  await d.press("Space", 120);        // HUMAN → AUGMENT
  await d.press(key, waitMs);         // fire verb (async; returns to HUMAN)
}
// clear all marks (HUMAN 'C')
async function clearMarks(d) { await d.press("C", 200); }
// mark the workbench-cursor node and CONFIRM the mark count went up (deterministic — no silent miss).
async function markCur(d) {
  const before = await d.pg.evaluate(() => fetch("/marks").then(r => r.json()).then(j => (j.marks || []).length));
  await d.press("m", 150);
  await pollDom(d, b => true, 0); // yield
  const after = await pollMarkCount(d, before + 1);
  return after;
}
async function pollMarkCount(d, target, ms = 2000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const c = await d.pg.evaluate(() => fetch("/marks").then(r => r.json()).then(j => (j.marks || []).length));
    if (c >= target) return c;
    await d.wait(50);
  }
  return await d.pg.evaluate(() => fetch("/marks").then(r => r.json()).then(j => (j.marks || []).length));
}
// reset to a clean, independent phase: fresh corpus on disk + fresh page (clears localStorage view pointers + marks.json).
// Returns a NEW driver handle (caller must reassign). Eliminates order-coupling between phases — each phase is hermetic.
async function resetPhase(d) {
  try { await d.close(); } catch {}
  clearCorpus();
  return await drive(URL, { headless: true });
}

// ============================== TESTS ==============================
async function main() {
  clearCorpus();
  await startServer();
  let d = await drive(URL, { headless: true });

  try {
    // ---------- 1. LAYOUT: three columns render ----------
    {
      const labels = await d.pg.evaluate(() => ({
        doc: document.querySelector("#writecol .colhead")?.innerText || "",
        wb: document.querySelector("#workbenchcol .colhead")?.innerText || "",
        q: document.querySelector("#queuecol .colhead")?.innerText || "",
        // left-to-right DOM order of the three columns
        order: [...document.querySelectorAll("#main > .col")].map(c => c.id),
      }));
      const layoutOk =
        /document/i.test(labels.doc) &&
        /workbench/i.test(labels.wb) &&
        /queue/i.test(labels.q) &&
        labels.order.join(",") === "writecol,workbenchcol,queuecol";
      check("1 LAYOUT three columns DOCUMENT|WORKBENCH|QUEUE", layoutOk,
        `doc="${labels.doc}" wb="${labels.wb}" q="${labels.q}" order=${labels.order}`);
    }

    // ---------- 2. ORIGIN SPLIT: human note → workbench; model fork → queue ----------
    {
      await note(d, "human seed alpha");
      const wb = await benchText(d);
      check("2a ORIGIN human note lands in WORKBENCH (middle)", wb.includes("human seed alpha"),
        `bench="${wb.slice(0, 120)}"`);
      // focus the workbench node and fork it → output must land in the QUEUE (right) with MOCK text
      // cursor is already on the new node (doNote parks there). fire fork.
      await augment(d, "f");
      const queued = await waitQueue(d, 1);
      const q = await queueText(d);
      check("2b ORIGIN model fork lands MOCK output in QUEUE (right)",
        queued && q.includes("MOCK framing 1 — human seed alpha"),
        `queue="${q.slice(0, 160)}"`);
      // and it did NOT leak into the workbench column
      const wb2 = await benchText(d);
      check("2c ORIGIN model output NOT in workbench", !wb2.includes("MOCK framing"),
        `bench="${wb2.slice(0, 120)}"`);
    }

    // ---------- 5. ARROWS / NAVIGATION (assert focus state actually moves) ----------
    // Do this before ACCEPT so the queue (3 fork proposals) and workbench (1 node) both have rows.
    {
      // ensure we start in workbench column on a known row
      // move focus to workbench via Left from wherever we are, then assert crossings.
      // Seed a 2nd workbench node so up/down has somewhere to go.
      // (focus is in queue after the fork; press Left to reach workbench)
      await d.press("ArrowLeft", 150); // queue → workbench
      let s0 = await focusState(d);
      // add a 2nd workbench node so ↑/↓ can move within the column
      await note(d, "human seed beta");
      // doNote parks cursor on the new node in workbench; capture baseline
      let before = await focusState(d);

      // ↑ within workbench column should change the bench cursor data-i
      await d.press("ArrowUp", 150);
      let afterUp = await focusState(d);
      check("5a ARROW ↑ moves cursor within workbench column",
        afterUp.col === "workbench" && afterUp.benchCur !== before.benchCur,
        `before=${before.benchCur} after=${afterUp.benchCur} col=${afterUp.col}`);

      // ↓ moves it back down
      let beforeDown = await focusState(d);
      await d.press("ArrowDown", 150);
      let afterDown = await focusState(d);
      check("5b ARROW ↓ moves cursor within workbench column",
        afterDown.benchCur !== beforeDown.benchCur,
        `before=${beforeDown.benchCur} after=${afterDown.benchCur}`);

      // → crosses workbench → queue (column focus changes)
      let beforeRight = await focusState(d);
      await d.press("ArrowRight", 150);
      let afterRight = await focusState(d);
      check("5c ARROW → crosses column workbench→queue",
        beforeRight.col === "workbench" && afterRight.col === "queue",
        `before=${beforeRight.col} after=${afterRight.col}`);

      // ← crosses back queue → workbench (and further to document)
      let beforeLeft = await focusState(d);
      await d.press("ArrowLeft", 150);
      let afterLeft = await focusState(d);
      check("5d ARROW ← crosses column queue→workbench",
        beforeLeft.col === "queue" && afterLeft.col === "workbench",
        `before=${beforeLeft.col} after=${afterLeft.col}`);

      // ↑/↓ within the QUEUE column (3 fork proposals) — cross right first
      await d.press("ArrowRight", 150); // → queue
      let qBefore = await focusState(d);
      await d.press("ArrowDown", 150);
      let qAfter = await focusState(d);
      check("5e ARROW ↓ moves cursor within queue column",
        qAfter.col === "queue" && qAfter.queueCur !== qBefore.queueCur,
        `before=${qBefore.queueCur} after=${qAfter.queueCur} col=${qAfter.col}`);
    }

    // ---------- 3. ACCEPT: ENTER on a queue item → workbench, survives reload ----------
    {
      // focus is in queue (from 5e). park on the first queue item.
      await d.press("ArrowUp", 120);
      await d.press("ArrowUp", 120); // climb to top (data-i 0)
      const fs = await focusState(d);
      // capture the text of the focused queue item
      const focusedText = await d.pg.evaluate(() => {
        const r = document.querySelector("#queue .row.cur .body");
        return r ? r.innerText : "";
      });
      const beforeBench = await benchText(d);
      const accepted = focusedText.replace(/\s+fork.*$/, "").trim(); // strip badge/srcref noise
      await d.press("Enter", 400);   // accept → promote → reload, focus moves to workbench
      await d.wait(300);
      const afterBench = await benchText(d);
      const movedToWb = afterBench.includes("MOCK framing") && !beforeBench.includes("MOCK framing");
      check("3a ACCEPT ENTER moves queue item → workbench", movedToWb,
        `benchBefore="${beforeBench.slice(0,80)}" benchAfter="${afterBench.slice(0,120)}"`);

      // reload (fresh drive) → the accepted (committed) node still in workbench
      await d.close();
      d = await drive(URL, { headless: true });
      await waitBench(d, 1);
      const reloadBench = await benchText(d);
      check("3b ACCEPT survives reload (committed persists in workbench)",
        reloadBench.includes("MOCK framing"),
        `bench after reload="${reloadBench.slice(0,160)}"`);
    }

    // ---------- 4. INSERT + WRITE: insert workbench node → [^ref] in document; write; strip ----------
    {
      // mint a document (N), then focus a workbench node, insert it (i), then write prose, then strip the marker.
      await d.press("N", 200);                 // newDoc input
      await d.type("test doc", 120);
      await d.press("Enter", 350);
      await waitBench(d, 1);
      // focus workbench column, park on first node
      // (after reload col defaults to workbench, cursor 0)
      let fs = await focusState(d);
      if (fs.col !== "workbench") { await d.press("ArrowLeft", 120); await d.press("ArrowRight", 120); }
      // insert the focused workbench node into the doc → [^id] marker appears in DOCUMENT
      await d.press("i", 350);
      await d.wait(200);
      const docHasRef = await d.pg.evaluate(() => {
        // a ref chip renders as span.chip.ref inside #write
        return !!document.querySelector("#write .chip.ref");
      });
      check("4a INSERT projects [^ref] marker into DOCUMENT", docHasRef,
        "no .chip.ref found in #write");

      // enter write mode on the document, type prose, then strip the marker with x
      // focus document column
      await d.press("ArrowLeft", 120); // workbench → document
      let dfs = await focusState(d);
      check("4b focus reaches DOCUMENT column", dfs.col === "document", `col=${dfs.col}`);
      await d.press("Enter", 200);     // document column ENTER → enterWrite (WRITE-NORMAL)
      await d.press("i", 150);         // INSERT submode
      await d.type("my own prose here", 150);
      await d.press("Escape", 150);    // back to WRITE-NORMAL
      const proseOk = await d.pg.evaluate(() => document.querySelector("#write")?.innerText.includes("my own prose here"));
      check("4c WRITE prose appears in document buffer", !!proseOk, "prose not found in #write");

      // strip the marker: ] to land on a marker chip (poll until it's current), then x to strip (poll until gone).
      await d.press("]", 200);
      const onChip = await pollDom(d, () => !!document.querySelector("#write .chip.ref.cur"));
      check("4d-pre marker motion ] lands on the [^ref] chip", onChip, "no .chip.ref.cur after ]");
      await d.press("x", 200);
      const refGone = await pollDom(d, () => !document.querySelector("#write .chip.ref"));
      const proseRemains = await d.pg.evaluate(() => document.querySelector("#write")?.innerText.includes("my own prose here"));
      check("4d STRIP removes the [^ref] marker (prose remains)", refGone && !!proseRemains,
        `refGone=${refGone} proseRemains=${proseRemains}`);
      // leave write mode
      await d.press("Escape", 150);
    }

    // ---------- 6. CONVERGE SINGLE-WS: clear → add 2 → mark both → merge → proposal; repeat clean ----------
    // HERMETIC PHASE: fresh corpus + fresh page so prior steps' proposals/marks can't contaminate the wait/assert.
    {
      d = await resetPhase(d);
      await d.press("Escape", 120);
      // PAIR ONE — note 2 seeds (each parks the cursor on itself), mark both, adjudicate → QUEUE
      await note(d, "P1-left converge first");
      await markCur(d);
      await note(d, "P1-right converge first");
      await markCur(d);
      await augment(d, "a", 200);
      const got1 = await waitQueueText(d, "MOCK crux: P1-left converge first");
      const q1 = await queueText(d);
      check("6a CONVERGE single-ws pair-one merge → proposal in QUEUE",
        got1,
        `queue="${q1.slice(0,180)}"`);

      // CLEAR marks (deliberate human gesture) so the 2nd pair is its own clean pair (no contamination)
      await clearMarks(d);
      // focus back to workbench (augment parked focus in queue)
      let fs = await focusState(d);
      while (fs.col !== "workbench") { await d.press("ArrowLeft", 100); fs = await focusState(d); if (fs.col === "document") { await d.press("ArrowRight", 100); fs = await focusState(d); break; } }
      // PAIR TWO
      await note(d, "P2-left converge second");
      await markCur(d);
      await note(d, "P2-right converge second");
      await markCur(d);
      await augment(d, "a", 200);
      // wait until the PARKED cursor proposal (keyed by id) is pair-two's crux — sound even with pair-one still queued.
      const got2 = await waitQueueCur(d, "MOCK crux: P2-left converge second");
      const newProp2 = await d.pg.evaluate(() => { const r = document.querySelector("#queue .row.cur .body"); return r ? r.innerText : ""; });
      const pair2Clean = got2 && !newProp2.includes("P1-left");
      check("6b CONVERGE single-ws pair-two is its own pair (no contamination from pair-one)",
        pair2Clean,
        `new proposal="${newProp2.slice(0,180)}"`);
    }

    // ---------- 7. CONVERGE MULTI-WS (the confirmed contamination bug class) ----------
    // HERMETIC PHASE: fresh corpus + fresh page.
    {
      d = await resetPhase(d);
      await d.press("Escape", 120);

      // WORKSPACE ONE: mark 2 fresh nodes, merge (proposal appears in WS1 queue)
      await note(d, "WS1-alpha contamination");
      await markCur(d);
      await note(d, "WS1-beta contamination");
      await markCur(d);
      await augment(d, "a", 200);
      const ws1got = await waitQueueText(d, "MOCK crux: WS1-alpha contamination");
      const ws1q = await queueText(d);
      check("7a MULTI-WS workspace-one merge → proposal in WS1 queue",
        ws1got,
        `ws1 queue="${ws1q.slice(0,180)}"`);

      // SWITCH to WORKSPACE TWO (Ctrl-2), mark 2 FRESH nodes, merge.
      await d.press("Control+2", 300); // switchSpace(2) — clears cursor, NOT marks (marks are a global sidecar)
      // WS2 queue must start empty (WS1 proposal lives in space 1, must NOT be visible here)
      const ws2qEmptyBefore = await queueText(d);
      await note(d, "WS2-gamma distinct");
      await markCur(d);
      await note(d, "WS2-delta distinct");
      await markCur(d);
      await augment(d, "a", 200);
      // wait for the WS2-OWN proposal under the parked cursor. With the contamination bug, the gist would be
      // WS1 text (inputs[0]=WS1-alpha, the first global mark) — so this wait would TIME OUT and the assert RED.
      const ws2got = await waitQueueCur(d, "MOCK crux: WS2-gamma distinct");
      const newPropWS2 = await d.pg.evaluate(() => { const r = document.querySelector("#queue .row.cur .body"); return r ? r.innerText : ""; });
      const gistIsWS2 = newPropWS2.includes("MOCK crux: WS2-gamma distinct");
      const noWS1Leak = !newPropWS2.includes("WS1-alpha") && !newPropWS2.includes("WS1-beta");
      check("7b MULTI-WS workspace-two merge proposal appears in WS2 VISIBLE queue",
        newPropWS2.length > 0 && ws2qEmptyBefore.indexOf("WS1-alpha") === -1,
        `ws2 new proposal="${newPropWS2.slice(0,180)}" ws2-before="${ws2qEmptyBefore.slice(0,80)}"`);
      check("7c MULTI-WS WS2 proposal is WS2's OWN pair (no WS1 contamination, not misrouted)",
        ws2got && gistIsWS2 && noWS1Leak,
        `ws2 new proposal="${newPropWS2.slice(0,220)}" (expected gist 'WS2-gamma distinct', no WS1 leak)`);
    }
  } catch (e) {
    bad("HARNESS", "threw: " + (e?.stack || e));
  } finally {
    try { await d.close(); } catch {}
    stopServer();
  }

  console.log("\n" + (failed ? `FAILED ${failed} assertion(s)` : "ALL ASSERTIONS GREEN"));
  process.exit(failed ? 1 : 0);
}

main();
