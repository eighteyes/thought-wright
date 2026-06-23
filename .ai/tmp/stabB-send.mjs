import pw from "/Users/god/projects/ai-jank/thought-wright/.ai/proto/node_modules/playwright-core/index.js";
const { chromium } = pw;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true});
const p=await b.newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message));
await p.goto("http://localhost:8789/",{waitUntil:"networkidle"}); await sleep(400);
const press=async k=>{await p.keyboard.press(k);await sleep(70);};
// make a doc, enter write, write a line, send it to space 3, check it flipped to a backlink chip
await press("Control+n");
await press("N"); await sleep(120); await p.keyboard.type("send test doc"); await p.keyboard.press("Enter"); await sleep(400);
await press("Enter");            // WRITE-NORMAL
await press("i");                // INSERT
await p.keyboard.type("a thought to shunt elsewhere"); await sleep(100);
await press("Escape");           // WRITE-NORMAL
await press(">");                // begin send/indent
await press("3");                // trailing digit = send to space 3
await sleep(400);
const backChips = await p.evaluate(()=>document.querySelectorAll("#write .chip.back").length);
const sendWorks = backChips>0;
console.log("SEND >3 → backlink chips:", backChips, "| send fires & flips to [<N]:", sendWorks);
// also test indent: leading count 2 then >
await press("2"); await press(">"); await sleep(300);
const indented = await p.evaluate(()=>{const e=document.querySelector("#write .wline.cur .indent");return e?e.textContent.length:0;});
console.log("2> indent → indent dots length:", indented, "| indent works:", indented>0);
console.log("ERRORS:", errs.length?errs:"none");
await b.close();
