// Integration test of the actual Node server in a simulated Databricks runtime.
// Fake provider is a real local HTTP server; no credentials or external calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir, hostname } from 'node:os';
import { join } from 'node:path';
import { createUnified, ROOT } from '../server/server.mjs';
import { loadConfig } from '../intelligence/src/config.js';

const origin = 'https://hirameki-test.databricksapps.com';
const publicHost = new URL(origin).host;
const listen = server => new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', () => resolve(server.address().port)); });
const close = server => new Promise(resolve => server.close(resolve));
const reservePort = async () => { const server = http.createServer(); const port = await listen(server); await close(server); return port; };
function request(port, path, { headers = {}, method = 'GET', body } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path, method, headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...headers } }, res => {
      const parts = []; res.on('data', part => parts.push(part));
      res.on('end', () => { const data = Buffer.concat(parts); let json; try { json = JSON.parse(data.toString()); } catch {} resolve({ status: res.statusCode, headers: res.headers, data, json }); });
    });
    req.on('error', reject); req.end(body === undefined ? undefined : JSON.stringify(body));
  });
}
const envFor = (port, extra = {}) => ({ PROVIDER: 'mock', DATABRICKS_APP_PORT: String(port), DATABRICKS_APP_URL: origin, APP_PORT: '5173', PORT: '9876', ...extra });
async function withManaged(extra, fn) {
  const port = await reservePort();
  const env = envFor(port, extra), cfg = loadConfig(env, { envFile: join(tmpdir(), 'hirameki-test-no-env') });
  cfg.dataDir = mkdtempSync(join(tmpdir(), 'hira-dbx-'));
  const app = createUnified({ env, config: cfg });
  try {
    assert.equal(await app.listen(), port);
    assert.equal(app.server.address().address, '0.0.0.0');
    await fn(port, cfg);
  } finally { await app.close(); rmSync(cfg.dataDir, { recursive: true, force: true }); }
}
const proxied = { host: 'app-container:8899', 'x-forwarded-host': publicHost, origin };
const post = (port, path, body, headers = proxied) => request(port, path, { method: 'POST', body, headers });

test('managed runtime uses assigned port, derives HTTPS origin, fails closed if URL is missing or untrusted', () => {
  const cfg = loadConfig(envFor(9999));
  assert.equal(cfg.port, 9999); assert.equal(cfg.host, '0.0.0.0'); assert.deepEqual(cfg.origins, [origin]);
  assert.throws(() => loadConfig(envFor(9999, { DATABRICKS_APP_URL: '' })), /DATABRICKS_APP_URL/);
  assert.throws(() => loadConfig(envFor(9999, { DATABRICKS_APP_URL: 'http://evil.example' })), /HTTPS origin/);
  assert.equal(loadConfig({ PROVIDER: 'mock' }).host, '127.0.0.1');
});

test('managed hostname, trusted reverse proxy, and readiness work; untrusted host and origins are rejected', async () => withManaged({}, async port => {
  for (const headers of [{ host: publicHost }, proxied, { host: `localhost:${port}` }, { host: `${hostname()}:${port}` }]) {
    assert.equal((await request(port, '/', { headers })).status, 200);
    assert.equal((await request(port, '/health', { headers })).status, 200);
  }
  for (const headers of [{ host: 'evil.example' }, { host: publicHost, 'x-forwarded-host': 'evil.example' }, { host: 'internal:8899', 'x-forwarded-host': publicHost + ',evil.example' }]) {
    assert.equal((await request(port, '/', { headers })).status, 403);
    assert.equal((await request(port, '/health', { headers })).status, 403);
  }
  for (const o of ['https://evil.example', 'null', 'http://localhost:5173']) {
    assert.equal((await post(port, '/api/challenge', {}, { ...proxied, origin: o })).status, 403);
  }
  const r = await request(port, '/health', { headers: proxied });
  assert.equal(r.headers['access-control-allow-origin'], origin);
  assert.equal(r.json.mode, 'mock');
}));

test('managed deployment serves unchanged JS, content, media, GLB, WASM and blocks traversal', async () => withManaged({}, async port => {
  const html = await request(port, '/', { headers: proxied });
  assert.deepEqual(html.data, readFileSync(join(ROOT, 'dist/index.html')));
  const bundle = '/' + /build\/main-[\w-]+\.js/.exec(html.data.toString())[0];
  for (const path of [bundle, '/content/chapters.js', '/assets/voice/manifest.json', '/assets/draco/draco_decoder.wasm', '/assets/avatars/choose.hr.glb', '/assets/audio/garden.mp3', '/brief.html']) {
    assert.equal((await request(port, path, { method: 'HEAD', headers: proxied })).status, 200, path);
  }
  assert.equal((await request(port, '/content/..%2f..%2fpackage.json', { headers: proxied })).status, 404);
  assert.equal((await request(port, '/%2e%2e/.env', { headers: proxied })).status, 404);
}));

