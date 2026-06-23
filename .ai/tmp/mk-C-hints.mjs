import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
// Look for footer / hud / help / hints elements
const hints = await d.pg.evaluate(() => {
  const out = {}
  for (const sel of ['footer','.footer','.hud','.help','.hint','.hints','.statusbar','.status','.legend','.keys','.cheatsheet','[class*=hint]','[class*=foot]','[class*=hud]','[class*=help]','[class*=key]']) {
    const els = [...document.querySelectorAll(sel)]
    if (els.length) out[sel] = els.map(e => e.innerText.replace(/\s+/g,' ').trim().slice(0,400)).filter(Boolean)
  }
  return out
})
console.log('=== HINT ELEMENTS ===')
console.log(JSON.stringify(hints, null, 2))
await d.close()
