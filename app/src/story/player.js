// The story player. It turns a chapter of canonical content into a sequence of steps that play by themselves:
// arrive → situation → each person speaks → your decision → what happened → what we learn → what we propose → evidence.
// It never invents outcomes: consequences come only from the authored outcome table.
import { state, set, markProgress } from './store.js';
import { chapters, decisions, chapterById, stationOf, castOf, plan } from './content.js';
import { intel } from './intel.js';

let world = null, token = 0, askAbort = null;
const JOURNEY = () => chapters.filter(c => c.essential);
export const chapterList = () => state.mode === 'journey' ? JOURNEY() : chapters;
const reveal = (...keys) => set({ revealed: { ...state.revealed, ...Object.fromEntries(keys.map(k => [k, true])) } });
const alive = t => t === token;
const pause = (ms, t) => new Promise(ok => { const t0 = performance.now(); const tick = () => { if (!alive(t)) return ok(false); if (performance.now() - t0 >= ms / (world?.engine.qa ? 4 : 1)) return ok(true); setTimeout(tick, 60); }; tick(); });
async function narrate(id, text, t, who = 'Narrator') { set({ caption: { who, text, narrator: true } }); const ok = await world.audio.say(id, text); if (alive(t)) set({ caption: null }); return ok && alive(t); }
async function countdown(label, secs, t) { for (let s = secs; s > 0; s--) { if (!alive(t)) return false; set({ countdown: { label, secs: s, total: secs } }); if (!(await pause(1000, t))) return false; } set({ countdown: null }); return alive(t); }

function buildSteps(ch) {
  const st = stationOf(ch.id), d = ch.decision && decisions[ch.decision];
  const arrive = { id: 'arrive', label: 'Arrive', run: async t => {
    set({ titleCard: { n: st.n, nav: ch.nav, landmark: st.landmark, title: ch.title, eyebrow: ch.eyebrow || ch.pillar }, flying: true });
    const cast = d ? world.stage(ch.id, d.id, d.cast) : world.stage(ch.id, null, []);
    const fly = world.director.flyTo(ch.id).then(() => set({ flying: false }));
    reveal('why'); const text = ch.kind === 'decision' ? ch.opportunity : ch.intro;
    const ok = await narrate(`nar.${ch.id}.intro`, text, t); await Promise.all([fly, cast]); set({ titleCard: null, flying: false }); return ok; } };
  if (ch.kind === 'cover') return [arrive,
    { id: 'facts', label: 'Where we stand', run: async t => { reveal('facts'); set({ caption: { who: 'Narrator', text: ch.question, narrator: true } }); const ok = await pause(9000, t); set({ caption: null }); return ok; } },
    { id: 'premise', label: 'Seven decisions', run: async t => { reveal('premise'); world.director.shot(world.director.poses.group(st), 4); return narrate('nar.people.premise', ch.premise, t); } },
    endStep(ch)];
  if (ch.kind === 'plan') return [arrive,
    { id: 'ask', label: 'The ask', run: async t => { reveal('ask'); world.director.shot(world.director.poses.group(st), 3); return narrate('nar.plan.ask', plan.ask.items.join(' '), t); } },
    { id: 'rule', label: 'Two results', run: async t => { reveal('rule'); return narrate('nar.plan.rule', `${plan.rule.name}. ${plan.rule.text}`, t); } },
    { id: 'grounds', label: 'Three proving grounds', run: async t => { reveal('grounds'); world.director.shot(world.director.poses.wide(st), 5); return pause(11000, t); } },
    { id: 'first90', label: 'First 90 days', run: async t => { reveal('first90', 'gates'); return pause(11000, t); } },
    { id: 'roadmap', label: 'To 2032', run: async t => { reveal('roadmap', 'more'); return pause(9000, t); } },
    endStep(ch)];
  const sit = () => d.situations.find(s => s.id === state.situationId) || d.situations[0];
  return [arrive,
    { id: 'brief', label: 'The situation', run: async t => { reveal('brief', 'people'); world.director.shot(world.director.poses.group(st), 2.2); world.setSpeaker(null); if (ch.id === 'grow') world.audio.playWood(0.5); return narrate(`nar.${d.id}.brief`, `${d.you} ${d.brief}`, t); } },
    { id: 'situation', label: 'Circumstances', skipIf: () => state.situationId === 'base', run: async t => { reveal('people'); world.director.shot(world.director.poses.group(st), 1.6); return narrate(`nar.${d.id}.sit.${sit().id}`, sit().note, t); } },
    ...d.cast.map(p => ({ id: 'line.' + p.id, label: p.name, run: async t => {
      const s = sit(), text = s.lines[p.id]; reveal('people'); set({ speaker: p.id, caption: { who: p.name, role: p.role, text } }); world.setSpeaker(p.id); world.speakerShot(ch.id, p.id);
      const ok = await world.audio.say(`line.${d.id}.${s.id}.${p.id}`, text); if (!alive(t)) return false; set({ speaker: null, caption: null, spoken: { ...state.spoken, [`${s.id}.${p.id}`]: true } }); world.setSpeaker(null); return ok && (await pause(350, t)); } })),
    { id: 'decide', label: 'Your decision', run: async t => {
      reveal('decide'); world.setSpeaker(null); world.director.shot(world.director.poses.group(st), 2); set({ caption: null, hint: 'Your call. Choose an option, change the circumstances, or ask anyone a question.' });
      if (state.choice) { set({ hint: null }); return true; }
      if (state.mode === 'journey') { const rec = d.proposed[sit().id][0], label = d.options.find(o => o.id === rec).label; const ok = await countdown(`Continuing with “${label}”`, 14, t); if (!ok) return false; if (!state.choice) set({ choice: rec, auto: true }); set({ hint: null }); return true; }
      while (alive(t) && !state.choice) await pause(200, t); set({ hint: null }); return alive(t); } },
    { id: 'outcome', label: 'What happened', run: async t => {
      const s = sit(), o = d.outcomes[s.id][state.choice]; if (!o) return true; reveal('outcome'); markProgress(ch.id, { decided: true, tried: { ...(state.progress[ch.id]?.tried || {}), [`${s.id}.${state.choice}`]: o.verdict } });
      world.director.shot(world.director.poses.group(st), 1.8);
      const mood = o.verdict === 'strong' ? 'pleased' : o.verdict === 'costly' ? 'concerned' : 'neutral'; world.cast.people.forEach((c, i) => { c.setMood(mood); setTimeout(() => alive(t) && c.react(o.verdict === 'strong' ? 'nod' : o.verdict === 'costly' ? (i % 2 ? 'think' : 'deny') : (i % 2 ? 'shrug' : 'think')), 300 + i * 700); });
      const ok = await narrate(`out.${d.id}.${s.id}.${state.choice}`, `${o.title}. ${o.text}`, t); return ok && (await pause(900, t)); } },
    { id: 'insight', label: 'What we learn', run: async t => { reveal('insight'); world.cast.people.forEach(c => c.setMood('neutral')); return narrate(`nar.${d.id}.insight`, d.insight, t); } },
    { id: 'proposal', label: 'What we propose', run: async t => { reveal('proposal'); world.director.shot(world.director.poses.wide(st), 6); const ok = await narrate(`nar.${d.id}.move`, `${d.proposal.move} ${d.proposal.line}`, t); return ok && (await pause(7000, t)); } },
    { id: 'evidence', label: 'Evidence', run: async t => { reveal('evidence', 'reflect'); return pause(6000, t); } },
    endStep(ch)];
}
function endStep(ch) { return { id: 'end', label: 'Next', run: async t => {
  markProgress(ch.id, { visited: true }); const list = chapterList(), i = list.findIndex(c => c.id === ch.id), next = list[i + 1];
  if (!next) { set({ hint: 'You have reached the end of this journey. Open Evidence & action for the full plan, or explore any place freely.', playing: false }); return false; }
  if (state.mode !== 'journey') { set({ hint: `When you are ready, continue to ${next.nav}.`, playing: false }); return false; }
  const ok = await countdown(`Next: ${next.nav}`, 6, t); if (ok) goChapter(next.id); return false; } }; }

