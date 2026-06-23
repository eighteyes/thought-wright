// Full 8-step spine smoke for stab-A after favicon + footer-arrows + contrast fixes.
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const U = 'http://localhost:8811/'
const SHOTS = '/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/'
const d = await drive(U)
const kh = async () => await d.visible('#keyhint')
const msg = async () => await d.visible('#msg')

console.log('FOOTER (HUMAN, expect arrows):', await kh())

// step 2: seed a thought
await d.press('a'); await d.type('Should we migrate the data layer to Postgres'); await d.press('Enter', 600)
console.log('2 seed:', await msg())
await d.shot(SHOTS+'A-fix-seed-contrast.png')   // node selected -> contrast eyeball

// step 3: fork (model ~10-20s)
await d.press(' '); await d.press('f', 1000)
await d.pg.waitForFunction(()=>{ const m=document.getElementById('msg').textContent; return /fork →|failed|unreachable/.test(m); }, { timeout:60000 }).catch(()=>{})
console.log('3 fork:', await msg())

// step 4: operate on one angle -> select a bench node, steelman-ish via suggest 2
await d.press('ArrowRight', 400)  // into bench
await d.press(' '); await d.press('2', 1000)
await d.pg.waitForFunction(()=>{ const m=document.getElementById('msg').textContent; return /BENCH proposal|failed|unreachable|no verb/.test(m); }, { timeout:60000 }).catch(()=>{})
console.log('4 operate:', await msg())

// step 5: promote + reload persist
await d.press('p', 800)
console.log('5 promote:', await msg())
const treeBefore = await d.pg.evaluate(()=>document.querySelectorAll('.node.tree').length)
await d.pg.reload({ waitUntil:'load' }); await d.pg.waitForTimeout(900)
const treeAfter = await d.pg.evaluate(()=>document.querySelectorAll('.node.tree').length)
console.log('5 persist: tree nodes before reload', treeBefore, 'after reload', treeAfter)

// step 6: new doc -> type title -> Enter (confirm title lands, not leaked)
await d.press('D'); await d.type('Migration Decision'); await d.press('Enter', 700)
console.log('6 doc:', await msg())
const docTitle = await d.pg.evaluate(()=>{ const dt=document.querySelector('.doccol .dt'); return dt?dt.textContent.trim():null })
console.log('6 doc title rendered:', JSON.stringify(docTitle))

// step 7: insert ref — focus a committed tree node then I
await d.press('ArrowLeft', 300); await d.press('ArrowLeft', 300)  // back toward tree
const focusKind = await d.pg.evaluate(()=>{ const c=document.querySelector('.node.current'); return c?c.querySelector('.kind').textContent:null })
console.log('7 focus before I:', focusKind)
await d.press('I', 700)
console.log('7 insert:', await msg())

// step 8: write prose -> check PROSE footer -> strip
await d.press('w', 500)
console.log('8 PROSE footer:', await kh())
console.log('8 mode pill:', await d.visible('#modeind'))
await d.shot(SHOTS+'A-fix-prose-footer.png')
// jump to chip (Tab) then strip (S)
await d.press('Tab', 400)
await d.press('S', 400)
console.log('8 strip msg:', await msg())
await d.press('Escape', 600)  // exit prose, saves

console.log('\nFINAL ERRS:', JSON.stringify(d.errs))
await d.shot(SHOTS+'A-fix-final.png')
await d.close()
