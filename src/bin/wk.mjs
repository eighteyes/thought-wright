#!/usr/bin/env node
// wk.mjs — the Workshop as a stdout CLI: a verb you put on thought-as-files.
// One line: argv front-end over the shared core; transforms land as ephemeral nodes, stdout prints the address not the reasoning.
// Responsibilities:
//   - Map argv → the one door: proven verbs (adj/dst/fork) + any library verb by name; predictions (moves)
//   - Spaces: wk space new|N; --space N flag; each space is a partitioned corpus dir
//   - Focus + hoist: wk focus <id>, wk hoist <id>, wk up — stateful view ops backed by .wk sidecar
//   - Ephemeral layer: verb outputs land on the bench (ephemeral); wk bench / wk inbox <id> for views
//   - Promote ephemeral → committed subnode; discard ephemeral → evaporate (no file); rm committed → trash
//   - Navigate: ls (hoist-filtered) · show · kids · parents · sibs · near
//   - Author (note/add) and compose (mark/@) — the operand set for n-ary ops
import { spawnSync } from "node:child_process";
import { VERBS, verbByToken, structure, predict } from "../core/verbs.mjs";
import * as C from "../core/corpus.mjs";

// ---- parse global flags ----
const allArgs = process.argv.slice(2);
const filteredArgs = [];
for (let i = 0; i < allArgs.length; i++) {
  if (allArgs[i] === "--space" && i + 1 < allArgs.length) { C.setSpace(allArgs[++i]); }
  else filteredArgs.push(allArgs[i]);
}
const [cmd, ...rest] = filteredArgs;

// ---- helpers ----
const digest = s => { const one = (s || "").replace(/\s+/g, " ").trim(); const dot = one.indexOf(". "); return (dot > 20 && dot < 140 ? one.slice(0, dot + 1) : one.slice(0, 120) + (one.length > 120 ? "…" : "")); };
const operandIds = args => args.includes("@") ? [...C.marks(), ...args.filter(a => a !== "@")] : args;
const offers = sug => (sug || []).map(s => { const v = VERBS.find(x => x.name === s.verb); return `   ${(v?.mnemonic || s.verb).padEnd(6)} ${s.verb}${s.why ? " — " + s.why : ""}`; }).join("\n");
const render  = j => [j.short, ...((j.sections || []).map(s => s.label ? `${s.label}: ${s.content}` : s.content))].map(x => (x || "").trim()).filter(Boolean).join("\n\n");

const fmtNode = n => `${n.status === "proposal" ? "◆" : n.status === "ephemeral" ? "◇" : "●"} ${(n.id).padEnd(22)} ${(n.kind || "note").padEnd(8)} ${digest(n.label)}`;
function die(m) { process.stderr.write(`wk: ${m}\n`); process.exit(1); }

// resolve id against corpus (all spaces) + ephemeral bench
const resolveAny = id => C.resolveAny(id);

// ---- verb runner (outputs to bench as ephemerals) ----
async function runVerb(verb, args) {
  const ids = operandIds(args);
  if (!ids.length) return die(`${verb}: need node id(s)  (or 'mark' some and pass @)`);
  const nodes = ids.map(resolveAny);
  const meta = VERBS.find(v => v.name === verb);
  if (meta?.arity === "nary" && nodes.length < 2) return die(`${verb} needs 2+ nodes (got ${nodes.length})`);
  const within = C.getConstraintMode() ? C.constraintDirective() : "";
  process.stderr.write(`${verb} … (${nodes.length} node${nodes.length > 1 ? "s" : ""}, real model${within ? ", within constraints" : ""})\n`);
  const j = await structure(verb, nodes.map(n => n.label), false, [], within);
  const parents = nodes.map(n => n.id);
  if ((verb === "fork" || verb === "cast" || verb === "stitch") && j.results.length) {
    const kindLabel = verb === "cast" ? "angles" : verb === "stitch" ? "transitions" : "framings";
    const made = j.results.map(label => C.writeEphemeral({ label, parents, kind: verb, schema: verb }));
    console.log(`${verb} → ${made.length} ${kindLabel} (bench):`);
    made.forEach(n => console.log(`  ${n.id}  ${digest(n.label)}`));
  } else {
    const body = render(j);
    const n = C.writeEphemeral({ label: body, parents, kind: "merge", schema: verb });
    console.log(`${verb} → ${n.id}  [bench ◇ ⇠ ${parents.join(", ")}]`);
    console.log(`  ${digest(j.short || body)}`);
  }
  if (j.suggest?.length) console.log(`offers:\n${offers(j.suggest)}`);
  console.log(`  (wk promote <id> · wk bench · wk show <id>)`);
}

