import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const d = await drive('http://localhost:8813/')
async function t() { return await d.text() }

await d.press('g'); await d.press('w', 400)
await d.type('probe', 150); await d.press('Enter', 500)
await d.press('n', 300); await d.type('Cities should ban cars from downtown cores', 150); await d.press('Enter', 500)
await d.press('n', 300); await d.type('Remote work makes downtown cores obsolete anyway', 150); await d.press('Enter', 500)

// PROVE SELECTION: ArrowDown then i -> should project remote- not cities-
await d.press('ArrowDown', 300)
await d.press('i', 600)
const sel = await t()
console.log('=== AFTER ArrowDown+i — which guidepost? ===')
console.log(sel.split('\n').filter(l => l.includes('inserted') || l.includes('^')).join('\n'))

// TRANSFORM: Space to cross into AUGMENT, verify mode flips
await d.press('Tab', 300) // back to BENCH focus (was DOC? no — still BENCH; ensure)
const beforeSpace = await t()
console.log('\n=== focus before Space ===', beforeSpace.split('\n')[3])
await d.press(' ', 400)
const afterSpace = await t()
console.log('=== mode after Space ===', afterSpace.split('\n')[1])
console.log(afterSpace.split('\n').slice(0,6).join(' | '))

await d.close()
