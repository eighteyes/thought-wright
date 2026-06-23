import { chromium } from 'playwright-core'
const b = await chromium.launch({ channel: 'chrome', headless: true })
const pg = await b.newPage()
pg.on('requestfailed', r => console.log('REQFAIL', r.url(), r.failure()?.errorText))
pg.on('response', r => { if (r.status() >= 400) console.log('HTTP', r.status(), r.url()) })
await pg.goto('http://localhost:8811/', { waitUntil: 'load' })
await pg.waitForTimeout(800)
await b.close()
