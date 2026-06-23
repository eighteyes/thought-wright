import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const show = async (label) => { console.log('\n===== ' + label + ' =====\n' + await d.text()) }

// create seed
await d.press('a', 300); await d.type('Should we migrate the database to Postgres?', 200); await d.press('Enter', 600)
await show('SEED CREATED')

// navigate to the seed node — try ArrowDown / ArrowRight to focus it
await d.press('ArrowDown', 300); await show('after ArrowDown')
console.log('ACTIVE:', JSON.stringify(await d.active()))

// enter AUGMENT
await d.press('Space', 500); await show('after Space (augment)')
await d.shot(S + 'mk-A-step3-augment.png')
console.log('ACTIVE:', JSON.stringify(await d.active()))
console.log('\nERRORS:', d.errs)
await d.close()
