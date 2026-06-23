// server.mjs — the SHARED SUBSTRATE: local HTTP server every Workshop front-end codes against.
// One line: serves the page, routes the one model door (core/verbs.mjs), and exposes the corpus file layer (core/corpus.mjs) over HTTP.
// Responsibilities:
//   - GET /                → serve workshop-A.html (same-origin, so the page can call the verb)
//   - POST /structure      → {verb, inputs[], note?} → core.structure(verb, inputs) → {short, sections, results, suggest}  (note: 3rd arg is a no-op in core today — see SUBSTRATE-API.md)
//   - POST /predict        → {text} → core.predict(text) → [{verb, why, mnemonic}]  (OFFERS only; never acts)
//   - Corpus-HTTP API over core/corpus.mjs REAL functions only — list/read/relations/create-ephemeral/promote/discard/mark
//   - Hold all model access server-side; the browser never sees a key. Web + cli + tui share one core + one substrate contract.
//   - PORT env selects the port; WK_CORPUS env (read live by corpus.mjs) selects the corpus dir.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { structure, predict, VERBS } from "./core/verbs.mjs";
import * as C from "./core/corpus.mjs";

const PORT = process.env.PORT || 8787;
const HTML = new URL("./workshop-A.html", import.meta.url);

// ---- helpers ----
const json = (res, code, data) => {
  res.writeHead(code, { "content-type": "application/json" });
  res.end(JSON.stringify(data));
};
async function readBody(req) {
  let body = ""; for await (const c of req) body += c;
  return body ? JSON.parse(body) : {};
}
// a node is a real corpus object; expose its fields faithfully (drop the absolute file path).
const nodeView = n => n && ({
  id: n.id, label: n.label, kind: n.kind, status: n.status, schema: n.schema,
  parent: n.parent, parents: n.parents, siblingOrder: n.siblingOrder, created: n.created, bare: n.bare,
});

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const path = url.pathname;
    const { method } = req;

    // ---- page ----
    if (method === "GET" && path === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(await readFile(HTML));
    }

    // ---- favicon: empty 204 so the browser's automatic favicon request doesn't hit the 404 catch-all ----
    if (method === "GET" && path === "/favicon.ico") {
      res.writeHead(204);
      return res.end();
    }

    // ---- the one model door ----
    // structure() signature is (verb, inputs) — `note` is accepted in the body for forward-compat but is a NO-OP in core today.
    if (method === "POST" && path === "/structure") {
      const { verb, inputs, note } = await readBody(req);
      const arr = Array.isArray(inputs) ? inputs : [inputs || ""];
      const data = await structure(verb || "distill", arr, !!note);
      return json(res, 200, data); // {short, sections, results, suggest}
    }

    // ---- the prediction bridge (offers only) ----
    if (method === "POST" && path === "/predict") {
      const { text } = await readBody(req);
      const moves = await predict(String(text || ""));
      return json(res, 200, { moves });
    }

    // ---- the shared mnemonic table (so front-ends don't hardcode verbs) ----
    if (method === "GET" && path === "/verbs") {
      return json(res, 200, { verbs: VERBS });
    }

    // ---- corpus: list ----
    // GET /nodes                  → all nodes
    // GET /nodes?status=proposal  → filter by status (proposal == the ephemeral/bench layer)
    // GET /nodes?near=text        → label substring search (corpus.near)
    if (method === "GET" && path === "/nodes") {
      const status = url.searchParams.get("status");
      const nearQ = url.searchParams.get("near");
      let ns = nearQ != null ? C.near(nearQ) : C.allNodes();
      if (status) ns = ns.filter(n => n.status === status);
      return json(res, 200, ns.map(nodeView));
    }
    // GET /inbox  → all status:proposal nodes (the bench/queue of ephemeral offers awaiting disposition)
    if (method === "GET" && path === "/inbox") {
      return json(res, 200, C.inbox().map(nodeView));
    }

    // ---- corpus: read one (by id or prefix; corpus.resolveNode does the fuzzy match) ----
    // GET /nodes/:id
    let m;
    if (method === "GET" && (m = path.match(/^\/nodes\/([^/]+)$/))) {
      const n = C.resolveNode(decodeURIComponent(m[1]));
      return n ? json(res, 200, nodeView(n)) : json(res, 404, { error: `no node: ${m[1]}` });
    }

    // ---- corpus: relations ----
    // GET /nodes/:id/kids · /parents · /siblings
    if (method === "GET" && (m = path.match(/^\/nodes\/([^/]+)\/(kids|parents|siblings)$/))) {
      const id = decodeURIComponent(m[1]);
      const rel = m[2];
      const node = C.resolveNode(id);
      if (!node) return json(res, 404, { error: `no node: ${id}` });
      const out = rel === "kids" ? C.kids(node.id)
                : rel === "parents" ? C.parentsOf(node.id)
                : C.siblings(node.id);
      return json(res, 200, out.map(nodeView));
    }

    // ---- corpus: author a committed node (hand-engine note) ----
    // POST /nodes {label, parent?, kind?, status?}
    if (method === "POST" && path === "/nodes") {
      const { label, parent, kind, status } = await readBody(req);
      if (!label) return json(res, 400, { error: "label required" });
      const n = C.addNode({ label, parent, kind, status });
      return json(res, 200, nodeView(n));
    }

    // ---- corpus: create-ephemeral (the machine offer; ALWAYS a new proposal file) ----
    // POST /proposals {label, parents?[], kind?, schema?}
    if (method === "POST" && path === "/proposals") {
      const { label, parents, kind, schema } = await readBody(req);
      if (!label) return json(res, 400, { error: "label required" });
      const n = C.writeProposal({
        label,
        parents: Array.isArray(parents) ? parents : (parents ? [parents] : []),
        kind, schema,
      });
      return json(res, 200, nodeView(n));
    }

    // ---- corpus: promote (strike — the only proposal → committed path) ----
    // POST /nodes/:id/promote
    if (method === "POST" && (m = path.match(/^\/nodes\/([^/]+)\/promote$/))) {
      const n = C.strike(decodeURIComponent(m[1]));
      return json(res, 200, nodeView(n));
    }

    // ---- corpus: demote (unstrike — the deliberate inverse of promote: committed → proposal in place) ----
    // POST /nodes/:id/demote   (human-invoked only; symmetric with promote)
    if (method === "POST" && (m = path.match(/^\/nodes\/([^/]+)\/demote$/))) {
      const n = C.unstrike(decodeURIComponent(m[1]));
      return json(res, 200, nodeView(n));
    }

    // ---- corpus: edit a node's label (hand-engine; mutates in place) ----
    // POST /nodes/:id/label {label}
    if (method === "POST" && (m = path.match(/^\/nodes\/([^/]+)\/label$/))) {
      const { label } = await readBody(req);
      if (label == null) return json(res, 400, { error: "label required" });
      const n = C.editLabel(decodeURIComponent(m[1]), label);
      return json(res, 200, nodeView(n));
    }

    // ---- corpus: discard (trash to .wk/trash — recoverable, never rm) ----
    // POST /nodes/:id/discard  (also accept DELETE /nodes/:id)
    if ((method === "POST" && (m = path.match(/^\/nodes\/([^/]+)\/discard$/))) ||
        (method === "DELETE" && (m = path.match(/^\/nodes\/([^/]+)$/)))) {
      const n = C.discard(decodeURIComponent(m[1]));
      return json(res, 200, { discarded: n.id });
    }

    // ---- corpus: marks (the working set / composition operand; lives in .wk sidecar) ----
    if (method === "GET" && path === "/marks") {
      return json(res, 200, { marks: C.marks() });
    }
    // POST /marks/:id  → toggle a mark, returns the full set
    if (method === "POST" && (m = path.match(/^\/marks\/([^/]+)$/))) {
      return json(res, 200, { marks: C.mark(decodeURIComponent(m[1])) });
    }
    // DELETE /marks  → clear the set
    if (method === "DELETE" && path === "/marks") {
      C.clearMarks();
      return json(res, 200, { marks: [] });
    }

    return json(res, 404, { error: "not found" });
  } catch (e) {
    return json(res, 500, { error: String(e?.message || e) });
  }
}).listen(PORT, () => console.log(`workshop substrate → http://localhost:${PORT}  (corpus: ${C.corpusDir()})`));
