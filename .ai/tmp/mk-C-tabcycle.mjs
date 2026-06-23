import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
const focus = async () => (await d.text()).split('\n')[3]

await d.press('g'); await d.press('w', 400)
await d.type('tab', 150); await d.press('Enter', 500)
await d.press('n', 300); await d.type('seed one', 150); await d.press('Enter', 500)

console.log('start focus:', await focus())
for (let i = 1; i <= 5; i++) {
  await d.press('Tab', 300)
  console.log(`after Tab x${i}:`, await focus())
}
await d.close()
