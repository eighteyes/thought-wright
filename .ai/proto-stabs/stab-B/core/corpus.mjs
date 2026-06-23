// corpus.mjs — the file layer: thought-as-files the user owns, shared by cli + tui.
// One line: one node = one markdown file (frontmatter edges + body); the graph IS the directory.
// Responsibilities:
//   - Read/write nodes as <slug>.md with a minimal frontmatter (id, parent, parents[], siblingOrder, kind, status, schema)
//   - Auto-mint: a bare frontmatter-less .md is a valid orphan node (no tidy-gate, inviolate #2)
//   - Navigate by relation: kids / parents / siblings (unified: forked + authored share one parent) / near
//   - writeProposal ALWAYS lands status:'proposal' as a NEW file (never mutates); strike is the only path to committed (inviolate #1)
//   - discard = trash to .wk/trash (recoverable, never rm); the .wk/ sidecar is the ONLY place machine metadata may write
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from "node:fs";
import { join, resolve, basename } from "node:path";

export const corpusDir = () => resolve(process.env.WK_CORPUS || "corpus");
export const metaDir = () => join(corpusDir(), ".wk");           // machine-writable sidecar (sweep/predict caches/marks)
const ensure = d => { if (!existsSync(d)) mkdirSync(d, { recursive: true }); };

const slugify = s => (s || "node").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").split("-").slice(0, 4).join("-") || "node";
const nonce = () => Math.random().toString(36).slice(2, 6);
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
  const order = ["id", "kind", "status", "schema", "space", "parent", "parents", "siblingOrder", "created"];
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
  const id = meta.id || basename(file, ".md");                  // auto-mint: bare file's id IS its slug
  return {
    id, file,
    label: body,
    kind: meta.kind || "note",
    status: meta.status || "committed",
    schema: meta.schema,
    space: typeof meta.space === "number" ? meta.space : undefined,   // owned workspace membership (legacy nodes: undefined → front-end defaults)
    parent: meta.parent,
    parents: Array.isArray(meta.parents) ? meta.parents : (meta.parents ? [meta.parents] : (meta.parent ? [meta.parent] : [])),
    siblingOrder: typeof meta.siblingOrder === "number" ? meta.siblingOrder : 0,
    created: meta.created,
    bare,
  };
}
export function allNodes() {
  const dir = corpusDir(); if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(f => f.endsWith(".md")).map(f => nodeFromFile(join(dir, f)));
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

// ---- relations (unified siblings: anything sharing a parent, in siblingOrder) ----
export const kids = id => allNodes().filter(n => (n.parent === id) || n.parents.includes(id)).sort((a, b) => a.siblingOrder - b.siblingOrder);
export const parentsOf = id => { const n = resolveNode(id); return n ? n.parents.map(resolveNode).filter(Boolean) : []; };
export const siblings = id => { const n = resolveNode(id); if (!n || !n.parent) return n ? [n] : []; return kids(n.parent); };
export const near = q => { const t = (q || "").toLowerCase(); return allNodes().filter(n => n.label.toLowerCase().includes(t)); };
export const inbox = () => allNodes().filter(n => n.status === "proposal");

// ---- write (corpus body files mutate ONLY through these; sweep/metadata go to .wk/ only) ----
function persist(node) { ensure(corpusDir()); node.file = fileFor(node.id); writeFileSync(node.file, serialize(node)); return node; }

export function addNode({ label, parent, kind = "note", status = "committed", space }) {
  const node = { id: mintId(label), label, kind, status, created: new Date().toISOString().slice(0, 10) };
  if (typeof space === "number") node.space = space;   // persisted workspace membership (owned, survives reload — inviolate #4)
  if (parent) { node.parent = parent; node.parents = [parent]; node.siblingOrder = kids(parent).length; }
  return persist(node);
}
// the machine offer: ALWAYS a proposal, ALWAYS a new file, NEVER mutates an existing node.
export function writeProposal({ label, parents = [], kind = "merge", schema, space }) {
  const parent = parents[0];
  const node = { id: mintId(`${schema || kind}-${label}`), label, kind, status: "proposal", schema, created: new Date().toISOString().slice(0, 10) };
  if (typeof space === "number") node.space = space;   // proposals carry membership too, so a forked angle lands in its source's space
  if (parents.length) node.parents = parents;
  if (parent) { node.parent = parent; node.siblingOrder = kids(parent).length; }
  return persist(node);
}
// the human strike: the only path from proposal → committed.
export function strike(id) {
  const n = readNode(id);
  if (n.status !== "proposal") throw new Error(`${n.id} is not a proposal`);
  n.status = "committed"; return persist(n);
}
export function editLabel(id, label) { const n = readNode(id); n.label = label; return persist(n); }
// disposal without acceptance: trash (recoverable), never rm.
export function discard(id) {
  const n = readNode(id); const trash = join(metaDir(), "trash"); ensure(trash);
  renameSync(n.file, join(trash, `${n.id}.md`)); return n;
}
// the inverse of discard: move a trashed file back into the corpus (un-discard / undo).
// Operates on the raw id against the trash dir directly — the file no longer lives in corpusDir(),
// so resolveNode/readNode would never find it.
export function restore(id) {
  const file = join(metaDir(), "trash", `${id}.md`);
  if (!existsSync(file)) throw new Error(`nothing to restore: ${id}`);
  ensure(corpusDir()); renameSync(file, fileFor(id));
  return nodeFromFile(fileFor(id));
}

// ---- working set (composition operand; lives in the .wk sidecar) ----
const marksFile = () => join(metaDir(), "marks.json");
export const marks = () => { try { return JSON.parse(readFileSync(marksFile(), "utf8")); } catch { return []; } };
export function mark(id) { const n = readNode(id); ensure(metaDir()); const s = new Set(marks()); s.has(n.id) ? s.delete(n.id) : s.add(n.id); writeFileSync(marksFile(), JSON.stringify([...s])); return [...s]; }
export function clearMarks() { ensure(metaDir()); writeFileSync(marksFile(), "[]"); }
