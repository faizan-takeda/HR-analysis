// The single public origin: static app, canonical content and the intelligence API together.
import test from 'node:test'; import assert from 'node:assert/strict'; import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import http from 'node:http';
import { createUnified } from '../server/server.mjs'; import { loadConfig } from '../intelligence/src/config.js';
const cfg = { ...loadConfig({ PROVIDER: 'mock' }, { envFile: join(tmpdir(), 'none.env') }), dataDir: mkdtempSync(join(tmpdir(), 'hira-')) };
const app = createUnified({ port: 0, config: cfg }); const port = await app.listen(); const U = `http://127.0.0.1:${port}`;
const post = (p, b) => fetch(U + p, { method: 'POST', headers: { 'content-type': 'application/json', origin: U }, body: JSON.stringify(b) });
test('serves the app, the brief and the canonical content', async () => {
  const r = await fetch(U + '/'); assert.equal(r.status, 200); assert.match(await r.text(), /content\/chapters\.js/); assert.match(r.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal((await fetch(U + '/content/chapters.js')).status, 200); assert.equal((await fetch(U + '/brief.html')).status, 200); assert.equal((await fetch(U + '/assets/voice/manifest.json')).status, 200);
});
test('refuses path traversal, unknown hosts and other methods', async () => {
  assert.equal((await fetch(U + '/content/..%2f..%2fpackage.json')).status, 404); assert.equal((await fetch(U + '/..%2f.env.example')).status, 404); assert.equal((await fetch(U + '/%2e%2e/start.mjs')).status, 404);
  assert.equal(await new Promise(ok => http.get({ host: '127.0.0.1', port, path: '/', headers: { host: 'evil.example' } }, r => { r.resume(); ok(r.statusCode); })), 403); assert.equal((await fetch(U + '/index.html', { method: 'DELETE' })).status, 405);
});
test('health reports demo mode and never exposes configuration', async () => { const h = await (await fetch(U + '/health')).json(); assert.equal(h.mode, 'mock'); assert.ok(!JSON.stringify(h).match(/key|token/i)); });
test('ask: authored match, history, and validation', async () => {
  const r = await (await post('/api/ask', { chapterId: 'grow', situationId: 'base', castId: 'ana', question: 'Why not just lead it yourself?', history: [{ castId: 'site', question: 'What would make you comfortable?', answer: 'Ana in the room.' }] })).json();
  assert.match(r.answer, /done that six times/); assert.equal(r.mode, 'mock');
  assert.equal((await post('/api/ask', { chapterId: 'grow', situationId: 'base', castId: 'nobody', question: 'x?' })).status, 400);
  assert.equal((await post('/api/ask', { chapterId: 'grow', situationId: 'base', castId: 'ana', question: 'a'.repeat(400) })).status, 400);
});
test('pressure, challenge and research endpoints answer from canonical content in demo mode', async () => {
  const p = await (await post('/api/pressure', { chapterId: 'deploy', situationId: 'base', optionId: 'a', rationale: 'Speed matters most for the launch.' })).json(); assert.ok(p.critique && p.whatWouldChange);
  const c = await (await post('/api/challenge', { lens: 'CEO', question: 'Why add this now during a transformation?' })).json(); assert.ok(c.answer);
  const r = await (await post('/api/research/refresh', {})).json(); assert.equal(r.mode, 'mock'); assert.ok(r.items.length);
});
test('a page on another origin cannot call the API', async () => { const r = await fetch(U + '/api/ask', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://evil.example' }, body: '{}' }); assert.equal(r.status, 403); });
test.after(() => app.close());
