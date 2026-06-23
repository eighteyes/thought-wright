// server.mjs — tiny local proxy for the Workshop WEB front-end.
// One line: serves the page and routes every Augment verb through the SHARED core's one door (core/verbs.mjs).
// Responsibilities:
//   - GET /           → serve option-c-operator-buffer.html (same-origin, so the page can call the verb)
//   - POST /structure → {verb, inputs, note} → core.structure(...) → {result, results, suggest}
//   - POST /structure/stream → same, but Server-Sent Events: `delta` (live text) then `done` (final proposal)
//   - GET  /usage     → verb usage tally {verb:{fired,kept,discarded}} (the harvest signal); POST /usage {verb,event} records a disposition
//   - GET  /verbs     → the user's custom verb registry [{name, shorthand}] (so the page hydrates its palette)
//   - POST /verbs     → {name, shorthand} → addCustomVerb(...) → persist to the shared registry file
//   - hold all model access server-side; the browser never sees a key. Web + cli + tui now share one core.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { structure, structureStream } from "./core/verbs.mjs";
import { loadCustomVerbs, addCustomVerb } from "./core/custom-verbs.mjs";
import { recordUsage, usageTally } from "./core/usage.mjs";

const PORT = process.env.PORT || 3334;
const HTML = new URL("./web/option-c-operator-buffer.html", import.meta.url);

createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(await readFile(HTML));
    } else if (req.method === "POST" && req.url === "/structure") {
      let body = ""; for await (const c of req) body += c;
      const { verb, inputs, note, knownTags, steer } = JSON.parse(body || "{}");
      recordUsage({ verb: verb || "distill", event: "fire", via: "structure" });
      const data = await structure(verb || "distill", Array.isArray(inputs) ? inputs : [inputs || ""], !!note, Array.isArray(knownTags) ? knownTags : [], steer || "");
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(data));
    } else if (req.method === "POST" && req.url === "/structure/stream") {
      let body = ""; for await (const c of req) body += c;
      const { verb, inputs, note, knownTags, steer } = JSON.parse(body || "{}");
      recordUsage({ verb: verb || "distill", event: "fire", via: "stream" });
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", "connection": "keep-alive" });
      try {
        const data = await structureStream(verb || "distill", Array.isArray(inputs) ? inputs : [inputs || ""], !!note,
          t => res.write(`event: delta\ndata: ${JSON.stringify(t)}\n\n`), Array.isArray(knownTags) ? knownTags : [], steer || "");
        res.write(`event: done\ndata: ${JSON.stringify(data)}\n\n`);
      } catch (e) {
        res.write(`event: error\ndata: ${JSON.stringify({ error: String(e?.message || e) })}\n\n`);
      }
      res.end();
    } else if (req.method === "GET" && req.url === "/usage") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(usageTally()));
    } else if (req.method === "POST" && req.url === "/usage") {
      let body = ""; for await (const c of req) body += c;
      const { verb, event } = JSON.parse(body || "{}");
      if (verb && event) recordUsage({ verb, event });
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
    } else if (req.method === "GET" && req.url === "/verbs") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(loadCustomVerbs()));
    } else if (req.method === "POST" && req.url === "/verbs") {
      let body = ""; for await (const c of req) body += c;
      const { name, shorthand, action } = JSON.parse(body || "{}");
      const verbs = addCustomVerb(name, shorthand, action);
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, verbs }));
    } else {
      res.writeHead(404); res.end("not found");
    }
  } catch (e) {
    const msg = String(e?.message || e);
    const status = msg.includes("session limit") || msg.includes("rate limit") || msg.includes("overloaded") ? 503 : 500;
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: msg }));
  }
}).listen(PORT, () => console.log(`workshop → http://localhost:${PORT}`));
