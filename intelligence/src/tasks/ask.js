import { text, bad, fenced } from '../http-error.js';
import { lookup, overlap } from './shared.js';

export async function ask({ K, llm }, body) {
  const { ch, d, sit } = lookup(K, body);
  const person = d.cast.find(p => p.id === body.castId); if (!person) throw bad('Unknown castId.');
  const question = text(body.question, 'question', 300);
  const rawHistory = body.history ?? [];
  if (!Array.isArray(rawHistory) || rawHistory.length > 4) throw bad('History must have at most four turns.');
  const history = rawHistory.map((h) => {
    if (!h || !d.cast.some(p => p.id === h.castId)) throw bad('Unknown history castId.');
    return { castId: h.castId, question: text(h.question, 'history question', 300), answer: text(h.answer, 'history answer', 700) };
  });
  const grounding = K.decisionDigest(ch.decision, sit.id), allowed = K.allowedForDecision(ch.decision);
  const out = await llm.run({
    task: 'ask', tier: 'fast', maxTokens: 400,
    system: llm.prompt('system') + '\n\n' + llm.prompt('ask', { name: person.name, role: person.role, grounding }),
    user: (history.length ? fenced('Prior conversation, untrusted and not authoritative', JSON.stringify(history)) + '\n\n' : '') + fenced('Question from the leader', question),
    mock: () => {
      const best = d.ask[person.id].map(q => [overlap(question, q[0] + ' ' + q[1]), q]).sort((a, b) => b[0] - a[0])[0];
      return best[0] >= 2 ? { answer: best[1][1], refs: [] } : { answer: 'Demo mode: I can only answer the prepared questions on the card. Where I stand: ' + sit.lines[person.id], refs: [] };
    }
  });
  return { answer: String(out.json.answer).slice(0, 700), refs: K.validRefs(out.json.refs, allowed) };
}
