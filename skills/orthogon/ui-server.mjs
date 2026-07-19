// ui-server.mjs
// Minimal standalone interface for the orthogon prototype.
// Responsibilities:
//   - Serve one static page: weighted-item rows in, geometry card out.
//   - Expose POST /orthogon that runs the orthogon() transform and returns its JSON proposal.
//   - Stay framework-free and independent of the real thought-wright web server.

import { createServer } from "http";
import { orthogon } from "./orthogon.mjs";

const PORT = process.env.PORT || 3355;

const PAGE = `<!doctype html><html><head><meta charset="utf-8">
<title>orthogon</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin:0; font:14px/1.5 ui-monospace,Menlo,monospace; background:#0d0f12; color:#d7dbe0; }
  .wrap { max-width:900px; margin:0 auto; padding:28px 20px 80px; }
  h1 { font-size:16px; letter-spacing:.15em; color:#7fd1c0; font-weight:600; margin:0 0 4px; }
  .sub { color:#6b727c; margin:0 0 24px; font-size:12px; }
  .row { display:flex; gap:8px; margin:6px 0; align-items:center; }
  .row input[type=text] { flex:1; background:#15181d; border:1px solid #262b33; color:#e6e9ee; padding:8px 10px; border-radius:6px; font:inherit; }
  .row input[type=range] { width:120px; accent-color:#7fd1c0; }
  .w { width:34px; text-align:right; color:#9aa2ad; font-size:12px; }
  .row button { background:none; border:none; color:#5a616b; cursor:pointer; font-size:16px; }
  .bar { display:flex; gap:10px; margin:16px 0 8px; align-items:center; }
  .bar button { background:#1c2a27; border:1px solid #2e463f; color:#7fd1c0; padding:9px 16px; border-radius:6px; cursor:pointer; font:inherit; }
  .bar button.ghost { background:none; border:1px solid #262b33; color:#8b929c; }
  .bar label { color:#6b727c; font-size:12px; margin-left:auto; }
  .card { margin-top:22px; border:1px solid #23282f; border-radius:10px; padding:20px; background:#111419; display:none; }
  .card.show { display:block; }
  .short { font-size:15px; color:#e6e9ee; margin:0 0 18px; }
  .field { margin:12px 0; }
  .k { color:#6b727c; font-size:11px; letter-spacing:.1em; text-transform:uppercase; }
  .v { color:#cdd3da; }
  .verdict { display:inline-block; padding:4px 12px; border-radius:20px; font-weight:600; letter-spacing:.05em; margin:14px 0 4px; }
  .arrow { background:#173a2c; color:#61e0a8; }
  .calm  { background:#2a2320; color:#d8a066; }
  .reason { color:#9aa2ad; font-size:13px; }
  ol { margin:8px 0 0; padding-left:20px; } li { margin:4px 0; color:#bcc3cc; }
  .single { color:#7fd1c0; font-style:italic; }
  .pending { opacity:.5; }
</style></head><body><div class="wrap">
  <h1>ORTHOGON</h1>
  <p class="sub">weighted items in — center, orthogonal trajectory, arrow-or-calm out</p>
  <div id="rows"></div>
  <div class="bar">
    <button id="add" class="ghost">+ item</button>
    <button id="go">operate →</button>
    <label><input type="checkbox" id="mock"> mock</label>
  </div>
  <div class="card" id="card"></div>
</div>
<script>
const rows = document.getElementById('rows');
function addRow(text='', w=0.7){
  const d=document.createElement('div'); d.className='row';
  d.innerHTML='<input type="text" placeholder="a thought, or one word" value="'+text.replace(/"/g,'&quot;')+'">'
    +'<input type="range" min="0.1" max="1" step="0.1" value="'+w+'">'
    +'<span class="w">'+w.toFixed(1)+'</span>'
    +'<button title="remove">×</button>';
  const rng=d.querySelector('input[type=range]'), lbl=d.querySelector('.w');
  rng.oninput=()=>lbl.textContent=Number(rng.value).toFixed(1);
  d.querySelector('button').onclick=()=>d.remove();
  rows.appendChild(d);
}
['speed','safety','beauty'].forEach((t,i)=>addRow(t,[0.9,0.8,0.4][i]));
document.getElementById('add').onclick=()=>addRow();
document.getElementById('go').onclick=async()=>{
  const items=[...rows.querySelectorAll('.row')].map(r=>({
    text:r.querySelector('input[type=text]').value.trim(),
    strength:Number(r.querySelector('input[type=range]').value)
  })).filter(x=>x.text);
  if(!items.length) return;
  const card=document.getElementById('card');
  card.className='card show pending'; card.innerHTML='<p class="short">operating…</p>';
  const res=await fetch('/orthogon',{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({items,mock:document.getElementById('mock').checked})}).then(r=>r.json());
  card.className='card show';
  const mult = res.multitude&&res.multitude.length
    ? '<div class="field"><div class="k">multitude · '+res.multitude.length+' open directions</div><ol>'+res.multitude.map(m=>'<li>'+m+'</li>').join('')+'</ol></div>'
    : '<div class="field single">∴ single normal — one clear trajectory (codimension one)</div>';
  card.innerHTML='<p class="short">'+res.short+'</p>'
    +'<div class="field"><div class="k">center</div><div class="v">'+res.center+'</div></div>'
    +'<div class="field"><div class="k">trajectory ⊥</div><div class="v">'+res.trajectory+'</div></div>'
    +'<div class="verdict '+res.verdict+'">'+(res.verdict==='arrow'?'→ ARROW':'· CALM')+'</div>'
    +'<div class="reason">'+res.reason+'</div>'
    +mult;
};
</script></body></html>`;

const server = createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/orthogon") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", async () => {
      try {
        const { items, mock } = JSON.parse(body || "{}");
        const r = await orthogon(items || [], { mock: !!mock });
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify(r));
      } catch (e) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ short: "error: " + e.message, verdict: "calm", multitude: [] }));
      }
    });
    return;
  }
  res.writeHead(200, { "content-type": "text/html" });
  res.end(PAGE);
});

server.listen(PORT, () => console.log(`orthogon UI → http://localhost:${PORT}`));
