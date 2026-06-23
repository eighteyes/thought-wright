// mk-C3-07-writestrip.mjs — spine step 8: write+strip. insert [^ref] → WRITE → type prose → Backspace strips the chip → guideposts 0
import { drive } from '/Users/god/projects/ai-jank/thought-wright/.ai/tmp/mk-driver.mjs'
const d = await drive('http://localhost:8813/')
// fresh corpus this run — build minimal: workspace, one note, insert it
await d.press('g'); await d.press('w'); await d.type('strip'); await d.press('Enter', 700)
await d.press('n'); await d.type('the load-bearing thesis'); await d.press('Enter', 600)
// insert focused workbench node into DOCUMENT as [^ref]
await d.press('i', 800)
let t1 = await d.text()
console.log('guideposts after insert:', (t1.match(/guideposts: \d+/)||['?'])[0])
// Tab to DOCUMENT, enter WRITE with \, place caret at end, type prose, then Backspace over the chip
await d.press('Tab', 300)   // WORKBENCH -> QUEUE
await d.press('Tab', 300)   // QUEUE -> DOCUMENT
await d.press('\\', 500)    // OUTLINE -> WRITE (caret parked at end, after the [^id] line)
await d.type(' is metabolized here', 400)  // write prose after the marker
// caret is now past the prose; move to just after the [^id] chip is hard — instead select-all delete approach:
// simpler: the strip fires when Backspace is pressed with caret right after a [^id]. Reposition: End of the ref line.
// Use evaluate to set caret right after the first [^id] token, then Backspace.
await d.pg.evaluate(()=>{
  const ta=document.getElementById('doc-textarea');
  const m=ta.value.match(/\[\^[a-z0-9-]+\]/i);
  if(m){ const pos=m.index+m[0].length; ta.focus(); ta.setSelectionRange(pos,pos); }
})
await d.press('Backspace', 600)   // strip the chip
let t2 = await d.text()
const body = await d.pg.evaluate(()=> document.getElementById('doc-textarea').value)
console.log('doc body after strip:', JSON.stringify(body))
console.log('still has [^id] marker:', /\[\^[a-z0-9-]+\]/i.test(body))
// toggle back to outline to read the guideposts counter
await d.press('\\', 600)
let t3 = await d.text()
console.log('guideposts after strip:', (t3.match(/guideposts: \d+|no guideposts/)||['?'])[0])
console.log('--- ERRS ---', d.errs)
await d.shot('/Users/god/projects/ai-jank/thought-wright/.ai/tests/shots/C3-07-writestrip.png')
await d.close()
