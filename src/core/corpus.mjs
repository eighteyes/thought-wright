// corpus.mjs — the file layer: thought-as-files the user owns, shared by cli + tui.
// One line: one node = one markdown file (frontmatter edges + body); the graph IS the directory.
// Responsibilities:
//   - Read/write nodes as <slug>.md with minimal frontmatter (id, parent, parents[], siblingOrder, kind, status, schema)
//   - Spaces: space 1 = root corpus dir, space N = root/sN/; global sidecar at root/.wk/
//   - Auto-mint: a bare frontmatter-less .md is a valid orphan node (no tidy-gate, inviolate #2)
//   - Navigate by relation: kids / parents / siblings (unified: forked + authored share one parent) / near
//   - Ephemeral layer: verb outputs land as status:ephemeral in .wk/bench-N.json; never touch disk as .md
//   - writeProposal ALWAYS lands status:'proposal' as a NEW file (never mutates); strike = only path to committed
//   - promoteEphemeral: ephemeral → committed subnode; discardEphemeral: evaporates (no file, no trash)
//   - discard committed = trash to .wk/trash (recoverable, never rm); the .wk/ sidecar is the ONLY machine-writable area
//   - Hoist: view op — focus stack in .wk/hoist.json; filter ls to subtree; pop restores
//   - Focus: current pointed node in .wk/focus.json; note uses it to parent children
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, renameSync, statSync } from "node:fs";
import { join, resolve, basename } from "node:path";

// ---- directories ----
export const rootDir     = () => resolve(process.env.WK_CORPUS || "corpus");
export const globalMetaDir = () => { const d = join(rootDir(), ".wk"); ensureDir(d); return d; };
// space 1 = root (legacy compat); space N = root/sN/
export const currentSpace = () => { try { return readFileSync(join(globalMetaDir(), "space"), "utf8").trim() || "1"; } catch { return "1"; } };
export const setSpace     = n  => { writeFileSync(join(globalMetaDir(), "space"), String(n)); };
export const listSpaces   = () => {
  const sp = ["1"];
  try { readdirSync(rootDir()).filter(f => /^s\d+$/.test(f) && statSync(join(rootDir(), f)).isDirectory()).map(f => f.slice(1)).forEach(n => sp.push(n)); } catch {}
  return sp;
};
export const nextSpace    = () => String(Math.max(...listSpaces().map(Number)) + 1);
export const corpusDir    = () => {
  const s = currentSpace();
  if (s === "1") return rootDir();
  const d = join(rootDir(), `s${s}`); ensureDir(d); return d;
};
// single exported metaDir = always global (marks + bench span spaces)
export const metaDir = () => globalMetaDir();

const ensureDir = d => { if (!existsSync(d)) mkdirSync(d, { recursive: true }); };

const slugify = s => (s || "node").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").split("-").slice(0, 4).join("-") || "node";
const nonce   = () => Math.random().toString(36).slice(2, 6);
export const mintId = label => `${slugify(label)}-${nonce()}`;

