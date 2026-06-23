import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const last = async (label) => {
  const t = await d.text()
  const lines = t.split('\n')
  // last 4 lines hold the status / hint area
  console.log('\n== ' + label + ' ==')
  console.log('TAIL:', JSON.stringify(lines.slice(-3)))
  console.log('ACTIVE:', JSON.stringify(await d.active()))
}
await last('COLD')

// probe `a note`
await d.press('a', 300); await last('after a')
await d.shot(S + 'mk-A-probe-a.png')
// if an input is focused, type and capture
await d.type('Seed: migrate DB to Postgres?', 250); await last('after type into a')
await d.shot(S + 'mk-A-probe-a-typed.png')
await d.press('Enter', 500); await last('after Enter on a')
await d.shot(S + 'mk-A-probe-a-enter.png')

console.log('\nFULL SCREEN NOW:\n' + await d.text())
console.log('\nERRORS:', d.errs)
await d.close()
