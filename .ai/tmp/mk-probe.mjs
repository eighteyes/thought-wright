// mk-probe.mjs — feasibility probe: can playwright-core drive the live stab apps by keyboard?
// One line: launch real Chrome headless, load a stab, press a few keys, dump title/body/console-errors.
// Responsibilities: prove the real-input-path driver works before spending a user-monkey workflow.
import { chromium } from 'playwright-core'

const URL = process.argv[2] || 'http://localhost:8788/'

async function tryLaunch(opts, label) {
  try {
    const b = await chromium.launch(opts)
    const pg = await b.newPage()
    const errs = []
    pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)) })
    pg.on('pageerror', e => errs.push('PAGEERR ' + String(e.message).slice(0, 160)))
    await pg.goto(URL, { waitUntil: 'load', timeout: 9000 })
    await pg.waitForTimeout(600)
    const title = await pg.title()
    const before = (await pg.evaluate(() => document.body.innerText)).slice(0, 200)
    // drive a couple of keys the way a user would
    await pg.keyboard.press('a')
    await pg.waitForTimeout(150)
    await pg.keyboard.type('monorepo or polyrepo')
    await pg.keyboard.press('Enter')
    await pg.waitForTimeout(400)
    const after = (await pg.evaluate(() => document.body.innerText)).slice(0, 300)
    await b.close()
    console.log(JSON.stringify({ label, ok: true, title, before, after, changed: before !== after, errs: errs.slice(0, 6) }, null, 2))
    return true
  } catch (e) {
    console.log(JSON.stringify({ label, ok: false, err: String(e).slice(0, 240) }))
    return false
  }
}

if (!(await tryLaunch({ channel: 'chrome', headless: true }, 'system-chrome'))) {
  await tryLaunch({ headless: true }, 'bundled-chromium')
}
