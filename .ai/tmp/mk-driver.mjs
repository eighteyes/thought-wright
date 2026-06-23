// mk-driver.mjs — reusable Playwright driver for cold user-monkey of the keyboard-driven stab SPAs
// One line: launch real headless Chrome, drive an app by keystroke, snapshot DOM text / screenshots / console errors.
// Responsibilities:
//   - Give monkey agents one ergonomic API so they don't each reinvent flaky browser glue
//   - Capture what a USER sees (visible text, active element, console errors) at each step
//   - Stay front-end-agnostic: no app-specific key knowledge baked in (the monkey discovers keys)
import { chromium } from 'playwright-core'

export async function drive(url, opts = {}) {
  const b = await chromium.launch({ channel: 'chrome', headless: opts.headless !== false })
  const pg = await b.newPage({ viewport: { width: 1360, height: 900 } })
  const errs = []
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 240)) })
  pg.on('pageerror', e => errs.push('PAGEERR ' + String(e.message).slice(0, 240)))
  pg.on('requestfailed', r => errs.push('REQFAIL ' + r.url().slice(0, 120) + ' ' + (r.failure()?.errorText || '')))
  await pg.goto(url, { waitUntil: 'load', timeout: 12000 })
  await pg.waitForTimeout(500)
  const api = {
    pg, errs,
    async press(k, wait = 250) { await pg.keyboard.press(k); await pg.waitForTimeout(wait); return api },
    async type(t, wait = 250) { await pg.keyboard.type(t); await pg.waitForTimeout(wait); return api },
    async wait(ms) { await pg.waitForTimeout(ms); return api },
    async text() { return (await pg.evaluate(() => document.body.innerText)).trim() },
    async visible(sel) { return await pg.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText : null }, sel) },
    async active() { return await pg.evaluate(() => { const a = document.activeElement; return a ? { tag: a.tagName, cls: String(a.className).slice(0, 80), id: a.id, val: (a.value || '').slice(0, 60) } : null }) },
    async shot(path) { await pg.screenshot({ path, fullPage: false }); return api },
    async close() { await b.close() },
  }
  return api
}
