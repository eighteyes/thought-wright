import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
const t = () => d.text()

await d.press('g'); await d.press('w', 400)
await d.type('exit', 150); await d.press('Enter', 500)
await d.press('n', 300); await d.type('seed thought here', 150); await d.press('Enter', 500)

// go to DOC, enter write, type, then try to leave write cleanly
await d.press('Tab', 300)
await d.press('\\', 300)
console.log('in write? active:', JSON.stringify(await d.active()))
await d.type('hello doc', 200)

// try backslash to leave write
await d.press('\\', 300)
console.log('after \\ — active:', JSON.stringify(await d.active()))
console.log('focus line:', (await t()).split('\n')[3], '| doc-sub:', (await t()).split('\n')[5])

// try Escape from write (alternate)
await d.press('\\', 300) // re-enter
await d.press('Escape', 300)
console.log('after Escape — active:', JSON.stringify(await d.active()))
console.log('focus line:', (await t()).split('\n')[3])

await d.close()