// ---- hoist-aware ls ----
function lsNodes() {
  const hoist = C.getHoist();
  let ns = C.allNodes();
  if (hoist.length) {
    const root = hoist[hoist.length - 1];
    const sub = C.subtreeIds(root);
    ns = ns.filter(n => sub.has(n.id));
  }
  return ns;
}

// ---- help ----
const HELP = `wk — the Workshop as a verb over thought-as-files  (corpus: ${C.corpusDir()})

  augment (machine offers ephemeral bench nodes; you promote or discard):
    wk adj <id> <id..>     adjudicate — name the crux, reconcile (n-ary)
    wk dst <id..>          distill to the load-bearing core
    wk fork <id>           branch into framings held open
    wk <verb> <id..>       any library verb: ${VERBS.filter(v => !v.proven).map(v => v.name).join(", ")}
    wk moves <id>          predictions — the few moves that fit this node (offers)

  navigate:  wk ls · wk show <id> · wk kids|parents|sibs <id> · wk near <text>
  render:    wk compile <id> [--all]   subtree → markdown prose (pure projection, no model)
             wk stitch <id> <id..>     transitions between ordered fragments (offers; you promote each)
  author:    wk note [text]          focus-aware child (seed in workspace, subnode on focused node)
             wk add [--parent <id>] <text…>   explicit parent
  view:      wk focus [id]           set/show current focus
             wk hoist <id>           push subtree view (ls shows only descendants)
             wk up                   pop hoist back
  constrain: wk constrain <id> --inviolate|--anti   promote a node to a wall (shape on the document)
             wk constraints                       list the active inviolates / anti-shapes
             wk audit [<id>]                       judge a doc (subtree, or active doc) vs the constraints → findings on the bench
             wk mode [on|off]                     constraint-mode: every augment op runs WITHIN the constraints (guardrail)
             wk falsify <id>                      the bench overrules a constraint — drop it (scar kept)
             wk reword <id> "..."                 the wording was wrong — keep the role, change the text
             wk generate ["seed"]                 produce new material (operand-less; within constraints when mode is on)
  compose:   wk mark <id> · wk marks · wk clear        (@ = the marked set as operand)
  bench:     wk bench                all ephemeral nodes in current space
             wk inbox [<id>]         ephemerals for a specific node (its queue)
  dispose:   wk promote <id>         ephemeral → committed subnode
             wk accept <id>          proposal → committed (strike)
             wk rm <id>              corpus node → trash; ephemeral → evaporates
  spaces:    wk space                show current space
             wk space new            create next numbered space
             wk space <N>            switch to space N (or use --space N flag)
  document:  wk doc new [title]      create document node (big note) in current space
             wk doc ls               list documents in current space
             wk doc <id>             set active document
             wk insert <id>          project node into active document as [^id] guidepost
             wk edit <id>            open node body in $EDITOR; marker re-parse on save
             wk write [<id>]         open active document in $EDITOR; marker re-parse on save

  proven verbs ship today; the tail is earned by use. one node = one file you own.`;

