// One origin for everything: the built app, the canonical content (/content) and the intelligence service (/api, /health).
// Local loopback or Databricks managed app. No dependencies.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, join, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../intelligence/src/config.js';
import { loadKnowledge } from '../intelligence/src/knowledge.js';
import { createApp } from '../intelligence/src/server.js';
import { isTrustedHost } from '../intelligence/src/request-host.js';
import { createSpeech } from './speech.mjs';

export const ROOT = resolve(fileURLToPath(import.meta.url), '..', '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.hdr': 'application/octet-stream', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.wasm': 'application/wasm', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8' };
const CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";

export function createUnified({ env = process.env, port, host, distDir = join(ROOT, 'dist'), config } = {}) {
  const cfg = config || loadConfig(env); cfg.experienceDir = ROOT;
  port ??= cfg.appOrigin ? cfg.port : Number(env.APP_PORT || 5173);
  host ??= cfg.host;
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Application port must be 0 to 65535.');
  loadKnowledge(ROOT); // fail early if the canonical content cannot be read
  let bound = port;
  const intel = createApp(cfg);
  const publicDir = join(ROOT, 'app', 'public'), speak = createSpeech(join(publicDir, 'assets', 'voice', 'manifest.json'), cfg, intel.budget);
  // dist/ holds the built page and code; media are served straight from app/public so they exist once in the package
  const roots = [['/content/', join(ROOT, 'content')], ['/assets/', join(publicDir, 'assets')], ['/', distDir]];
  const server = createServer((req, res) => {
    let path; try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    if (path === '/api/speak') return speak(req, res, bound);
    if (path === '/health' || path.startsWith('/api/')) {
        return intel.handler(req, res);
    }
    if (path === '/readyz' && req.method === 'GET') {
    res.writeHead(200, {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store'
    });
    res.end('OK');
    return;
  }

    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { allow: 'GET, HEAD' }).end(); return; }
    if (!isTrustedHost(req, cfg, bound)) { res.writeHead(403).end('Unexpected Host header.'); return; }
    if (path.endsWith('/')) path += 'index.html';
    let [prefix, dir] = roots.find(([p]) => path.startsWith(p)); let file = resolve(dir, '.' + sep + path.slice(prefix.length));
    if (prefix === '/' && !existsSync(file)) { dir = publicDir; file = resolve(dir, '.' + sep + path.slice(1)); }   // e.g. brief.html
    if (!(file === dir || file.startsWith(dir + sep)) || path.includes('\0') || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found.'); return; }
    const ext = extname(file).toLowerCase(), hashed = /[-.][A-Za-z0-9_-]{8,}\.(js|css)$/.test(file), html = ext === '.html';
    const size = statSync(file).size;
    const headers = { 'content-type': MIME[ext] || 'application/octet-stream', 'content-length': size, 'cache-control': hashed ? 'public, max-age=31536000, immutable' : html || prefix === '/content/' ? 'no-store' : 'public, max-age=3600', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', ...(html ? { 'content-security-policy': path === '/brief.html' ? CSP.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'") : CSP } : {}) };
    // Support the existing HTML video player's seek requests, without altering the asset or interface.
    if (ext === '.mp4') {
      headers['accept-ranges'] = 'bytes';
      if (req.method === 'GET' && req.headers.range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        const start = m && (m[1] ? Number(m[1]) : m[2] ? Math.max(0, size - Number(m[2])) : size);
        const end = m && (m[1] && m[2] ? Math.min(size - 1, Number(m[2])) : size - 1);
        if (!m || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || end < start) {
          res.writeHead(416, { 'content-range': `bytes */${size}`, 'accept-ranges': 'bytes' }).end(); return;
        }
        res.writeHead(206, { ...headers, 'content-length': end - start + 1, 'content-range': `bytes ${start}-${end}/${size}` });
        const stream = createReadStream(file, { start, end }); stream.on('error', () => res.destroy()); res.on('close', () => stream.destroy()); stream.pipe(res); return;
      }
    }
    res.writeHead(200, headers);
    if (req.method === 'HEAD') res.end(); else { const stream = createReadStream(file); stream.on('error', () => res.destroy()); res.on('close', () => stream.destroy()); stream.pipe(res); }
  });
  server.headersTimeout = 10000; server.requestTimeout = 30000; server.keepAliveTimeout = 5000;
  return {
    server, cfg, intel,
    listen: () => new Promise((ok, fail) => { server.once('error', fail); server.listen(port, host, () => { bound = server.address().port; intel.mountedOn(bound); for (const h of cfg.appOrigin ? [] : ['127.0.0.1', 'localhost']) { const o = `http://${h}:${bound}`; if (!cfg.origins.includes(o)) cfg.origins.push(o); } ok(bound); }); }),
    close: () => new Promise(ok => server.close(ok))
  };
}
