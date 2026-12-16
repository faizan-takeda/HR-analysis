import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { HttpError } from '../http-error.js';

const COOLDOWN_MS = 10 * 60 * 1000;

// A link we are willing to show: https, no embedded sign-in, reasonable length. Returns the normalised address or null.
export function safeUrl(u) {
  if (typeof u !== 'string' || u.length > 300) return null;
  try { const x = new URL(u); return x.protocol === 'https:' && !x.username && !x.password ? x.href : null; } catch { return null; }
}
// Used only to compare two addresses for the same page.
const key = u => { try { const x = new URL(u); return (x.hostname.replace(/^www\./, '') + x.pathname).replace(/\/$/, '').toLowerCase(); } catch { return null; } };
const line = (v, max) => String(v).replace(/\s+/g, ' ').trim().slice(0, max);

export function researchStore(cfg) {
  const file = join(cfg.dataDir, 'research.json'), mode = cfg.provider === 'mock' ? 'mock' : 'live';
  const empty = { items: [], generatedAt: null, model: '', mode };
  return {
    read() { if (!existsSync(file)) return empty; try { const v = JSON.parse(readFileSync(file, 'utf8')); return Array.isArray(v.items) ? v : empty; } catch { return empty; } },
    write(v) { mkdirSync(cfg.dataDir, { recursive: true }); writeFileSync(file, JSON.stringify(v, null, 2)); }
  };
}

// One refresh at a time, and at most one attempt every ten minutes whether it worked or not.
export function createResearch(cfg, store) {
  let running = false, lastAttempt = 0;
  return async function refresh({ K, llm }, now = Date.now()) {
    const mode = cfg.provider === 'mock' ? 'mock' : 'live', last = store.read();
    const lastGood = last.generatedAt && last.mode === mode ? Date.parse(last.generatedAt) : 0;
    if (running) throw new HttpError(429, 'A research refresh is already running.');
    if (now - Math.max(lastAttempt, lastGood) < COOLDOWN_MS) throw new HttpError(429, 'Research was refreshed in the last ten minutes. Try again later.');
    running = true; lastAttempt = now;
    try {
      const library = K.evidence.map(e => `[${e.id}] ${e.title} (${e.source})`).join('\n');
      const out = await llm.run({
        task: 'research', tier: 'deep', maxTokens: 2500, search: { maxCalls: 6, domains: cfg.researchDomains || [] },
        system: llm.prompt('system'), user: llm.prompt('research', { grounding: K.planDigest().split('EVIDENCE YOU MAY CITE:')[0], library }),
        mock: () => ({ items: ['T1', 'T2', 'T3'].map(id => { const e = K.byId[id]; return { title: e.title, summary: e.fact.slice(0, 220), why: e.means, url: e.url, source: e.source, date: e.date }; }) })
      });
      // Keep an item only if the search really returned that page. A model can be talked into inventing a link.
      const seen = new Set((out.sources || []).map(key).filter(Boolean)), kept = [];
      let dropped = 0;
      for (const it of out.json.items.slice(0, 6)) {
        const url = safeUrl(it.url);
        if (!url || (mode === 'live' && !seen.has(key(url)))) { dropped++; continue; }
        kept.push({ title: line(it.title, 160), summary: line(it.summary, 400), why: line(it.why, 300), url, source: line(it.source, 100), date: line(it.date, 40) });
      }
      const result = { items: kept, droppedUnverified: dropped, generatedAt: new Date(now).toISOString(), model: out.model, mode, costUsd: Number(out.cost.toFixed(4)) };
      store.write(result);
      return result;
    } finally { running = false; }
  };
}
