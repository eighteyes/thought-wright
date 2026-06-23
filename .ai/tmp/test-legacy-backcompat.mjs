// test-legacy-backcompat.mjs — legacy node (no space field) defaults to space 1, never crashes / collapses
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8812/')   // fresh context, lands space 1
const s1 = await d.text()
await d.press('Control+2')
const s2 = await d.text()
const legacyIn1 = s1.includes('legacy node with no space field')
const legacyIn2 = s2.includes('legacy node with no space field')
console.log('legacy in space1 (want true):', legacyIn1)
console.log('legacy in space2 (want FALSE):', legacyIn2)
console.log('ERRS', d.errs.filter(e=>!e.includes('favicon')))
const pass = legacyIn1 && !legacyIn2 && d.errs.filter(e=>!e.includes('favicon')).length===0
console.log('LEGACY BACK-COMPAT:', pass?'PASS':'FAIL')
await d.close()
process.exit(pass?0:1)