async function run(from) {
  const t = ++token; world.audio.stopVoice(); set({ playing: true, countdown: null, hint: null });
  for (let i = from; i < state.steps.length; i++) {
    if (!alive(t)) return; const step = state.steps[i]; if (step.skipIf?.()) continue;
    set({ stepIndex: i }); const ok = await step.run(t); if (!alive(t) || !ok) return;
  }
}
export function attach(w) { world = w; }
export function goChapter(id, { autoplay = true, instant = false } = {}) {
  token++; world.audio.stopVoice(); world.setSpeaker(null); world.director.setRoam(false);
  const ch = chapterById[id]; if (!ch) return;
  set({ chapterId: id, steps: buildSteps(ch), stepIndex: 0, revealed: {}, spoken: {}, situationId: 'base', choice: null, auto: false, speaker: null, caption: null, countdown: null, hint: null, thread: [], pressure: null, roam: false, overview: false, titleCard: null, showAll: false });
  location.hash = id;
  if (instant) { world.director.flyTo(id, { instant: true }); }
  if (autoplay) run(0); else { set({ playing: false }); world.director.flyTo(id, { instant }); const d = ch.decision && decisions[ch.decision]; world.stage(id, d?.id, d?.cast || []); }
}
export const play = () => { if (state.phase !== 'live') return; world.director.setRoam(false); set({ roam: false, overview: false }); run(state.stepIndex); };
export const hold = () => { token++; world.audio.stopVoice(); world.setSpeaker(null); set({ playing: false, countdown: null, caption: null, speaker: null, titleCard: null, flying: false }); };
export const toggle = () => state.playing ? hold() : play();
export function goStep(i) { i = Math.max(0, Math.min(state.steps.length - 1, i)); while (state.steps[i]?.skipIf?.() && i < state.steps.length - 1) i++; world.director.skip(); set({ stepIndex: i }); run(i); }
export const nextStep = () => { if (world.director.flying) { world.director.skip(); return; } state.stepIndex >= state.steps.length - 1 ? nextChapter() : goStep(state.stepIndex + 1); };
export const prevStep = () => state.stepIndex === 0 ? prevChapter() : goStep(state.stepIndex - 1);
export function nextChapter() { const l = chapterList(), i = l.findIndex(c => c.id === state.chapterId); if (l[i + 1]) goChapter(l[i + 1].id); else if (i < 0) goChapter(l[0].id); }
export function prevChapter() { const l = chapterList(), i = l.findIndex(c => c.id === state.chapterId); goChapter(l[Math.max(0, i - 1)].id); }
export function setMode(mode) { set({ mode }); if (state.phase === 'live' && mode === 'journey' && !chapterById[state.chapterId].essential) goChapter('people'); }
const stepIdx = id => state.steps.findIndex(s => s.id === id);
export function choose(optionId) { set({ choice: optionId, auto: false, pressure: null, countdown: null }); reveal('decide'); goStep(stepIdx('outcome')); }
export function setSituation(id) { const d = decisions[chapterById[state.chapterId].decision]; set({ situationId: id, choice: null, auto: false, pressure: null, thread: [] }); markProgress(state.chapterId, { situations: { ...(state.progress[state.chapterId]?.situations || {}), [id]: true } }); reveal('brief', 'people'); goStep(id === 'base' ? stepIdx('line.' + d.cast[0].id) : stepIdx('situation')); }
export function showEverything() { set({ showAll: true }); }
export function overview() { hold(); set({ overview: true, roam: false, hint: 'The whole garden. Choose any place to go there.' }); world.director.overview(); }
export function roam(on) { hold(); world.director.setRoam(on); set({ roam: on, overview: false, hint: on ? 'Click the ground to walk there, drag to look around, or use W A S D. Choose a place to begin its story.' : null }); }

