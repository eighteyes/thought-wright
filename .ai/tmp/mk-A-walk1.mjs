import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const S = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8811/')
const log = async (label) => { console.log('\n===== ' + label + ' =====\n' + await d.text()); console.log('ACTIVE:', JSON.stringify(await d.active())) }

await log('COLD')

// STEP 2: write a thought — try `w`
await d.press('w', 400)
await log('AFTER w (write)')
await d.shot(S + 'mk-A-step2-w.png')

// it likely opened an input — type a seed thought
await d.type('Should we migrate the database to Postgres', 300)
await log('AFTER typing seed')
await d.shot(S + 'mk-A-step2-typed.png')

// commit the write — try Enter
await d.press('Enter', 600)
await log('AFTER Enter (commit write)')
await d.shot(S + 'mk-A-step2-done.png')

console.log('\nCONSOLE ERRORS:', d.errs)
await d.close()
