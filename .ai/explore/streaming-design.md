# Streaming (S) — design + scaffold

> Status: designed + scaffold-ready (not wired). 2026-06-13. The deferred large tier.
> Goal: long sonnet calls (~16-22s) feel alive — show tokens as they generate instead of a dead pulse.

## Feasibility (confirmed)

The Agent SDK supports `includePartialMessages: true`, which emits `SDKPartialAssistant` /
`stream_event` messages incrementally during generation (verbs.mjs SDK, sdk.d.ts:1557). So token
streaming is available without changing model access.

## The wrinkle

`structure()` output is **JSON** parsed at the end (short/sections/results/suggest). You cannot render
half-parsed JSON as structured nodes. So streaming here is **raw live text in the pending node** while
generating, then a **single structured replacement** when the final result parses. The value is the
"it's working, here's the model thinking" feel, not incremental structure.

## Architecture

- **Keep** non-streaming `POST /structure` (CLI, mock, fallback).
- **Add** `POST /structure/stream` → Server-Sent Events:
  - server runs the same prompt with `includePartialMessages: true`
  - for each partial assistant delta → `event: delta\ndata: <text chunk>\n\n`
  - on final `result/success` → `event: done\ndata: <final JSON>\n\n`, then close
- **Core:** add `askStream(prompt, model, sys, onDelta)` beside `ask()` — same options +
  `includePartialMessages: true`, calls `onDelta(text)` per chunk, returns final result. `structure()`
  stays the non-stream path; a new `structureStream(verb, inputs, note, onDelta)` wraps askStream and
  parses the final like structure() does.
- **Client:** the keydown fire path opens the SSE instead of fetch:
  - pending node shows accumulated delta text live (replace the `working… Ns` label body)
  - on `done`: parse JSON, render the structured node exactly as today (fork/results vs sections)
  - on error/abort: same error handling as the fetch path

## Scope it to where it pays

Haiku verbs are already ~8s — streaming buys little there. **Stream only the sonnet tier**
(`!FAST_VERBS.has(verb)`); haiku verbs keep the simple fetch path. Less code surface live at once.

## Scaffold (the exact shapes)

```js
// core/verbs.mjs
export async function structureStream(verb, inputs, note, onDelta) {
  const ac = new AbortController();
  let out = "";
  for await (const m of query({ prompt: structPrompt(verb, inputs) + LIMITS(note),
      options: { maxTurns:1, model: pickModel(verb), settingSources:[], allowedTools:[],
                 mcpServers:{}, abortController: ac, systemPrompt: sysFor(note),
                 includePartialMessages: true } })) {
    if (m.type === "stream_event" && m.event?.delta?.text) onDelta(m.event.delta.text);   // shape: verify against SDK
    if (m.type === "result" && m.subtype === "success") out = m.result;
  }
  return parseStructure(out);   // factor the current parse block out of structure() into parseStructure()
}
```

```js
// server.mjs  — POST /structure/stream
res.writeHead(200, { "content-type":"text/event-stream", "cache-control":"no-cache", connection:"keep-alive" });
await structureStream(verb, inputs, !!note, t => res.write(`event: delta\ndata: ${JSON.stringify(t)}\n\n`));
res.write(`event: done\ndata: ${JSON.stringify(result)}\n\n`); res.end();
```

```js
// HTML — fire path (sonnet tier only)
const es = new EventSource('/structure/stream?...'); // or fetch+ReadableStream for POST body
es.addEventListener('delta', e => { pending.body += JSON.parse(e.data); renderBench(); });
es.addEventListener('done',  e => { const data = JSON.parse(e.data); /* land structured, same as fetch */ es.close(); });
```

## Verify before relying

- Confirm the exact partial-message shape (`stream_event` vs `SDKPartialAssistant`; where `.text` lives)
  by logging one streamed call — the snippet's `m.event?.delta?.text` is a guess.
- SSE with a POST body needs fetch+ReadableStream (EventSource is GET-only) — or pass inputs via query
  for GET. Decide at build.

## Effort

Medium-large: core askStream + parse refactor, server SSE route, client SSE consumption + pending
render. Reversible (additive route; non-stream path stays).
