// Read-only view over the canonical content (window.T2030, loaded unchanged from /content). Nothing here rewrites strategy text.
import { STATIONS } from '../world/layout.js';
import castInfo from '../cast.json';
const T = window.T2030 || {};
export const chapters = T.chapters || [], decisions = T.decisions || {}, plan = T.plan || {}, planDepth = T.planDepth || {}, measures = T.measures || [];
export const evidenceGroups = [
  { key: 'takeda', label: 'Takeda today', kind: 'Published Takeda fact', items: T.evidence?.takeda || [] },
  { key: 'companies', label: 'Other organizations', kind: 'External practice', items: T.evidence?.companies || [] },
  { key: 'research', label: 'Research', kind: 'Research finding', items: T.evidence?.research || [] }
];
export const evidence = Object.fromEntries(evidenceGroups.flatMap(g => g.items.map(e => [e.id, { ...e, group: g.key, kind: g.kind }])));
export const measureById = Object.fromEntries(measures.map(m => [m.id, m]));
export const chapterById = Object.fromEntries(chapters.map(c => [c.id, c]));
export const stationOf = id => STATIONS.find(s => s.id === id);
export const castOf = (decisionId, castId) => castInfo[`${decisionId}.${castId}`];
export const portrait = (decisionId, castId) => `./assets/img/portraits/${decisionId}.${castId}.webp`;
export const VERDICT = { strong: 'Strong call', mixed: 'Mixed result', costly: 'Costly call' };
export const FX = ['Business result', 'Capability', 'Trust'];
export const EV_LABELS = { fact: 'What is published', means: 'What it means for us', move: 'What we would do', org: 'Organization', did: 'What they did', problem: 'The problem', evidence: 'What the evidence shows', limits: 'Limits', adapt: 'How we would adapt it', evaluate: 'How we would evaluate it' };
// which chapters cite an evidence id (for "related modules" in the library)
export const usedIn = id => chapters.filter(c => (c.refs || []).includes(id) || c.whyRef === id).map(c => c.nav);
export const counts = () => ({ chapters: chapters.length, modules: Object.keys(decisions).length, characters: Object.values(decisions).reduce((a, d) => a + d.cast.length, 0), situations: Object.values(decisions).reduce((a, d) => a + d.situations.length, 0), outcomes: Object.values(decisions).reduce((a, d) => a + Object.values(d.outcomes).reduce((b, o) => b + Object.keys(o).length, 0), 0), questions: Object.values(decisions).reduce((a, d) => a + Object.values(d.ask).reduce((b, q) => b + q.length, 0), 0), evidence: Object.keys(evidence).length, measures: measures.length });