// ---- frontmatter (minimal YAML subset: strings, numbers, inline [a, b] arrays) ----
function parseFront(raw) {
  if (!raw.startsWith("---")) return { meta: {}, body: raw.trim(), bare: true };
  const end = raw.indexOf("\n---", 3);
  if (end === -1) return { meta: {}, body: raw.trim(), bare: true };
  const head = raw.slice(3, end).trim(), body = raw.slice(end + 4).replace(/^\s*\n/, "").trim();
  const meta = {};
  for (const line of head.split("\n")) {
    const m = line.match(/^([\w-]+):\s*(.*)$/); if (!m) continue;
    let v = m[2].trim();
    if (v.startsWith("[") && v.endsWith("]")) v = v.slice(1, -1).split(",").map(x => x.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
    else if (v !== "" && !isNaN(Number(v))) v = Number(v);
    else v = v.replace(/^["']|["']$/g, "");
    meta[m[1]] = v;
  }
  return { meta, body, bare: false };
}
function serialize(node) {
  const order = ["id", "kind", "status", "schema", "parent", "parents", "siblingOrder", "created"];
  const lines = order.filter(k => node[k] !== undefined && node[k] !== "").map(k => {
    const v = node[k];
    return `${k}: ${Array.isArray(v) ? `[${v.join(", ")}]` : v}`;
  });
  return `---\n${lines.join("\n")}\n---\n\n${(node.label || "").trim()}\n`;
}

// ---- read ----
function fileFor(id) { return join(corpusDir(), `${id}.md`); }
function nodeFromFile(file) {
  const raw = readFileSync(file, "utf8");
  const { meta, body, bare } = parseFront(raw);
  const id = meta.id || basename(file, ".md");
  return {
    id, file, label: body,
    kind: meta.kind || "note",
    status: meta.status || "committed",
    schema: meta.schema,
    parent: meta.parent,
    parents: Array.isArray(meta.parents) ? meta.parents : (meta.parents ? [meta.parents] : (meta.parent ? [meta.parent] : [])),
    siblingOrder: typeof meta.siblingOrder === "number" ? meta.siblingOrder : 0,
    created: meta.created,
    bare,
  };
}
export function allNodes() {
  const dir = corpusDir(); if (!existsSync(dir)) return [];
  // exclude space subdirs (sN/) and .wk/ — only pick up .md files
  return readdirSync(dir)
    .filter(f => f.endsWith(".md"))
    .map(f => nodeFromFile(join(dir, f)));
}
export function resolveNode(idOrPrefix) {
  if (!idOrPrefix) return null;
  const all = allNodes();
  return all.find(n => n.id === idOrPrefix)
    || all.find(n => n.id.startsWith(idOrPrefix))
    || all.find(n => n.id.includes(idOrPrefix))
    || null;
}
export const readNode = id => { const n = resolveNode(id); if (!n) throw new Error(`no node: ${id}`); return n; };

// resolveAny: try current corpus, then ephemeral bench, then other spaces (for cross-space marks)
export function resolveAny(id) {
  const n = resolveNode(id); if (n) return n;
  const e = readEphemeral(id); if (e) return e;
  // cross-space search — marks survive space switches
  const cur = currentSpace();
  for (const s of listSpaces()) {
    if (s === cur) continue;
    setSpace(s);
    const found = resolveNode(id);
    setSpace(cur);
    if (found) return found;
  }
  throw new Error(`no node or ephemeral: ${id}`);
}

// ---- relations ----
export const kids     = id  => allNodes().filter(n => (n.parent === id) || n.parents.includes(id)).sort((a, b) => a.siblingOrder - b.siblingOrder);
export const parentsOf = id => { const n = resolveNode(id); return n ? n.parents.map(resolveNode).filter(Boolean) : []; };
export const siblings  = id => { const n = resolveNode(id); if (!n || !n.parent) return n ? [n] : []; return kids(n.parent); };
export const near      = q  => { const t = (q || "").toLowerCase(); return allNodes().filter(n => n.label.toLowerCase().includes(t)); };
export const inbox     = () => allNodes().filter(n => n.status === "proposal");

// subtree helper (used for hoist filtering in wk.mjs)
export function subtreeIds(rootId) {
  const seen = new Set(); const queue = [rootId];
  while (queue.length) {
    const cur = queue.shift(); if (seen.has(cur)) continue;
    seen.add(cur); kids(cur).forEach(k => queue.push(k.id));
  }
  return seen;
}

// compile (projection): depth-first tree-walk of a subtree → markdown prose. PURE READ, no model.
// depth → heading level · internal node = section heading (first line) · leaf = the user's fragment verbatim.
// The output is a substring-composition of node bodies (only '#'/newlines synthesized) — provably the
// user's own text. Returns { markdown, fragments }: fragments = the ordered prose blocks stitch operates on.
export function compileSubtree(rootId, { all = false } = {}) {
  const root = resolveNode(rootId);
  if (!root) throw new Error(`no node: ${rootId}`);
  const keep = n => all || n.status === "committed";
  const fragments = [], blocks = [];
  const walk = (node, depth) => {
    if (!keep(node)) return;
    const body = (node.label || "").trim();
    const children = kids(node.id).filter(keep);
    if (children.length) {
      // internal node → section: first line = heading, remainder = prose
      const nl = body.indexOf("\n");
      const head = (nl === -1 ? body : body.slice(0, nl)).replace(/^#+\s*/, "").trim();
      const rest = nl === -1 ? "" : body.slice(nl + 1).trim();
      if (head) blocks.push(`${"#".repeat(Math.min(depth + 1, 6))} ${head}`);
      if (rest) { blocks.push(rest); fragments.push(rest); }
    } else if (body) {
      // leaf → the user's fragment, verbatim
      blocks.push(body); fragments.push(body);
    }
    children.forEach(c => walk(c, depth + 1));
  };
  walk(root, 0);
  return { markdown: blocks.join("\n\n") + "\n", fragments };
}

// ---- write ----
function persist(node) { ensureDir(corpusDir()); node.file = fileFor(node.id); writeFileSync(node.file, serialize(node)); return node; }

export function addNode({ label, parent, kind = "note", status = "committed" }) {
  const node = { id: mintId(label), label, kind, status, created: new Date().toISOString().slice(0, 10) };
  if (parent) { node.parent = parent; node.parents = [parent]; node.siblingOrder = kids(parent).length; }
  return persist(node);
}
// machine offer: ALWAYS a proposal, ALWAYS a new file, NEVER mutates.
export function writeProposal({ label, parents = [], kind = "merge", schema }) {
  const parent = parents[0];
  const node = { id: mintId(`${schema || kind}-${label}`), label, kind, status: "proposal", schema, created: new Date().toISOString().slice(0, 10) };
  if (parents.length) node.parents = parents;
  if (parent) { node.parent = parent; node.siblingOrder = kids(parent).length; }
  return persist(node);
}
export function strike(id) {
  const n = readNode(id);
  if (n.status !== "proposal") throw new Error(`${n.id} is not a proposal`);
  n.status = "committed"; return persist(n);
}
export function editLabel(id, label) { const n = readNode(id); n.label = label; return persist(n); }
export function discard(id) {
  const n = readNode(id); const trash = join(globalMetaDir(), "trash"); ensureDir(trash);
  renameSync(n.file, join(trash, `${n.id}.md`)); return n;
}

// ---- ephemeral layer (bench — per space, lives in .wk/bench-N.json) ----
const benchFile = () => join(globalMetaDir(), `bench-${currentSpace()}.json`);
export const allEphemerals  = () => { try { return JSON.parse(readFileSync(benchFile(), "utf8")); } catch { return []; } };
export const ephemeralsFor  = nodeId => allEphemerals().filter(e => e.parents && e.parents.includes(nodeId));
function saveBench(items) { writeFileSync(benchFile(), JSON.stringify(items, null, 2)); }

export function writeEphemeral({ label, parents = [], kind = "note", schema }) {
  const id = `eph-${nonce()}${nonce()}`;
  const item = { id, label, kind, schema, status: "ephemeral", parents, created: new Date().toISOString().slice(0, 10) };
  const bench = allEphemerals(); bench.push(item); saveBench(bench);
  return item;
}
export function readEphemeral(id) {
  return allEphemerals().find(e => e.id === id || e.id.startsWith(id)) || null;
}
export function promoteEphemeral(id) {
  const bench = allEphemerals();
  const idx = bench.findIndex(e => e.id === id || e.id.startsWith(id));
  if (idx === -1) throw new Error(`no ephemeral: ${id}`);
  const [e] = bench.splice(idx, 1); saveBench(bench);
  const parent = e.parents && e.parents[0];
  return addNode({ label: e.label, parent, kind: e.kind || "note" });
}
export function discardEphemeral(id) {
  const bench = allEphemerals();
  const idx = bench.findIndex(e => e.id === id || e.id.startsWith(id));
  if (idx === -1) throw new Error(`no ephemeral: ${id}`);
  const [e] = bench.splice(idx, 1); saveBench(bench);
  return e; // evaporated — no file, no trash
}

// ---- hoist (focus stack — view op, not a kind) ----
const hoistFile = () => join(globalMetaDir(), "hoist.json");
export const getHoist  = () => { try { return JSON.parse(readFileSync(hoistFile(), "utf8")); } catch { return []; } };
export function pushHoist(id) { const h = getHoist(); h.push(id); writeFileSync(hoistFile(), JSON.stringify(h)); return h; }
export function popHoist()    { const h = getHoist(); const p = h.pop(); writeFileSync(hoistFile(), JSON.stringify(h)); return p; }
export function clearHoist()  { writeFileSync(hoistFile(), "[]"); }

// ---- focus (current pointed node) ----
const focusFile = () => join(globalMetaDir(), "focus.json");
export const getFocus  = () => { try { return JSON.parse(readFileSync(focusFile(), "utf8")); } catch { return null; } };
export function setFocus(id)  { writeFileSync(focusFile(), JSON.stringify(id)); return id; }
export function clearFocus()  { writeFileSync(focusFile(), "null"); }

// ---- document (big note — kind:"document", attached to a space) ----
const activeDocFile = () => join(globalMetaDir(), `active-doc-${currentSpace()}.json`);
export const getActiveDoc = () => { try { return JSON.parse(readFileSync(activeDocFile(), "utf8")); } catch { return null; } };
export function setActiveDoc(id) { writeFileSync(activeDocFile(), JSON.stringify(id)); return id; }

export function newDocument(title) {
  const n = addNode({ label: `# ${title || "Untitled"}\n`, kind: "document" });
  setActiveDoc(n.id); return n;
}

// project a node into the active document as [^id] guidepost at the end
export function insertRef(docId, nodeId) {
  const doc = readNode(docId); const ref = readNode(nodeId);
  const newLabel = (doc.label || "").trimEnd() + `\n\n[^${ref.id}]\n`;
  doc.label = newLabel; persist(doc); return ref;
}

// marker re-parse: scan body for [>N] → ephemeral in space N, flip to [<N]
export function reparseMarkers(nodeId) {
  const n = readNode(nodeId);
  const lines = (n.label || "").split("\n");
  let changed = false;
  const prevSpace = currentSpace();
  const newLines = lines.map(line => {
    const m = line.match(/\[>(\d+)\](.*)/);
    if (!m) return line;
    const targetSpace = m[1], content = m[2].trim();
    setSpace(targetSpace);
    writeEphemeral({ label: content || line, parents: [n.id], kind: "note" });
    setSpace(prevSpace);
    changed = true;
    return line.replace(`[>${targetSpace}]`, `[<${targetSpace}]`);
  });
  if (changed) { n.label = newLines.join("\n"); persist(n); }
  return changed;
}

// ---- working set (composition operand; global across spaces) ----
const marksFile = () => join(globalMetaDir(), "marks.json");
export const marks     = () => { try { return JSON.parse(readFileSync(marksFile(), "utf8")); } catch { return []; } };
export function mark(id)    { const n = readNode(id); ensureDir(globalMetaDir()); const s = new Set(marks()); s.has(n.id) ? s.delete(n.id) : s.add(n.id); writeFileSync(marksFile(), JSON.stringify([...s])); return [...s]; }
export function clearMarks(){ ensureDir(globalMetaDir()); writeFileSync(marksFile(), "[]"); }

// ---- constraint layer (promote a node to a wall; status carries the role, the body IS the wording) ----
// A constraint is a committed node whose status is its role (inviolate|anti-shape). It stays addressable
// (resolveNode finds it for falsify) but drops out of compileSubtree (keep = committed) — so a wall never
// pollutes the document it governs. promote is the seeds-register prediction: strike-to-a-status.
const CONSTRAINT_ROLES = new Set(["inviolate", "anti-shape"]);
export const isConstraintRole = r => CONSTRAINT_ROLES.has(r);
export function promoteConstraint(id, role) {
  if (!CONSTRAINT_ROLES.has(role)) throw new Error(`role must be inviolate|anti-shape (got: ${role})`);
  const n = readNode(id); n.status = role; return persist(n);
}
export const listConstraints = () =>
  allNodes().filter(n => CONSTRAINT_ROLES.has(n.status)).map(n => ({ id: n.id, role: n.status, wording: (n.label || "").trim() }));
// serialize the active constraints into the block the door's `audit` (and constraint-mode) expects as inputs[1].
export function serializeConstraints(list = listConstraints()) {
  return list.map((c, i) => `[CONSTRAINT ${i + 1} — ${c.role}]\n${c.wording}`).join("\n\n");
}
// constraint-mode: when on, every augment op runs WITHIN the constraints (the guardrail half). Persisted in .wk/.
const constraintModeFile = () => join(globalMetaDir(), "constraint-mode");
export const getConstraintMode = () => { try { return readFileSync(constraintModeFile(), "utf8").trim() === "on"; } catch { return false; } };
export const setConstraintMode = on => { writeFileSync(constraintModeFile(), on ? "on" : "off"); return !!on; };
// the directive injected via the steer channel so an op honors the walls (canonical wording — web mirrors it).
export function constraintDirective(block = serializeConstraints()) {
  return block ? `Honor the user's declared constraints in your output — these INVIOLATES must hold and ANTI-SHAPES must be avoided:\n${block}` : "";
}
// falsify: the bench overrules a constraint — an EXPLICIT human strike (never inferred, #1). status→falsified drops it
// from the active set but keeps the scar (still addressable). reword: the wording was wrong; keep the role, change the body.
export function falsifyConstraint(id) {
  const n = readNode(id);
  if (!CONSTRAINT_ROLES.has(n.status)) throw new Error(`${n.id} is not an active constraint`);
  n.status = "falsified"; return persist(n);
}
export function rewordConstraint(id, text) {
  const n = readNode(id);
  if (!CONSTRAINT_ROLES.has(n.status)) throw new Error(`${n.id} is not an active constraint`);
  n.label = (text || "").trim(); return persist(n);
}
