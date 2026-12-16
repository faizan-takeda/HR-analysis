// The intelligence service. Zero dependencies. Local loopback or managed Databricks Apps runtime.
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { loadConfig } from './config.js';
import { createBudget, BudgetError } from './budget.js';
import { loadKnowledge } from './knowledge.js';
import { createLLM } from './llm.js';
import { HttpError } from './http-error.js';
import { ask } from './tasks/ask.js';
import { pressure } from './tasks/pressure.js';
import { challenge } from './tasks/challenge.js';
import { createResearch, researchStore } from './tasks/research.js';
import { isTrustedHost } from './request-host.js';

const MAX_BODY = 8 * 1024;

export function createApp(cfg, { fetchImpl, now = () => Date.now() } = {}) {
  const budget = createBudget(cfg), llm = createLLM(cfg, budget, fetchImpl), store = researchStore(cfg), refresh = createResearch(cfg, store);
  let cache = { at: 0, K: null };
  const knowledge = () => { if (!cache.K || now() - cache.at > 2000) cache = { at: now(), K: loadKnowledge(cfg.experienceDir) }; return cache.K; };
  const tasks = { '/api/ask': ask, '/api/pressure': pressure, '/api/challenge': challenge };
  let port = cfg.port;

  // Rate limit: counts calls that reach a model. A refused or malformed request does not use up a slot.
  const hits = [];
  const prune = t => { while (hits.length && t - hits[0] > 60000) hits.shift(); };
  const counted = { ...llm, run: a => { hits.push(now()); return llm.run(a); } };

  const send = (res, status, body, extra = {}) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', connection: 'close', ...extra }); res.end(JSON.stringify(body)); };
  const readBody = req => new Promise((ok, fail) => {
    let size = 0, over = false; const parts = [];
    req.on('data', c => { size += c.length; if (size > MAX_BODY) { if (!over) { over = true; fail(new HttpError(413, 'That request is too large.')); } } else parts.push(c); });
    req.on('end', () => { if (over) return; try { ok(parts.length ? JSON.parse(Buffer.concat(parts).toString('utf8')) : {}); } catch { fail(new HttpError(400, 'The request was not valid JSON.')); } });
    req.on('error', () => fail(new HttpError(400, 'The request could not be read.')));
  });
  const meta = () => ({ mode: cfg.provider === 'mock' ? 'mock' : 'live', model: llm.models.fast });

  const handler = async (req, res) => {
    let cors = {};
    try {
      // Guard against DNS rebinding, including the known Databricks proxy origin.
      if (!isTrustedHost(req, cfg, port)) throw new HttpError(403, 'Unexpected Host header.');
      // A browser page must come from an allowed origin. Non-browser requests use the platform gateway or local tools.
      const origin = req.headers.origin;
      if (origin !== undefined) {
        if (!(origin === 'null' ? cfg.allowNullOrigin : cfg.origins.includes(origin))) throw new HttpError(403, 'This origin is not allowed. Add it to ALLOWED_ORIGINS.');
        cors = { 'access-control-allow-origin': origin, vary: 'Origin' };
      }
      const path = new URL(req.url, 'http://x').pathname;
      if (req.method === 'OPTIONS') { res.writeHead(204, { ...cors, 'access-control-allow-methods': 'GET,POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '600' }); res.end(); return; }

      if (req.method === 'GET' && path === '/health') return send(res, 200, { ok: true, ...meta(), provider: cfg.provider, timeoutMs: cfg.provider === 'openai' ? cfg.openai.timeoutMs : undefined, budget: cfg.provider === 'mock' ? null : budget.snapshot() }, cors);
      if (req.method === 'GET' && path === '/api/research') return send(res, 200, store.read(), cors);

      if (req.method === 'POST' && (tasks[path] || path === '/api/research/refresh')) {
        if (!String(req.headers['content-type'] || '').startsWith('application/json')) throw new HttpError(415, 'Send JSON.');
        const t = now(); prune(t);
        if (hits.length >= cfg.ratePerMin) throw new HttpError(429, 'Too many requests. Wait a moment.');
        const body = await readBody(req), ctx = { K: knowledge(), llm: counted, cfg };
        const out = path === '/api/research/refresh' ? await refresh(ctx, t) : { ...(await tasks[path](ctx, body)), ...meta() };
        return send(res, 200, out, cors);
      }
      throw new HttpError(404, 'Not found.');
    } catch (e) {
      const status = e instanceof HttpError || e instanceof BudgetError || Number.isInteger(e.status) ? e.status : 500;
      if (status === 500) console.error('[error]', e.message);
      if (!res.headersSent) send(res, status, { error: status === 500 ? 'Something went wrong in the intelligence service.' : e.message }, cors);
    }
  };
  const server = createServer(handler);
  server.headersTimeout = 10000; server.requestTimeout = 30000; server.keepAliveTimeout = 5000; server.maxConnections = 64;

  return {
    server, budget, handler,
    // When mounted inside another server (one public origin), that server tells us which port the browser sees.
    mountedOn: p => { port = p; },
    listen: () => new Promise(ok => server.listen(cfg.port, cfg.host, () => { port = server.address().port; ok(port); })),
    close: () => new Promise(ok => server.close(ok))
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let cfg;
  try { cfg = loadConfig(); } catch (e) { console.error('Cannot start: ' + e.message); process.exit(1); }
  try { loadKnowledge(cfg.experienceDir); } catch (e) { console.error('Cannot read the experience content at ' + cfg.experienceDir + ': ' + e.message); process.exit(1); }
  const app = createApp(cfg);
  app.listen().then(p => {
    console.log(`Takeda 2030 intelligence: http://127.0.0.1:${p}  (${cfg.provider === 'mock' ? 'demo mode, no model called' : cfg.provider + ', spend limit $' + cfg.budgetUsd.toFixed(2)})`);
    console.log('Allowed origins: ' + cfg.origins.join(', ') + (cfg.allowNullOrigin ? ', file:// pages' : ''));
  });
}
