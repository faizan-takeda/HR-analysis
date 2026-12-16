import { bad } from '../http-error.js';
// Words shared between two sentences, used only by the demo answers.
export const overlap = (a, b) => { const w = s => new Set(String(s).toLowerCase().match(/[a-z]{4,}/g) || []); const A = w(a), B = w(b); let n = 0; for (const x of A) if (B.has(x)) n++; return n; };
export function lookup(K, body) {
  const ch = K.chapter(String(body.chapterId || '')); if (!ch) throw bad('Unknown chapterId.');
  const d = K.T.decisions[ch.decision], sit = d.situations.find(s => s.id === body.situationId); if (!sit) throw bad('Unknown situationId.');
  return { ch, d, sit };
}