// ---- conversation with a character. Authored answers are shown as authored; anything else is labelled demo or live AI.
export async function ask(castId, question, authoredIndex = null) {
  const ch = chapterById[state.chapterId], d = decisions[ch.decision]; if (!d) return; const person = d.cast.find(p => p.id === castId), wasPlaying = state.playing;
  hold(); askAbort?.abort(); askAbort = new AbortController(); const t = ++token;
  const entry = { id: Date.now(), castId, name: person.name, q: question, a: '', refs: [], source: authoredIndex != null ? 'authored' : 'pending', pending: authoredIndex == null };
  set({ thread: [...state.thread, entry], asking: castId, hint: null }); reveal('people', 'thread');
  world.speakerShot(ch.id, castId, 1.2); world.cast.byId(castId)?.react('think');
  const update = patch => set({ thread: state.thread.map(e => e.id === entry.id ? { ...e, ...patch } : e) });
  let answer, voiceId = null;
  if (authoredIndex != null) { answer = d.ask[castId][authoredIndex][1]; voiceId = `ask.${d.id}.${castId}.${authoredIndex}`; update({ a: answer }); }
  else {
    try { const history = state.thread.filter(e => e.a && !e.error && e.id !== entry.id).slice(-4).map(e => ({ castId: e.castId, question: e.q.slice(0, 300), answer: e.a.slice(0, 700) }));
      const r = await intel.ask({ chapterId: ch.id, situationId: state.situationId, castId, question: question.slice(0, 300), history }, askAbort.signal);
      answer = r.answer; update({ a: answer, refs: r.refs || [], source: r.mode === 'live' ? 'live' : 'demo', model: r.model, pending: false });
    } catch (e) { update({ a: '', error: e.message + ' The authored questions still work.', pending: false, source: 'error' }); set({ asking: null }); return; }
  }
  if (!alive(t)) return; markProgress(ch.id, { asked: (state.progress[ch.id]?.asked || 0) + 1 });
  set({ speaker: castId, caption: { who: person.name, role: person.role, text: answer } }); world.setSpeaker(castId);
  await world.audio.say(voiceId || 'none', answer, { voice: world.audio.voiceOf(`line.${d.id}.base.${castId}`) }); if (!alive(t)) return;
  set({ speaker: null, caption: null, asking: null }); world.setSpeaker(null); world.director.shot(world.director.poses.group(stationOf(ch.id)), 1.6);
  if (wasPlaying && state.mode === 'journey') run(state.stepIndex); else set({ hint: 'Ask a follow-up, ask someone else to respond, or press Play to continue.' });
}
export const cancelAsk = () => { askAbort?.abort(); hold(); set({ asking: null }); };
export async function pressureTest(rationale) {
  const ch = chapterById[state.chapterId]; set({ pressure: { pending: true } });
  try { const r = await intel.pressure({ chapterId: ch.id, situationId: state.situationId, optionId: state.choice, rationale: rationale.slice(0, 600) }); set({ pressure: { ...r, pending: false } }); markProgress(ch.id, { pressured: true }); }
  catch (e) { set({ pressure: { error: e.message, pending: false } }); }
}
