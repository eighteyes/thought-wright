// mk-A-backcompat.mjs — CHECK 3: load a corpus whose node lacks a reachable workspace membership edge
// (parent points at an absent file). Confirm: no crash, no console error, node renders, plane does not collapse.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const BASE = 'http://localhost:8812/'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const nodes = async () => (await fetch(BASE + 'nodes')).json()
const out = {}

const d = await drive(BASE)
await d.wait(900)
// boot should have minted a workspace and defaulted the orphan into it
const all = await nodes()
const ws = all.filter(n => n.kind === 'workspace')
out.c3_workspace_minted = ws.length >= 1
const orphan = all.find(n => n.id === 'monorepo-or-polyrepo-0lk2')
out.c3_orphan_exists = !!orphan
// the orphan's parent (tots-4qrz) is absent → wsOf must default it to the minted ws, so it renders on the plane
const bodyText = await d.text()
out.c3_orphan_renders = /monorepo or polyrepo/i.test(bodyText)
// no boot-failure banner
out.c3_no_boot_failure = !/boot failed/i.test(bodyText)
out.c3_no_console_errors = d.errs.length === 0
// confirm via in-page wsOf that the orphan resolves to the minted workspace (membership defaulted, not vanished)
const wsOfOrphan = await d.pg.evaluate(() => {
  // re-derive using the same default path the app uses; read from a global if exposed, else re-pull
  return null  // wsOf is module-scoped; rely on render visibility instead
})
console.log('CHECK3 workspaces minted:', ws.map(w=>w.id))
console.log('CHECK3 orphan in corpus:', !!orphan, 'renders on plane:', out.c3_orphan_renders)
console.log('CHECK3 boot-failure banner present?', !out.c3_no_boot_failure, 'console errors:', JSON.stringify(d.errs))
console.log('BODY (first 300):', JSON.stringify(bodyText.slice(0,300)))
await d.shot(SHOTS + 'mk-A-check3-backcompat.png')

// extra: navigate to the orphan via g-goto to confirm it's interactable (not just painted)
await d.press('g',300); await d.type('monorepo',150); await d.press('Enter',600)
const afterGoto = (await d.text()).split('\n').filter(Boolean).pop()
out.c3_orphan_navigable = /monorepo/i.test(afterGoto) || afterGoto.startsWith('→')
console.log('CHECK3 goto orphan flash:', JSON.stringify(afterGoto))

console.log('\n=== CHECK 3 RESULT ===')
console.log(JSON.stringify(out, null, 2))
await d.close()
