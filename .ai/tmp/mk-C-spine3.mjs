import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'

const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8813/')

async function snap(tag) {
  console.log(`\n===== ${tag} =====`)
  console.log(await d.text())
  console.log('--- ACTIVE ---', JSON.stringify(await d.active()))
  await d.shot(SHOT + `mk-C-verify-${tag}.png`)
}

// rebuild minimal state: one workspace + one note
await d.press('g'); await d.press('w', 400)
await d.type('ideas', 150); await d.press('Enter', 500)
await d.press('n', 300); await d.type('Cities should ban cars from downtown cores', 150); await d.press('Enter', 500)
await snap('setup')

// STEP 6: Tab to DOC and write a document — hint "(NO DOCUMENT — TAB HERE, THEN D)"
await d.press('Tab', 400)
await snap('06a-tab-to-doc')
await d.press('d', 400)   // try lowercase
await snap('06b-d-lower')
await d.press('D', 500)   // try uppercase per hint "THEN D"
await snap('06c-D-upper')

console.log('\n--- active after D ---', JSON.stringify(await d.active()))
console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
