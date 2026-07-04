// serve.mjs
// shape-board server — serves one round of the shape-interrogation board and blocks until the human submits.
// Responsibilities:
//   - read a payload file { docText, batch } (path as argv[2], or stdin)
//   - inject it into board.html and serve on a local port
//   - open the browser (macOS `open`; caller can visit the URL otherwise)
//   - accept POST /submit { dispositions, invalidated, escalated }, print it to stdout as JSON, exit 0
//   - all diagnostics go to stderr so stdout is a clean JSON round-trip for the calling agent

import http from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { spawn } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.WK_BOARD_PORT || 3335);

function readPayload() {
  const path = process.argv[2];
  const raw = path ? readFileSync(path, 'utf8') : readFileSync(0, 'utf8');
  const p = JSON.parse(raw);
  if (!Array.isArray(p.batch)) throw new Error('payload.batch must be an array');
  if (typeof p.docText !== 'string') throw new Error('payload.docText must be a string');
  return p;
}

function buildHtml(payload) {
  // board template is caller-selectable (the engine is payload+render-agnostic); defaults to the Q&A board
  const tplName = process.env.WK_BOARD_TEMPLATE || 'board.html';
  const tplPath = tplName.startsWith('/') ? tplName : join(HERE, tplName);
  const tpl = readFileSync(tplPath, 'utf8');
  // sentinel (appears exactly once) replaced with the payload as a JSON literal
  return tpl.replace('/*__SHAPE_BOARD_PAYLOAD__*/ null', JSON.stringify(payload));
}

function main() {
  let payload, html;
  try {
    payload = readPayload();
    html = buildHtml(payload);
  } catch (e) {
    console.error(`shape-board: ${e.message}`);
    process.exit(1);
  }

  const server = http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }
    if (req.method === 'POST' && req.url === '/submit') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
        // stdout carries the clean result the calling agent reads back
        process.stdout.write(body.endsWith('\n') ? body : body + '\n');
        server.close(() => process.exit(0));
      });
      return;
    }
    res.writeHead(404);
    res.end();
  });

  server.listen(PORT, () => {
    const url = `http://localhost:${PORT}`;
    console.error(`shape-board: serving ${payload.batch.length} question(s) at ${url}`);
    console.error('shape-board: waiting for human submit (Enter on the board)…');
    if (process.env.WK_BOARD_NO_OPEN) {
      console.error(`shape-board: headless — open a browser to ${url}`);
    } else {
      try {
        spawn('open', [url], { stdio: 'ignore', detached: true }).unref();
      } catch {
        console.error(`shape-board: open a browser to ${url}`);
      }
    }
  });

  server.on('error', (e) => {
    console.error(`shape-board: server error — ${e.message}`);
    process.exit(1);
  });
}

main();
