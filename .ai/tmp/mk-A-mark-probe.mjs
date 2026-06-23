// mk-A-mark-probe.mjs — why don't marks land? probe focus + mark after seeding two roots
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const URL = 'http://localhost:8811/'
const wsind = async d => d.pg.evaluate(() => document.getElementById('wsind').innerText)
const msg = async d => d.pg.evaluate(() => document.getElementById('msg').innerText)
const curLabel = async d => d.pg.evaluate(() => document.querySelector('.node.current .label')?.innerText || '(none)')
const treeCount = async d => d.pg.evaluate(() => document.querySelectorAll('.node.tree').length)

const d = await drive(URL)
await d.wait(500)
async function seed(t){ await d.press('A',300); await d.type(t,150); await d.press('Enter',700) }
await seed('Alpha thought one')
console.log('after seed1: tree nodes=', await treeCount(d), 'cur=', await curLabel(d))
await seed('Beta thought two')
console.log('after seed2: tree nodes=', await treeCount(d), 'cur=', await curLabel(d))
// mark current
await d.press('m', 600)
console.log('after m: wsind=', await wsind(d), '| msg=', await msg(d), '| cur=', await curLabel(d))
// arrow left
await d.press('ArrowLeft', 400)
console.log('after ArrowLeft: cur=', await curLabel(d))
await d.press('m', 600)
console.log('after m2: wsind=', await wsind(d), '| msg=', await msg(d))
await d.close()
