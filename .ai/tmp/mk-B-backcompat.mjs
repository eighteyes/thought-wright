// mk-B-backcompat.mjs — load legacy nodes (no `space` field) and confirm graceful default to space 1, no crash/collapse.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const SHOT = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive('http://localhost:8814/')
const R = {}
try {
  let t = await d.text()
  R.boots = /HUMAN/.test(t) && /space\s*1/i.test(t)
  // bench should render the legacy tree (tots root etc.) — all default to space 1, all visible in active space 1
  const benchText = await d.pg.evaluate(()=>$('bench').innerText)
  R.shows_tots   = /tots/.test(benchText)
  R.shows_mono   = /monorepo or polyrepo/.test(benchText)
  R.shows_steel  = /steelman|toddlers/i.test(benchText)
  // chip set should be just [1] (no phantom spaces from undefined membership)
  const chips = await d.pg.evaluate(()=>[...document.querySelectorAll('#spaces .spchip')].map(e=>e.textContent.trim()))
  R.chips = chips
  R.only_space1_chip = chips.length===1 && chips[0]==='1'
  R.no_collapse = R.shows_tots && R.shows_mono   // legacy committed nodes appear in default space 1, not lost
  R.errs = d.errs
  console.log('BACKCOMPAT boots:',R.boots,'| chips:',JSON.stringify(chips),'| tots:',R.shows_tots,'mono:',R.shows_mono,'steel:',R.shows_steel)
  console.log('BACKCOMPAT no_collapse:',R.no_collapse,'| only_space1_chip:',R.only_space1_chip,'| errs:',JSON.stringify(d.errs))
  await d.shot(SHOT+'mk-B-design-backcompat.png')
  console.log('BACKCOMPAT_RESULT', JSON.stringify(R))
} finally { await d.close() }
