// test-hybrid-persistence.mjs — multi-space cross-session membership test for stab-B
// One line: prove space membership survives a fresh browser session (cleared localStorage) and never collapses.
// Session 1: seed a note in space 1, Ctrl-N to space 2, seed a note there.
// Session 2 (fresh context = cleared localStorage): assert each note shows ONLY in its own space, chip 2 exists.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const URL = 'http://localhost:8812/'

async function seedNote(d, label){
  await d.press('n')            // open NOTE textarea
  await d.type(label)
  await d.press('Enter')        // commit
}

// ---- SESSION 1: author across two spaces ----
const s1 = await drive(URL)
await seedNote(s1, 'alpha in space one')
await s1.press('Control+n')     // new space (auto-allocates space 2) + switch
await seedNote(s1, 'beta in space two')
const s1text = await s1.text()
console.log('--- SESSION 1 (space 2 active) ---'); console.log(s1text)
console.log('ERRS1', s1.errs)
await s1.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/hp-session1-space2.png')
await s1.close()

// ---- SESSION 2: FRESH context (cleared localStorage). Lands on space 1 by default. ----
const s2 = await drive(URL)
const s2space1 = await s2.text()
// switch to space 2 via Ctrl-2
await s2.press('Control+2')
const s2space2 = await s2.text()
console.log('\n=== SESSION 2 / SPACE 1 (fresh, cleared localStorage) ===\n' + s2space1)
console.log('\n=== SESSION 2 / SPACE 2 (after Ctrl-2) ===\n' + s2space2)
console.log('ERRS2', s2.errs)
await s2.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/hp-session2-space1.png')

// chip set: read the #spaces chips
const chips = await s2.pg.evaluate(()=> [...document.querySelectorAll('#spaces .spchip')].map(c=>c.textContent.trim()))
console.log('\nCHIPS in fresh session:', JSON.stringify(chips))

// ---- ASSERTIONS ----
const a1in1 = s2space1.includes('alpha in space one')
const b2in1 = s2space1.includes('beta in space two')
const a1in2 = s2space2.includes('alpha in space one')
const b2in2 = s2space2.includes('beta in space two')
const chip2 = chips.includes('2')

const pass =
  a1in1 && !b2in1 &&   // space 1 shows alpha, NOT beta
  b2in2 && !a1in2 &&   // space 2 shows beta, NOT alpha
  chip2                // chip 2 reachable

console.log('\n--- RESULTS ---')
console.log('alpha visible in space1 (want true):', a1in1)
console.log('beta  visible in space1 (want FALSE — no collapse):', b2in1)
console.log('beta  visible in space2 (want true):', b2in2)
console.log('alpha visible in space2 (want FALSE — no bleed):', a1in2)
console.log('chip "2" present in fresh session (want true — reachable):', chip2)
console.log('\nHYBRID PERSISTENCE TEST:', pass ? 'PASS' : 'FAIL')
console.log('NEW CONSOLE ERRS (excluding favicon):', [...s1.errs, ...s2.errs].filter(e=>!e.includes('favicon')))
await s2.close()
process.exit(pass ? 0 : 1)
