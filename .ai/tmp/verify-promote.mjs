// verify-promote.mjs — headless verification for the constraint persistence layer (Phase 2).
// Asserts: promoteConstraint flips status to the role; listConstraints/serializeConstraints reflect it;
// and a promoted node DROPS OUT of compileSubtree (a wall never pollutes the document it governs).
// Run: /opt/homebrew/bin/node .ai/tmp/verify-promote.mjs   (no model — pure corpus logic, uses a temp corpus)
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
process.env.WK_CORPUS = mkdtempSync(join(tmpdir(), "wk-promote-"));
const C = await import("/Users/god/projects/ai-jank/thought-wright/src/core/corpus.mjs");

const root = C.addNode({ label: "# Root section", kind: "note" });
const keepChild = C.addNode({ label: "This committed child stays in the compiled document.", parent: root.id });
const wallChild = C.addNode({ label: "Every claim must name its cost or tradeoff.", parent: root.id });
C.promoteConstraint(wallChild.id, "inviolate");
const anti = C.addNode({ label: "No unsupported superlatives like best, always, never." });
C.promoteConstraint(anti.id, "anti-shape");

const cs = C.listConstraints();
const block = C.serializeConstraints();
const compiled = C.compileSubtree(root.id, {}).markdown;

let pass = true, notes = [];
if (cs.length !== 2) { pass = false; notes.push(`expected 2 constraints, got ${cs.length}`); }
if (!cs.some(c => c.role === "inviolate") || !cs.some(c => c.role === "anti-shape")) { pass = false; notes.push("missing a role"); }
if (!block.includes("name its cost") || !block.includes("superlatives")) { pass = false; notes.push("serialized block missing a wording"); }
if (!compiled.includes("committed child stays")) { pass = false; notes.push("committed child missing from compile"); }
if (compiled.includes("name its cost")) { pass = false; notes.push("constraint leaked into the compiled document (keep-filter broken)"); }
// the constraint node must still be addressable (for later falsify)
if (!C.resolveNode(wallChild.id)) { pass = false; notes.push("constraint node no longer addressable"); }

// Phase 4 — constraint-mode toggle + injected directive
C.setConstraintMode(true);
if (C.getConstraintMode() !== true) { pass = false; notes.push("setConstraintMode(true) did not persist"); }
const dir = C.constraintDirective();
if (!/INVIOLATES/.test(dir) || !dir.includes("name its cost")) { pass = false; notes.push("constraintDirective missing block or wording"); }
C.setConstraintMode(false);
if (C.getConstraintMode() !== false) { pass = false; notes.push("setConstraintMode(false) did not persist"); }

// Phase 5 — falsify (explicit strike: drop the constraint, keep the scar) + reword (keep role, change wording)
C.falsifyConstraint(wallChild.id);
if (C.listConstraints().some(c => c.id === wallChild.id)) { pass = false; notes.push("falsified constraint still in active set"); }
if (!C.resolveNode(wallChild.id)) { pass = false; notes.push("falsified constraint no longer addressable (scar lost)"); }
if (C.readNode(wallChild.id).status !== "falsified") { pass = false; notes.push("falsify did not set status=falsified"); }
C.rewordConstraint(anti.id, "No absolute claims without evidence.");
if (C.readNode(anti.id).label !== "No absolute claims without evidence.") { pass = false; notes.push("reword did not change wording"); }
if (!C.listConstraints().some(c => c.id === anti.id)) { pass = false; notes.push("reworded constraint dropped from the active set"); }

console.log("constraints:", cs.map(c => `${c.role}:${c.id}`).join("  "));
console.log("\n--- serialized block ---\n" + block);
console.log("\n--- compiled document (constraint excluded) ---\n" + compiled);
console.log(`\n${pass ? "PASS" : "FAIL"}${notes.length ? " — " + notes.join("; ") : ""}`);
process.exit(pass ? 0 : 1);
