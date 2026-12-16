import { text, bad, fenced } from '../http-error.js';
import { lookup } from './shared.js';

export async function pressure({ K, llm }, body) {
  const { ch, d, sit } = lookup(K, body);
  const opt = d.options.find(o => o.id === body.optionId); if (!opt) throw bad('Unknown optionId.');
  const rationale = text(body.rationale, 'rationale', 600), outcome = d.outcomes[sit.id][opt.id];
  const out = await llm.run({
    task: 'pressure', tier: 'fast', maxTokens: 500,
    system: llm.prompt('system') + '\n\n' + llm.prompt('pressure', { option: opt.label, grounding: K.decisionDigest(ch.decision, sit.id) }),
    user: fenced("The leader's reason", rationale),
    mock: () => {
      const other = d.situations.find(s => s.id !== sit.id);
      return { critique: `Demo mode, no model called. You chose "${opt.label}". In this scenario that leads to: ${outcome.title}. ${outcome.text}`, whatWouldChange: `If the situation were "${other.label}", the best call could change. Try it and compare.`, refs: [outcome.ref] };
    }
  });
  return { critique: String(out.json.critique).slice(0, 900), whatWouldChange: String(out.json.whatWouldChange).slice(0, 300), refs: K.validRefs(out.json.refs, K.allowedForDecision(ch.decision)) };
}
