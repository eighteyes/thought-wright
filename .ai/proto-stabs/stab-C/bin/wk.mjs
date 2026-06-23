#!/usr/bin/env node
// wk.mjs — the Workshop as a stdout CLI: a verb you put on thought-as-files.
// One line: argv front-end over the shared core; transforms land as proposal nodes, stdout prints the address not the reasoning.
// Responsibilities:
//   - Map argv → the one door: proven verbs (adj/dst/fork) + any library verb by name; predictions (moves)
//   - Navigate the corpus (ls/show/kids/parents/sibs/near) and dispose (accept/rm/inbox) — machine offers, human strikes
//   - Hold the graph-not-scroll discipline: a verb writes a file INTO the graph and prints id + one-line digest; reading content is a separate move
//   - Author (add) and compose (mark/@) — the operand set for n-ary ops
import { VERBS, verbByToken, structure, predict } from "../core/verbs.mjs";
import * as C from "../core/corpus.mjs";

const [cmd, ...rest] = process.argv.slice(2);
const digest = s => { const one = (s || "").replace(/\s+/g, " ").trim(); const dot = one.indexOf(". "); return (dot > 20 && dot < 140 ? one.slice(0, dot + 1) : one.slice(0, 120) + (one.length > 120 ? "…" : "")); };
const operandIds = args => args.includes("@") ? [...C.marks(), ...args.filter(a => a !== "@")] : args;
const offers = sug => (sug || []).map(s => { const v = VERBS.find(x => x.name === s.verb); return `   ${(v?.mnemonic || s.verb).padEnd(6)} ${s.verb}${s.why ? " — " + s.why : ""}`; }).join("\n");

async function runVerb(verb, args) {
  const ids = operandIds(args);
  if (!ids.length) return die(`${verb}: need node id(s)  (or 'mark' some and pass @)`);
  const nodes = ids.map(C.readNode);
  const meta = VERBS.find(v => v.name === verb);
  if (meta?.arity === "nary" && nodes.length < 2) return die(`${verb} needs 2+ nodes (got ${nodes.length})`);
  process.stderr.write(`${verb} … (${nodes.length} node${nodes.length > 1 ? "s" : ""}, real model)\n`);
  const j = await structure(verb, nodes.map(n => n.label));
  const parents = nodes.map(n => n.id);
  if (verb === "fork" && j.results.length) {
    const made = j.results.map(label => C.writeProposal({ label, parents, kind: "fork", schema: "fork" }));
    console.log(`fork → ${made.length} framings (proposals):`);
    made.forEach(n => console.log(`  ${n.id}  ${digest(n.label)}`));
  } else {
    const n = C.writeProposal({ label: j.result, parents, kind: "merge", schema: verb });
    console.log(`${verb} → ${n.id}  [proposal ⇠ ${parents.join(", ")}]`);
    console.log(`  ${digest(j.result)}`);
  }
  if (j.suggest?.length) console.log(`offers:\n${offers(j.suggest)}`);
  console.log(`  (wk show <id> to read · wk accept <id> to strike)`);
}

const fmtNode = n => `${n.status === "proposal" ? "◆" : "●"} ${n.id.padEnd(22)} ${n.kind.padEnd(7)} ${digest(n.label)}`;
function die(m) { process.stderr.write(`wk: ${m}\n`); process.exit(1); }

const HELP = `wk — the Workshop as a verb over thought-as-files  (corpus: ${C.corpusDir()})

  augment (machine offers a proposal node; you strike):
    wk adj <id> <id..>     adjudicate — name the crux, reconcile (n-ary)
    wk dst <id..>          distill to the load-bearing core
    wk fork <id>           branch into framings held open
    wk <verb> <id..>       any library verb by name: ${VERBS.filter(v => !v.proven).map(v => v.name).join(", ")}
    wk moves <id>          predictions — the few moves that fit this node (offers)

  navigate:  wk ls · wk show <id> · wk kids|parents|sibs <id> · wk near <text>
  author:    wk add [--parent <id>] <text…>
  compose:   wk mark <id> · wk marks · wk clear        (pass @ as an operand = the marked set)
  dispose:   wk accept <id>  (strike → committed) · wk rm <id> (trash) · wk inbox

  proven verbs ship today; the tail is earned by use. one node = one file you own.`;

try {
  switch (cmd) {
    case undefined: case "help": case "-h": case "--help": console.log(HELP); break;
    case "ls": { const ns = C.allNodes(); ns.length ? ns.forEach(n => console.log(fmtNode(n))) : console.log("(empty corpus — wk add \"a thought\")"); break; }
    case "show": { const n = C.readNode(rest[0]); console.log(`${n.id}  [${n.kind} · ${n.status}${n.parents.length ? " ⇠ " + n.parents.join(", ") : ""}]\n\n${n.label}`); break; }
    case "kids": C.kids(C.readNode(rest[0]).id).forEach(n => console.log(fmtNode(n))); break;
    case "parents": C.parentsOf(rest[0]).forEach(n => console.log(fmtNode(n))); break;
    case "sibs": C.siblings(rest[0]).forEach(n => console.log(fmtNode(n))); break;
    case "near": C.near(rest.join(" ")).forEach(n => console.log(fmtNode(n))); break;
    case "inbox": { const ns = C.inbox(); ns.length ? ns.forEach(n => console.log(fmtNode(n))) : console.log("(no proposals awaiting disposition)"); break; }
    case "add": {
      let parent; const a = [...rest];
      const pi = a.indexOf("--parent"); if (pi !== -1) { parent = C.readNode(a[pi + 1]).id; a.splice(pi, 2); }
      const n = C.addNode({ label: a.join(" "), parent, kind: parent ? "detail" : "root" });
      console.log(`added ${n.id}${parent ? " ⇠ " + parent : ""}`); break;
    }
    case "accept": { const n = C.strike(rest[0]); console.log(`struck ${n.id} → committed`); break; }
    case "rm": { const n = C.discard(rest[0]); console.log(`trashed ${n.id} (recoverable in ${C.metaDir()}/trash)`); break; }
    case "mark": { const m = C.mark(rest[0]); console.log(`marked · set = [${m.join(", ")}]`); break; }
    case "marks": { const m = C.marks(); console.log(m.length ? m.join("\n") : "(no marks)"); break; }
    case "clear": C.clearMarks(); console.log("marks cleared"); break;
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