// ---- main ----
try {
  switch (cmd) {
    case undefined: case "help": case "-h": case "--help":
      console.log(HELP); break;

    // ---- navigation ----
    case "ls": {
      const ns = lsNodes();
      const hoist = C.getHoist();
      if (hoist.length) process.stderr.write(`[hoisted: ${hoist[hoist.length - 1]}]\n`);
      ns.length ? ns.forEach(n => console.log(fmtNode(n))) : console.log("(empty — wk note \"a thought\")");
      break;
    }
    case "show": {
      let n; try { n = resolveAny(rest[0]); } catch { die(`no node or ephemeral: ${rest[0]}`); }
      const status = n.status === "ephemeral" ? "ephemeral bench" : `${n.kind} · ${n.status}`;
      console.log(`${n.id}  [${status}${n.parents && n.parents.length ? " ⇠ " + n.parents.join(", ") : ""}]\n\n${n.label}`);
      break;
    }
    case "compile": {
      // projection: subtree → markdown prose on stdout (pure read, no model). --all includes proposals.
      const all = rest.includes("--all");
      const id = rest.find(a => !a.startsWith("--"));
      if (!id) { die("compile: provide root node id  (wk compile <id> [--all])"); break; }
      const { markdown } = C.compileSubtree(C.readNode(id).id, { all });
      process.stdout.write(markdown);
      break;
    }
    case "kids":    C.kids(C.readNode(rest[0]).id).forEach(n => console.log(fmtNode(n))); break;
    case "parents": C.parentsOf(rest[0]).forEach(n => console.log(fmtNode(n))); break;
    case "sibs":    C.siblings(rest[0]).forEach(n => console.log(fmtNode(n))); break;
    case "near":    C.near(rest.join(" ")).forEach(n => console.log(fmtNode(n))); break;

    // ---- author ----
    case "note": {
      // focus-aware child: if focus is a node → subnode; else → root
      const focus = C.getFocus();
      let parent = null;
      if (focus) { try { C.readNode(focus); parent = focus; } catch {} }
      const text = rest.join(" ").trim();
      if (!text) { die("note: provide text  e.g. wk note \"my thought\""); break; }
      const n = C.addNode({ label: text, parent, kind: parent ? "note" : "root" });
      C.setFocus(n.id);
      console.log(`noted ${n.id}${parent ? " ⇠ " + parent : " (root)"}  (focused)`);
      break;
    }
    case "add": {
      let parent; const a = [...rest];
      const pi = a.indexOf("--parent"); if (pi !== -1) { parent = C.readNode(a[pi + 1]).id; a.splice(pi, 2); }
      const n = C.addNode({ label: a.join(" "), parent, kind: parent ? "detail" : "root" });
      console.log(`added ${n.id}${parent ? " ⇠ " + parent : ""}`); break;
    }

    // ---- view / focus / hoist ----
    case "focus": {
      if (rest[0]) { const n = C.readNode(rest[0]); C.setFocus(n.id); console.log(`focused: ${n.id}`); }
      else { const f = C.getFocus(); console.log(f ? `focus: ${f}` : "(no focus — wk focus <id>)"); }
      break;
    }
    case "hoist": {
      if (!rest[0]) { die("hoist: provide node id"); break; }
      const n = C.readNode(rest[0]);
      const h = C.pushHoist(n.id);
      console.log(`hoisted: ${n.id}  [depth ${h.length}]  (wk ls shows subtree only)`);
      break;
    }
    case "up": {
      const popped = C.popHoist();
      const h = C.getHoist();
      console.log(popped ? `up from ${popped}  [depth ${h.length}]` : "(not hoisted)");
      break;
    }

    // ---- bench (ephemeral layer) ----
    case "bench": {
      const es = C.allEphemerals();
      es.length ? es.forEach(e => console.log(fmtNode(e))) : console.log("(bench empty — augment a node to produce ephemerals)");
      break;
    }
    case "inbox": {
      if (rest[0]) {
        // filter to a specific node's queue
        const es = C.ephemeralsFor(rest[0]);
        const ps = C.inbox().filter(n => n.parents && n.parents.includes(rest[0]));
        const all = [...es, ...ps];
        all.length ? all.forEach(n => console.log(fmtNode(n))) : console.log(`(no items queued for ${rest[0]})`);
      } else {
        // all proposals (old compat) + bench summary
        const ns = C.inbox(); const es = C.allEphemerals();
        if (!ns.length && !es.length) { console.log("(inbox empty)"); break; }
        if (es.length) { console.log(`bench (${es.length} ephemeral):`); es.forEach(e => console.log(fmtNode(e))); }
        if (ns.length) { console.log(`proposals (${ns.length}):`); ns.forEach(n => console.log(fmtNode(n))); }
      }
      break;
    }

    // ---- dispose ----
    case "promote": {
      // ephemeral → committed subnode
      let n;
      try { n = C.promoteEphemeral(rest[0]); }
      catch { die(rest[0] ? `${rest[0]}: not an ephemeral (use wk accept for proposals)` : "promote: provide ephemeral id"); break; }
      console.log(`promoted ${rest[0]} → ${n.id} (committed${n.parent ? " ⇠ " + n.parent : ""})`);
      break;
    }
    case "accept": { const n = C.strike(rest[0]); console.log(`struck ${n.id} → committed`); break; }
    case "rm": {
      // try ephemeral first (evaporate); then corpus node (trash)
      const e = C.readEphemeral(rest[0]);
      if (e) { C.discardEphemeral(rest[0]); console.log(`evaporated ${e.id} (ephemeral — no trace)`); break; }
      const n = C.discard(rest[0]); console.log(`trashed ${n.id} (recoverable in ${C.metaDir()}/trash)`); break;
    }

    // ---- constraint layer ----
    case "constrain": {
      const id = rest.find(a => !a.startsWith("--"));
      if (!id) { die("constrain: provide node id  (wk constrain <id> --inviolate|--anti)"); break; }
      const role = (rest.includes("--anti") || rest.includes("--anti-shape")) ? "anti-shape" : "inviolate";
      const n = C.promoteConstraint(C.readNode(id).id, role);
      console.log(`constrained ${n.id} → ${role}  (wk constraints)`);
      break;
    }
    case "constraints": {
      const cs = C.listConstraints();
      if (!cs.length) { console.log("(no constraints — wk constrain <id> --inviolate|--anti)"); break; }
      cs.forEach(c => console.log(`${c.role === "inviolate" ? "◆" : "▮"} ${c.id.padEnd(22)} ${c.role.padEnd(11)} ${digest(c.wording)}`));
      console.log(`constraint-mode: ${C.getConstraintMode() ? "ON — ops run within constraints" : "off"}  (wk mode on|off)`);
      break;
    }
    case "mode": {
      const sub = rest[0];
      if (sub === "on" || sub === "off") C.setConstraintMode(sub === "on");
      else if (sub === "toggle" || !sub) C.setConstraintMode(!C.getConstraintMode());
      console.log(`constraint-mode: ${C.getConstraintMode() ? "ON — every augment op runs within the constraints" : "off"}`);
      break;
    }
    case "falsify": {
      if (!rest[0]) { die("falsify: provide a constraint id  (wk falsify <id>)"); break; }
      const n = C.falsifyConstraint(C.readNode(rest[0]).id);
      console.log(`falsified ${n.id} — no longer an active constraint (scar kept; the bench overruled the shape)`);
      break;
    }
    case "reword": {
      const id = rest[0]; const text = rest.slice(1).join(" ").trim();
      if (!id || !text) { die("reword: provide a constraint id and new wording  (wk reword <id> \"...\")"); break; }
      const n = C.rewordConstraint(C.readNode(id).id, text);
      console.log(`reworded ${n.id} — ${digest(n.label)}`);
      break;
    }
    case "generate": {
      // operand-less generation; constraint-mode injects the walls via steer (the guardrail)
      const seed = rest.join(" ").trim();
      const within = C.getConstraintMode() ? C.constraintDirective() : "";
      process.stderr.write(`generate … (operand-less${seed ? ", seeded" : ""}${within ? ", within constraints" : ""}, real model)\n`);
      const j = await structure("generate", [seed], false, [], within);
      const made = (j.results || []).map(label => C.writeEphemeral({ label, parents: [], kind: "generate", schema: "generate" }));
      console.log(`generate → ${made.length} fragment${made.length === 1 ? "" : "s"} (bench):`);
      made.forEach(n => console.log(`  ${n.id}  ${digest(n.label)}`));
      console.log(`  (wk promote <id> · wk bench)`);
      break;
    }
    case "audit": {
      // judge a document (compiled subtree, or active doc) against the active constraints; findings land on the bench.
      const id = rest.find(a => !a.startsWith("--"));
      let docText;
      if (id) docText = C.compileSubtree(C.readNode(id).id, { all: false }).markdown;
      else { const d = C.getActiveDoc(); if (!d) { die("audit: provide a node id or set an active document"); break; } docText = C.readNode(d).label; }
      const cons = C.serializeConstraints();
      if (!cons.trim()) { die("audit: no constraints yet — wk constrain <id> --inviolate|--anti first"); break; }
      process.stderr.write(`audit … (document vs ${C.listConstraints().length} constraints, real model)\n`);
      const j = await structure("audit", [docText, cons]);
      const findings = j.results || [];
      const parents = id ? [C.readNode(id).id] : [];
      const made = findings.map(label => C.writeEphemeral({ label, parents, kind: "audit", schema: "audit" }));
      console.log(`audit → ${made.length} finding${made.length === 1 ? "" : "s"} (bench):`);
      made.forEach(n => console.log(`  ${n.id}  ${digest(n.label)}`));
      if (!made.length) console.log(`  (no violations — ${j.short || "clean"})`);
      console.log(`  (wk bench · wk rm <id> to dispose)`);
      break;
    }

    // ---- compose ----
    case "mark": { const m = C.mark(rest[0]); console.log(`marked · set = [${m.join(", ")}]`); break; }
    case "marks": { const m = C.marks(); console.log(m.length ? m.join("\n") : "(no marks)"); break; }
    case "clear": C.clearMarks(); console.log("marks cleared"); break;

    // ---- spaces ----
    case "space": {
      const sub = rest[0];
      if (!sub || sub === "ls") {
        const spaces = C.listSpaces(); const cur = C.currentSpace();
        spaces.forEach(s => console.log(`${s === cur ? "→" : " "} ${s}`));
      } else if (sub === "new") {
        const n = C.nextSpace(); C.setSpace(n);
        console.log(`created + switched to space ${n}  (corpus: ${C.corpusDir()})`);
      } else {
        C.setSpace(sub); console.log(`switched to space ${sub}  (corpus: ${C.corpusDir()})`);
      }
      break;
    }

    // ---- document + projection ----
    case "doc": {
      const sub = rest[0];
      if (!sub || sub === "ls") {
        const docs = C.allNodes().filter(n => n.kind === "document");
        const active = C.getActiveDoc();
        docs.length ? docs.forEach(n => console.log(`${n.id === active ? "→" : " "} ${fmtNode(n)}`))
                    : console.log("(no documents — wk doc new)");
      } else if (sub === "new") {
        const title = rest.slice(1).join(" ") || "Untitled";
        const n = C.newDocument(title);
        console.log(`created document ${n.id}  (active)`);
      } else {
        const n = C.readNode(sub);
        if (n.kind !== "document") console.error(`wk: ${n.id} is not a document`);
        else { C.setActiveDoc(n.id); console.log(`active document: ${n.id}`); }
      }
      break;
    }
    case "insert": {
      if (!rest[0]) { die("insert: provide node id"); break; }
      const docId = C.getActiveDoc();
      if (!docId) { die("insert: no active document — wk doc new"); break; }
      const ref = C.insertRef(docId, rest[0]);
      console.log(`inserted [^${ref.id}] into ${docId}`);
      break;
    }
    case "edit": {
      if (!rest[0]) { die("edit: provide node id"); break; }
      const n = C.readNode(rest[0]);
      const editor = process.env.EDITOR || (process.platform === "win32" ? "notepad" : "vi");
      // run through sh so EDITOR values like 'sh -c "..." --' expand correctly
      spawnSync("sh", ["-c", `${editor} "$1"`, "--", n.file], { stdio: "inherit" });
      const changed = C.reparseMarkers(n.id);
      console.log(`edited ${n.id}${changed ? "  (markers processed)" : ""}`);
      break;
    }
    case "write": {
      const docId = rest[0] || C.getActiveDoc();
      if (!docId) { die("write: no active document — wk doc new"); break; }
      const doc = C.readNode(docId);
      if (doc.kind !== "document") { die(`${docId} is not a document`); break; }
      const editor = process.env.EDITOR || (process.platform === "win32" ? "notepad" : "vi");
      spawnSync("sh", ["-c", `${editor} "$1"`, "--", doc.file], { stdio: "inherit" });
      const changed = C.reparseMarkers(docId);
      console.log(`wrote ${docId}${changed ? "  (markers processed)" : ""}`);
      break;
    }

    // ---- predictions ----
    case "moves": {
      const n = C.readNode(rest[0]);
      process.stderr.write("predict … (fast model)\n");
      const ms = await predict(n.label);
      console.log(`fitting ${n.id}:`);
      ms.length ? ms.forEach(m => console.log(`   ${m.mnemonic.padEnd(6)} ${m.verb} — ${m.why}`)) : console.log("  (none offered)");
      break;
    }

    default: {
      const v = verbByToken(cmd);
      if (v) await runVerb(v.name, rest);
      else die(`unknown: ${cmd}  (wk help)`);
    }
  }
} catch (e) { die(e.message); }
