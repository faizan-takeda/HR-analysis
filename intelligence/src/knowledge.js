// Loads the experience content read-only and turns it into the grounding the model is allowed to use.
// The intelligence layer never writes to the experience, and the experience never imports from here.
//
// Trust note: the content files are JavaScript and are run here. node:vm is not a security boundary.
// Point EXPERIENCE_DIR only at a folder you control, the same way you would treat any code you run.
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import vm from 'node:vm';

export function loadKnowledge(experienceDir) {
  // The page that lists the content scripts: the built layout keeps it in app/, the original layout at the root.
  const page = [join(experienceDir, 'index.html'), join(experienceDir, 'app', 'index.html')].find(existsSync) || join(experienceDir, 'index.html');
  const html = readFileSync(page, 'utf8');
  const files = [...html.matchAll(/<script src="(content\/[^"]+)"/g)].map(m => m[1]);
  if (!files.length) throw new Error(`No content scripts found in ${experienceDir}/index.html`);
  const contentDir = resolve(experienceDir, 'content');
  const sandbox = {}; sandbox.window = sandbox; vm.createContext(sandbox);
  for (const f of files) {
    const file = resolve(experienceDir, f);
    if (!file.startsWith(contentDir + sep) || !file.endsWith('.js')) throw new Error(`Refusing to load "${f}": content scripts must sit inside the content folder.`);
    vm.runInContext(readFileSync(file, 'utf8'), sandbox, { filename: f, timeout: 2000 });
  }
  const T = sandbox.T2030;
  const evidence = [...T.evidence.takeda, ...T.evidence.companies, ...T.evidence.research];
  const byId = Object.fromEntries(evidence.map(e => [e.id, e]));
  const measures = Object.fromEntries(T.measures.map(m => [m.id, m]));

  const evLine = e => `[${e.id}] ${e.org ? e.org + ': ' : ''}${e.title}. ${e.fact || e.did || ''} ${e.limits ? 'Limits: ' + e.limits : ''} ${e.means ? 'Meaning: ' + e.means : ''} (${e.source}, ${e.date})`.replace(/\s+/g, ' ').trim();

  function chapter(id) { return T.chapters.find(c => c.decision === id); }
  function decisionDigest(id, situationId) {
    const d = T.decisions[id], ch = chapter(id); if (!d) return null;
    const s = d.situations.find(x => x.id === situationId) || d.situations[0];
    const out = d.outcomes[s.id];
    return [
      `DECISION: ${ch.pillar}. ${d.you} ${d.brief}`,
      `SITUATION: ${s.label}. ${s.note}`,
      'PEOPLE IN THE ROOM:', ...d.cast.map(p => `- ${p.name}, ${p.role} (id ${p.id}). Said: "${s.lines[p.id]}"`),
      'OPTIONS AND WHAT FOLLOWS (fictional scenario):', ...d.options.map(o => `- ${o.id}. ${o.label} (${o.hint}) -> ${out[o.id].verdict}: ${out[o.id].title}. ${out[o.id].text} Evidence: ${out[o.id].ref}`),
      `OUR PROPOSAL: ${d.proposal.move} ${d.proposal.line} Steps: ${d.proposal.steps.map(x => x[0] + ': ' + x[1]).join(' | ')}`,
      `WHO OWNS WHAT: HR shapes: ${d.proposal.owns.hr.join('; ')}. Shared: ${d.proposal.owns.shared.join('; ')}. Functions keep: ${d.proposal.owns.fn.join('; ')}.`,
      `ALREADY AT TAKEDA: ${d.proposal.today}`,
      'EVIDENCE YOU MAY CITE:', ...[...new Set([...ch.refs, ...d.options.map(o => out[o.id].ref)])].filter(x => byId[x]).map(x => evLine(byId[x]))
    ].join('\n');
  }
  function planDigest() {
    const P = T.plan, D = T.planDepth;
    return [
      `THE ASK: ${P.ask.items.join(' ')} ${P.ask.not}`, `WHY START HERE: ${P.why.text}`, `RULE: ${P.rule.name}. ${P.rule.text}`,
      'PROVING GROUNDS:', ...P.grounds.map(g => `- ${g.name} (${g.where}): ${g.work} Results: ${g.results.join('; ')}. Owner: ${g.owner}`),
      'FIRST 90 DAYS:', ...P.first90.map(x => `- ${x.when} ${x.title}: ${x.text}`), 'GATES:', ...P.gates.map(g => `- ${g.name}: ${g.text}`),
      'ROADMAP:', ...P.roadmap.map(r => `- ${r.when} ${r.title}: ${r.points.join('; ')}`),
      'VALUE LOGIC:', ...D.value.rows.map(r => `- ${r.lever}: ${r.logic} (evidence ${r.refs.join(', ')}; measures ${r.measures.join(', ')})`),
      'MEASURES:', ...T.measures.map(m => `- ${m.id} ${m.name}: ${m.calc} Baseline: ${m.baseline} Watch for: ${m.watch}`),
      'ANSWERS ALREADY GIVEN TO HARD QUESTIONS:', ...D.questions.rows.map(r => `- [${r.lens}] ${r.q} -> ${r.a}`),
      'EVIDENCE YOU MAY CITE:', ...evidence.filter(e => e.id[0] !== 'C' || ['C8', 'C12', 'C15', 'C16', 'C18'].includes(e.id)).map(evLine)
    ].join('\n');
  }
  return { T, evidence, byId, measures, chapter, decisionDigest, planDigest, evLine,
    validRefs: (arr, allowed) => [...new Set((arr || []).filter(x => typeof x === 'string' && byId[x] && (!allowed || allowed.has(x))))].slice(0, 6),
    allowedForDecision(id) { const d = T.decisions[id], ch = chapter(id); const s = new Set(ch.refs); Object.values(d.outcomes).forEach(o => Object.values(o).forEach(x => s.add(x.ref))); return s; },
    lenses: [...new Set(T.planDepth.questions.rows.map(r => r.lens))],
    sourceDomains: [...new Set(evidence.map(e => { try { return new URL(e.url).hostname.replace(/^www\./, ''); } catch { return null; } }).filter(Boolean))]
  };
}