test('existing reference film supports MIME and byte ranges used for playback and seeking', async () => withManaged({}, async port => {
  const path = '/assets/video/garden-film.mp4';
  const media = readFileSync(join(ROOT, 'app/public', path));
  const head = await request(port, path, { method: 'HEAD', headers: proxied });
  assert.equal(head.status, 200); assert.equal(head.headers['content-type'], 'video/mp4'); assert.equal(head.headers['accept-ranges'], 'bytes');
  assert.equal(Number(head.headers['content-length']), media.length);
  for (const [range, expected] of [['bytes=0-99', media.subarray(0,100)], ['bytes=-64', media.subarray(-64)], [`bytes=${media.length-32}-`, media.subarray(-32)]]) {
    const r = await request(port, path, { headers: { ...proxied, range } }); assert.equal(r.status, 206); assert.deepEqual(r.data, expected);
  }
  const r = await request(port, path, { headers: { ...proxied, range: `bytes=${media.length}-` } });
  assert.equal(r.status, 416); assert.equal(r.headers['content-range'], `bytes */${media.length}`);
}));

test('spoken answers (/api/speak) accept the managed proxy host and reject untrusted hosts and origins', async () => withManaged({}, async port => {
  assert.equal((await post(port, '/api/speak', { text: 'Hello.', voice: 'not-a-voice' })).status, 400);
  assert.equal((await post(port, '/api/speak', { text: 'Hello.', voice: 'af_heart' }, { host: 'evil.example' })).status, 403);
  assert.equal((await post(port, '/api/speak', { text: 'Hello.', voice: 'af_heart' }, { ...proxied, origin: 'https://evil.example' })).status, 403);
}));

test('all intelligence routes work in managed mock mode', async () => withManaged({}, async port => {
  for (const [path, body] of [
    ['/api/ask', { chapterId: 'lead', situationId: 'base', castId: 'hr', question: 'What is the business risk?' }],
    ['/api/pressure', { chapterId: 'lead', situationId: 'threat', optionId: 'c', rationale: 'Hold the process.' }],
    ['/api/challenge', { lens: 'CFO', question: 'What is the return?' }],
    ['/api/research/refresh', {}]
  ]) { const r = await post(port, path, body); assert.equal(r.status, 200, path); assert.equal(r.json.mode, 'mock'); }
  assert.equal((await request(port, '/api/research', { headers: proxied })).status, 200);
}));

test('managed live provider flow forwards injected key only to provider; tests Q&A, pressure, challenge and sourced research over HTTP', async () => {
  const received = [], secret = 'fake-integration-key-not-for-production', source = 'https://example.org/verified';
  const provider = http.createServer(async (req, res) => {
    if (req.url.startsWith('/v1/realtime')) { res.writeHead(404).end(); return; } // the spoken-answer connection is not exercised here
    const chunks = []; for await (const chunk of req) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks).toString());
    received.push({ path: req.url, auth: req.headers.authorization, body });
    const name = body.text.format.name;
    const response = {
      ask: { answer: 'A grounded response.', refs: ['R1'] },
      pressure: { critique: 'Examine the business outcome.', whatWouldChange: 'Evidence of impact.', refs: ['R1'] },
      challenge: { answer: 'Measure the costs and outcomes.', unknowns: [], refs: ['R1'] },
      research: { items: [{ title: 'Result', summary: 'Evidence.', why: 'Relevance.', url: source, source: 'Example', date: '2026' }] }
    }[name];
    const output = [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(response) }] }];
    if (name === 'research') output.unshift({ type: 'web_search_call', action: { sources: [{ url: source }] } });
    res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ status: 'completed', output, usage: { input_tokens: 100, output_tokens: 30 } }));
  });
  const upstreamPort = await listen(provider);
  try { await withManaged({ PROVIDER: 'openai', OPENAI_API_KEY: secret, OPENAI_BASE_URL: `http://127.0.0.1:${upstreamPort}/v1` }, async port => {
    const h = await request(port, '/health', { headers: proxied }); assert.equal(h.json.mode, 'live'); assert.ok(!h.data.toString().includes(secret));
    const inputs = [
      ['/api/ask', { chapterId: 'lead', situationId: 'base', castId: 'hr', question: 'Unscripted question about accountability' }],
      ['/api/pressure', { chapterId: 'lead', situationId: 'threat', optionId: 'c', rationale: 'Hold the process.' }],
      ['/api/challenge', { lens: 'CFO', question: 'What is the return?' }],
      ['/api/research/refresh', {}]
    ];
    for (const [path, body] of inputs) {
      const r = await post(port, path, body); assert.equal(r.status, 200, path + ' ' + r.data.toString()); assert.equal(r.json.mode, 'live'); assert.ok(!r.data.toString().includes(secret));
      if (path.endsWith('/refresh')) assert.equal(r.json.items[0].url, source);
    }
    assert.equal(received.length, 4);
    assert.ok(received.every(x => x.path === '/v1/responses' && x.auth === 'Bearer ' + secret && x.body.store === false && !JSON.stringify(x.body).includes(secret)));
    assert.equal(received[3].body.tools[0].type, 'web_search');
    assert.ok((await request(port, '/health', { headers: proxied })).json.budget.calls >= 4);
  }); } finally { await close(provider); }
});
