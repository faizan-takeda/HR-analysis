import { text, bad, fenced } from '../http-error.js';
import { overlap } from './shared.js';

export async function challenge({ K, llm }, body) {
  const lens = String(body.lens || ''); if (!K.lenses.includes(lens)) throw bad('Unknown lens.');
  const question = text(body.question, 'question', 300);
  const out = await llm.run({
    task: 'challenge', tier: 'fast', maxTokens: 600,
    system: llm.prompt('system') + '\n\n' + llm.prompt('challenge', { lens, grounding: K.planDigest() }),
    user: fenced('Question', question),
    mock: () => {
      const rows = K.T.planDepth.questions.rows, best = rows.map(r => [overlap(question, r.q + ' ' + r.a) + (r.lens === lens ? 1 : 0), r]).sort((a, b) => b[0] - a[0])[0];
      return best[0] >= 2 ? { answer: best[1].a, unknowns: [], refs: [] } : { answer: 'Demo mode: no model is connected, so I can only match prepared questions. The closest prepared answer is: ' + best[1].a, unknowns: ['This question has not been answered with live analysis.'], refs: [] };
    }
  });
  return { answer: String(out.json.answer).slice(0, 900), unknowns: (out.json.unknowns || []).slice(0, 3).map(s => String(s).slice(0, 200)), refs: K.validRefs(out.json.refs) };
}
