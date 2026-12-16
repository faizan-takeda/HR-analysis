// Client for the intelligence service, which lives on the same origin (/api). Optional: without it, authored content still works.
import { state, set } from './store.js';
async function call(path, opts = {}, timeout = 60000) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), timeout);
  try { const r = await fetch(path, { ...opts, signal: opts.signal || ctl.signal, headers: { 'content-type': 'application/json' } }); const body = await r.json().catch(() => ({})); if (!r.ok) throw new Error(body.error || `The service answered ${r.status}.`); return body; }
  catch (e) { throw new Error(e.name === 'AbortError' ? 'The request was cancelled or took too long.' : e.message || 'The intelligence service could not be reached.'); }
  finally { clearTimeout(timer); }
}
export const intel = {
  async ping() { try { const h = await call('./health', {}, 3000); set({ intel: { online: true, mode: h.mode, model: h.model, provider: h.provider, budget: h.budget } }); } catch { set({ intel: { online: false, mode: 'off', model: '' } }); } return state.intel.online; },
  ask: (body, signal) => call('./api/ask', { method: 'POST', body: JSON.stringify(body), signal }),
  pressure: (body, signal) => call('./api/pressure', { method: 'POST', body: JSON.stringify(body), signal }),
  challenge: (body, signal) => call('./api/challenge', { method: 'POST', body: JSON.stringify(body), signal }),
  research: () => call('./api/research', {}, 8000),
  refreshResearch: () => call('./api/research/refresh', { method: 'POST', body: '{}' }, 180000)
};
