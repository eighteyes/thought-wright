import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')

async function snap(tag) {
  console.log(`\n===== ${tag} =====`)
  console.log(await d.text())
  console.log('--- ACTIVE ---', JSON.stringify(await d.active()))
  await d.shot(SHOT + `mk-C-verify-${tag}.png`)
}

await d.press('g'); await d.press('w', 400)
await d.type('ideas', 150); await d.press('Enter', 500)
await d.press('n', 300); await d.type('Cities should ban cars from downtown cores', 150); await d.press('Enter', 500)

// Tab to DOC, toggle write mode with backslash
await d.press('Tab', 400)
await d.press('Escape', 200) // clear any pending d-prompt just in case
await d.press('\\', 400)
await snap('06-write-toggle')
console.log('--- active after toggle ---', JSON.stringify(await d.active()))
// type some document content
await d.type('Downtown car bans reshape urban life.', 300)
await snap('06-typed')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
