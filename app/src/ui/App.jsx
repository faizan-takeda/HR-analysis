import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore, state, set, saveNote } from '../story/store.js';
import * as player from '../story/player.js';
import { chapters, decisions, chapterById, evidence, measureById, plan, stationOf, portrait, VERDICT, FX, EV_LABELS, usedIn } from '../story/content.js';
import { STATIONS, PATH_PTS, STREAM_PTS, ISLAND, FALL } from '../world/layout.js';
import { Library } from './Library.jsx';
import { app } from '../main.jsx';
import * as THREE from 'three';

const I = { play: 'M8 5v14l11-7z', pause: 'M6 5h4v14H6zM14 5h4v14h-4z', next: 'M6 5l9 7-9 7zM16 5h2.5v14H16z', prev: 'M18 5l-9 7 9 7zM5.5 5H8v14H5.5z', sound: 'M4 9v6h4l5 4V5L8 9zM16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12', mute: 'M4 9v6h4l5 4V5L8 9zM16 9l5 6M21 9l-5 6', gear: 'M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM19 12l2-1.5-2-3.5-2.4 1a7 7 0 00-1.7-1L14.5 4h-5l-.4 3a7 7 0 00-1.7 1L5 7 3 10.5 5 12l-2 1.5L5 17l2.4-1a7 7 0 001.7 1l.4 3h5l.4-3a7 7 0 001.7-1l2.4 1 2-3.5z', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', walk: 'M13 4a2 2 0 110 .01M11 9l-3 2v4M11 9l3 3 3 1M11 9l-1 6 3 3v3M10 15l-3 6', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 21V5M9 7h6M9 11h6', x: 'M6 6l12 12M18 6L6 18', check: 'M5 12l5 5 9-10', arrow: 'M5 12h14M13 6l6 6-6 6', replay: 'M4 12a8 8 0 108-8H7M7 1L4 4l3 3', copy: 'M9 9h10v11H9zM5 15V4h10' };
export const Icon = ({ n, s = 18, fill }) => <svg width={s} height={s} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={I[n]} /></svg>;
export const Ref = ({ id }) => evidence[id] ? <button class="ref" title={evidence[id].title} onClick={() => set({ evidenceOpen: { type: 'evidence', id } })}>{id}<span>{evidence[id].title}</span></button> : null;
export const Measure = ({ id }) => measureById[id] ? <button class="ref measure" title={measureById[id].purpose} onClick={() => set({ evidenceOpen: { type: 'measure', id } })}>{id}<span>{measureById[id].name}</span></button> : null;
const Portrait = ({ d, c, size = 44 }) => { const [bad, setBad] = useState(false); return bad ? <span class="portrait initials" style={{ width: size, height: size }}>{c.name[0]}</span> : <img class="portrait" width={size} height={size} src={portrait(d, c.id)} alt="" onError={() => setBad(true)} />; };

export function App() {
  const s = useStore();
  return <div class={`ui phase-${s.phase}`}>
    {(s.phase === 'loading' || s.phase === 'welcome') && <Welcome />}
    {s.phase === 'live' && <Live />}
    {s.phase === 'library' && <Library />}
    {s.evidenceOpen && <Detail />}
    {s.filmOpen && <Film />}
  </div>;
}

function Welcome() {
  const s = useStore(), ready = s.phase === 'welcome';
  return <main class="welcome">
    <div class="welcome-card">
      <img class="logo" src="./assets/img/logo.png" alt="Takeda" />
      <p class="eyebrow">Takeda 2030 · Hirameki Garden</p>
      <h1>From inspiration<br />to action</h1>
      <p class="lede">Great people. Greater possibilities. Walk the garden, meet colleagues facing seven real decisions, make the call and see what it leaves behind.</p>
      {!ready && <div class="loading" role="status"><div class="bar"><i style={{ width: `${Math.round(s.loadPct * 100)}%` }} /></div><span>{s.loadLabel}…</span></div>}
      <div class="choices">
        <button class="choice primary" disabled={!ready} onClick={() => app.begin('journey')}><b>Begin the guided journey</b><span>About ten minutes. It plays by itself, with sound. Pause, skip or ask a question at any point.</span></button>
        <button class="choice" disabled={!ready} onClick={() => app.begin('explore')}><b>Explore and learn</b><span>All nine places and all seven decisions, at your own pace. Walk freely or follow the butterfly.</span></button>
        <button class="choice" onClick={() => app.library('strategy')}><b>Evidence &amp; action</b><span>The strategy, plan, measures and research on one page. No 3D needed.</span></button>
      </div>
      <p class="fine">People and events in the scenarios are fictional. Sound starts when you begin.</p>
    </div>
  </main>;
}

function Live() {
  const s = useStore();
  useEffect(() => { const wide = innerWidth > 900, rail = wide ? 248 : 0, panel = wide && s.panelOpen ? 442 : 0; app.world.engine.setCenterShift((panel - rail) / 2); return () => app.world.engine.setCenterShift(0); }, [s.panelOpen]);
  return <>
    <TopBar />
    <Rail />
    {s.panelOpen ? <Panel /> : <button class="panel-open glass" onClick={() => set({ panelOpen: true })}><Icon n="book" /> Show the story</button>}
    <Labels />
    {s.titleCard && <TitleCard c={s.titleCard} />}
    <div class={`stagebar ${s.panelOpen ? '' : 'wide'}`}>
      {s.caption && s.captionsOff !== true && <div class={`caption ${s.caption.narrator ? 'narrator' : ''}`} aria-live="polite"><b>{s.caption.who}{s.caption.role ? <i> · {s.caption.role}</i> : null}</b><p>{s.caption.text}</p></div>}
      {!s.caption && s.hint && <div class="hint">{s.hint}</div>}
      <Transport />
    </div>
  </>;
}

function TopBar() {
  const s = useStore(), a = app.world.audio, [, force] = useState(0), intelLabel = !s.intel.online ? 'AI offline · authored answers' : s.intel.mode === 'live' ? `Live AI · ${s.intel.model}` : 'Demo answers · no model called';
  const setV = (k, v) => { a.set(k, v); force(n => n + 1); };
  return <header class="topbar glass">
    <button class="brand" onClick={() => set({ phase: 'welcome' }) || player.hold()} title="Back to the start"><img src="./assets/img/logo.png" alt="Takeda" /><span><b>Hirameki</b> From inspiration to action</span></button>
    <nav class="modes" aria-label="Ways to experience">
      <button class={s.mode === 'journey' ? 'on' : ''} onClick={() => { player.setMode('journey'); if (!s.playing) player.play(); }}>Guided journey</button>
      <button class={s.mode === 'explore' ? 'on' : ''} onClick={() => player.setMode('explore')}>Explore &amp; learn</button>
      <button onClick={() => app.library()}>Evidence &amp; action</button>
    </nav>
    <div class="tools">
      <span class={`pill ${s.intel.online ? s.intel.mode : 'off'}`} title="Where character answers to your own questions come from"><i />{intelLabel}</span>
      <button class="tool" aria-label={a.vol.muted ? 'Turn sound on' : 'Mute sound'} onClick={() => setV('muted', !a.vol.muted)}><Icon n={a.vol.muted ? 'mute' : 'sound'} /><em>{a.vol.muted ? 'Sound off' : 'Sound on'}</em></button>
      <button class="tool" aria-expanded={s.settingsOpen} onClick={() => set({ settingsOpen: !s.settingsOpen })}><Icon n="gear" /><em>Settings</em></button>
      <button class="tool" onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()}><Icon n="full" /><em>Full screen</em></button>
    </div>
    {s.settingsOpen && <div class="settings glass" role="dialog" aria-label="Settings">
      <h4>Sound</h4>
      {[['master', 'Overall'], ['ambience', 'Garden and water'], ['voice', 'Voices'], ['effects', 'Effects']].map(([k, l]) => <label key={k}>{l}<input type="range" min="0" max="1" step="0.05" value={a.vol[k]} onInput={e => setV(k, +e.target.value)} /></label>)}
      <label class="check"><input type="checkbox" checked={s.captionsOff !== true} onChange={e => set({ captionsOff: !e.target.checked })} /> Show subtitles</label>
      <label class="check"><input type="checkbox" checked={a.vol.browserVoice} onChange={e => setV('browserVoice', e.target.checked)} /> Read unrecorded text with this device’s voice</label>
      <h4>Motion and quality</h4>
      <label class="check"><input type="checkbox" checked={s.reducedMotion} onChange={e => { app.world.director.setReduced(e.target.checked); set({ reducedMotion: e.target.checked }); }} /> Reduce motion (cut between places instead of flying)</label>
      <label>Picture quality<select value={s.quality} onChange={e => { app.world.engine.setQuality(e.target.value); set({ quality: e.target.value }); }}><option value="high">High</option><option value="medium">Balanced</option><option value="low">Fast</option></select></label>
      <p class="fine">{a.recordedCount()} recorded voice lines are bundled. Keys: Space play or pause · ← → step · Shift ← → place · M whole garden · G walk.</p>
    </div>}
  </header>;
}

function Rail() {
  const s = useStore();
  return <aside class="rail glass" aria-label="Places in the garden">
    <h3>Your journey</h3>
    <ol>{chapters.map((c, i) => { const st = stationOf(c.id), p = s.progress[c.id], dim = s.mode === 'journey' && !c.essential;
      return <li key={c.id}><button class={`${s.chapterId === c.id ? 'on' : ''} ${dim ? 'dim' : ''}`} aria-current={s.chapterId === c.id} onClick={() => { if (dim) set({ mode: 'explore' }); player.goChapter(c.id); }}>
        <i>{p?.visited ? <Icon n="check" s={13} /> : i + 1}</i><span><b>{c.nav}</b><small>{st.landmark}{dim ? ' · in Explore' : ''}</small></span></button></li>; })}</ol>
    <div class="rail-actions">
      <button class={s.overview ? 'on' : ''} onClick={() => player.overview()}><Icon n="map" /> Whole garden</button>
      <button class={s.roam ? 'on' : ''} onClick={() => player.roam(!s.roam)}><Icon n="walk" /> {s.roam ? 'Stop walking' : 'Walk around'}</button>
      <button onClick={() => { player.hold(); set({ filmOpen: true }); }}><Icon n="play" /> Garden film</button>
    </div>
    <MiniMap />
  </aside>;
}

function MiniMap() {
  const s = useStore(), me = useRef();
  useEffect(() => { let raf; const tick = () => { const c = app.world?.engine.camera; if (c && me.current) { const d = c.getWorldDirection(new THREE.Vector3()); const x = Math.max(-68, Math.min(68, c.position.x)), z = Math.max(-68, Math.min(68, c.position.z)); me.current.setAttribute('transform', `translate(${x} ${z}) rotate(${Math.atan2(d.x, -d.z) * 180 / Math.PI})`); } raf = requestAnimationFrame(tick); }; tick(); return () => cancelAnimationFrame(raf); }, []);
  const line = pts => pts.map(p => p.join(',')).join(' ');
  return <svg class="minimap" viewBox="-62 -52 124 112" role="img" aria-label="Map of the garden">
    <rect x="-62" y="-52" width="124" height="112" rx="8" class="lawn" />
    <circle cx={ISLAND.x} cy={ISLAND.z} r={ISLAND.pondR} class="water" /><circle cx={ISLAND.x} cy={ISLAND.z} r={ISLAND.r} class="lawn2" /><circle cx={FALL.x} cy={FALL.poolZ} r={FALL.poolR} class="water" />
    <polyline points={line(STREAM_PTS)} class="stream" />
    {PATH_PTS.map((p, i) => <polyline key={i} points={line(p)} class="path" />)}
    {STATIONS.map(st => <g key={st.id} class={`stop ${s.chapterId === st.id ? 'on' : ''}`} onClick={() => { if (!chapterById[st.id].essential) set({ mode: 'explore' }); player.goChapter(st.id); }}><title>{st.landmark}</title><circle cx={st.stage[0]} cy={st.stage[1]} r="4.6" /><text x={st.stage[0]} y={st.stage[1] + 2.1}>{st.n}</text></g>)}
    <g ref={me}><path d="M0 -5 L3.4 4 L0 2 L-3.4 4 Z" class="me" /></g>
  </svg>;
}

function Transport() {
  const s = useStore(), step = s.steps[s.stepIndex], ch = chapterById[s.chapterId];
  return <div class="transport glass" role="group" aria-label="Playback">
    <button class="tbtn" onClick={player.prevStep} aria-label="Previous step"><Icon n="prev" fill /><em>Back</em></button>
    <button class="tbtn main" onClick={player.toggle} aria-label={s.playing ? 'Pause' : 'Play'}><Icon n={s.playing ? 'pause' : 'play'} s={22} fill /><em>{s.playing ? 'Pause' : 'Play'}</em></button>
    <button class="tbtn" onClick={player.nextStep} aria-label="Next step"><Icon n="next" fill /><em>{s.flying ? 'Skip flight' : 'Next'}</em></button>
    <div class="steps">
      <div class="where"><b>{ch.nav}</b> · {s.countdown ? <span class="count">{s.countdown.label} in {s.countdown.secs}s <button onClick={player.hold}>Stay here</button></span> : step?.label}</div>
      <div class="dots">{s.steps.map((st, i) => st.skipIf?.() ? null : <button key={st.id} class={i === s.stepIndex ? 'on' : i < s.stepIndex ? 'done' : ''} title={st.label} aria-label={`Go to: ${st.label}`} onClick={() => player.goStep(i)} />)}</div>
    </div>
    {(s.roam || s.overview || app.world.director.userMoved) && <button class="tbtn" onClick={() => { app.world.director.resetView(); player.goStep(s.stepIndex); }}><Icon n="replay" /><em>Return to the story</em></button>}
  </div>;
}

const TitleCard = ({ c }) => <div class="titlecard" aria-hidden="true"><span>{String(c.n).padStart(2, '0')} · {c.landmark}</span><h2>{c.title[0]}<br />{c.title[1]}</h2>{c.eyebrow && <em>{c.eyebrow}</em>}</div>;

function Labels() {
  const s = useStore(), box = useRef(), ch = chapterById[s.chapterId], d = ch.decision && decisions[ch.decision], showStops = s.roam || s.overview, showPeople = d && !s.flying && !showStops && !s.titleCard;
  useEffect(() => { let raf; const v = new THREE.Vector3(), o = {}; const tick = () => { const w = app.world, el = box.current; if (w && el) for (const n of el.children) { const id = n.dataset.id; let ok = false;
        if (n.dataset.kind === 'stop') { w.stationAnchor(stationOf(id), v); w.director.project(v, o); ok = o.visible; }
        else if (w.headOf(id, v)) { v.y += 0.3; w.director.project(v, o); ok = o.visible && o.dist < 14; }
        n.style.display = ok ? '' : 'none'; if (ok) n.style.transform = `translate(-50%,-100%) translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px)`; } raf = requestAnimationFrame(tick); }; tick(); return () => cancelAnimationFrame(raf); }, []);
  return <div class="labels" ref={box}>
    {showStops && STATIONS.map(st => <button key={st.id} data-kind="stop" data-id={st.id} class={`beacon ${s.chapterId === st.id ? 'on' : ''}`} onClick={() => { if (!chapterById[st.id].essential) set({ mode: 'explore' }); player.goChapter(st.id); }}><i>{st.n}</i><span><b>{st.landmark}</b><small>{chapterById[st.id].nav}</small></span></button>)}
    {showPeople && d.cast.map(c => <button key={c.id} data-kind="person" data-id={c.id} class={`nametag ${s.speaker === c.id ? 'on' : ''}`} onClick={() => { set({ panelOpen: true, focusAsk: c.id }); document.getElementById('ask-' + c.id)?.focus(); }} title={`${c.name}, ${c.role}. Ask a question`}><b>{c.name}</b></button>)}
  </div>;
}

// ---------- the story panel: everything the place has to say, revealed as it plays (or all at once on request)
function Sec({ id, title, children, kicker }) { const s = useStore(), ref = useRef(), on = s.showAll || s.revealed[id];
  useEffect(() => { if (on && !s.showAll && ref.current) ref.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [on]);
  return on ? <section class="sec" ref={ref} id={'sec-' + id}>{kicker && <p class="kicker">{kicker}</p>}{title && <h3>{title}</h3>}{children}</section> : null; }

function Panel() {
  const s = useStore(), ch = chapterById[s.chapterId], st = stationOf(ch.id), d = ch.decision && decisions[ch.decision];
  return <aside class="panel glass" aria-label="Story">
    <header><span class="num">{String(st.n).padStart(2, '0')}</span><div><small>{st.landmark}{ch.pillar ? ` · ${ch.pillar}` : ''}</small><h2>{ch.title.join(' ')}</h2></div><button class="iconbtn" aria-label="Hide the story panel" onClick={() => set({ panelOpen: false })}><Icon n="x" /></button></header>
    <div class="scroll">
      {ch.kind === 'cover' && <Cover ch={ch} />}{ch.kind === 'plan' && <PlanStory ch={ch} />}{d && <Decision ch={ch} d={d} />}
      {!s.showAll && <button class="showall" onClick={player.showEverything}>Show everything for this place now</button>}
    </div>
  </aside>;
}
function Cover({ ch }) { return <>
  <Sec id="why" kicker="Why we are here"><p class="big">{ch.intro}</p></Sec>
  <Sec id="facts" title={ch.question}><div class="facts">{ch.facts.map(f => <div class="fact" key={f.value}><b>{f.value}</b><p>{f.label}</p><Ref id={f.ref} /></div>)}</div></Sec>
  <Sec id="premise" kicker="How this works"><p>{ch.premise}</p><ol class="seven">{chapters.filter(c => c.kind === 'decision').map(c => <li key={c.id}><button onClick={() => { if (!c.essential) set({ mode: 'explore' }); player.goChapter(c.id); }}><b>{c.nav}</b><span>{c.title.join(' ')}</span><small>{stationOf(c.id).landmark}</small></button></li>)}</ol><div class="refs">{ch.refs.map(r => <Ref id={r} key={r} />)}</div></Sec>
</>; }
function PlanStory({ ch }) { return <>
  <Sec id="why" kicker={ch.eyebrow}><p class="big">{ch.intro}</p></Sec>
  <Sec id="ask" title={plan.ask.title}><ol class="asks">{plan.ask.items.map(i => <li key={i}>{i}</li>)}</ol><p class="note">{plan.ask.not}</p><h4>{plan.why.title}</h4><p>{plan.why.text}</p></Sec>
  <Sec id="rule" kicker="One rule"><blockquote class="insight"><b>{plan.rule.name}.</b> {plan.rule.text}</blockquote><div class="tworesults"><div><b>1</b>What business outcome did we deliver?</div><div><b>2</b>Who became more capable because of the work?</div></div></Sec>
  <Sec id="grounds" title="Three proving grounds">{plan.grounds.map(g => <div class="card" key={g.id}><h4>{g.name}</h4><p class="muted">{g.where}</p><p>{g.work}</p><ul>{g.results.map(r => <li key={r}>{r}</li>)}</ul><p class="muted">{g.owner}</p><div class="refs">{g.tests.map(t => <button class="ref" key={t} onClick={() => { set({ mode: 'explore' }); player.goChapter(t); }}>Tests: {chapterById[t].nav}</button>)}</div></div>)}<p>{plan.across}</p></Sec>
  <Sec id="first90" title="The first 90 days">{plan.first90.map(f => <div class="row" key={f.when}><b>{f.when}</b><div><h4>{f.title}</h4><p>{f.text}</p></div></div>)}</Sec>
  <Sec id="gates" title="At day 90">{plan.gates.map(g => <div class="row" key={g.id}><b>{g.name}</b><p>{g.text}</p></div>)}</Sec>
  <Sec id="roadmap" title="The road to 2032">{plan.roadmap.map(r => <div class="row" key={r.when}><b>{r.when}</b><div><h4>{r.title}</h4><ul>{r.points.map(p => <li key={p}>{p}</li>)}</ul></div></div>)}</Sec>
  <Sec id="more" kicker="Go deeper"><div class="cta"><button onClick={() => app.library('plan')}>Open the full plan <Icon n="arrow" s={15} /></button><button onClick={() => app.library('measures')}>Thirteen measures</button><button onClick={() => app.library('challenge')}>Challenge the plan</button><a href="./brief.html" target="_blank" rel="noopener">Printable brief</a></div><div class="refs">{ch.refs.map(r => <Ref id={r} key={r} />)}</div></Sec>
</>; }

function Decision({ ch, d }) {
  const s = useStore(), sit = d.situations.find(x => x.id === s.situationId) || d.situations[0], out = s.choice && d.outcomes[sit.id][s.choice], decided = !!out && (s.showAll || s.revealed.outcome), proposed = d.proposed[sit.id];
  return <>
    <Sec id="why" kicker="Why it matters"><p class="big">{ch.opportunity}</p><p class="why">{ch.why} <Ref id={ch.whyRef} /></p></Sec>
    <Sec id="brief" kicker={`${d.name} · ${d.you}`}>
      <div class="board"><small>{d.board.kicker}</small><b>{d.board.title}</b>{d.board.lines.map(l => <span key={l}>{l}</span>)}</div>
      <p>{d.brief}</p>
      <div class="sits" role="group" aria-label="Change the circumstances"><small>Change the circumstances</small>{d.situations.map(x => <button key={x.id} class={x.id === sit.id ? 'on' : ''} aria-pressed={x.id === sit.id} onClick={() => player.setSituation(x.id)}>{x.label}{s.progress[ch.id]?.situations?.[x.id] || x.id === 'base' ? '' : ''}</button>)}</div>
      <p class="note">{sit.note}</p>
    </Sec>
    <Sec id="people" title="The people in the conversation">
      {d.cast.map(c => { const said = s.showAll || s.spoken[`${sit.id}.${c.id}`] || s.speaker === c.id || s.stepIndex > s.steps.findIndex(x => x.id === 'line.' + c.id);
        return <div class={`person ${s.speaker === c.id ? 'speaking' : ''}`} key={c.id}>
          <Portrait d={d.id} c={c} /><div class="who"><b>{c.name}</b><small>{c.role}</small></div>
          <p class={`line ${said ? '' : 'wait'}`}>{said ? `“${sit.lines[c.id]}”` : 'About to speak…'}</p>
          <AskRow d={d} c={c} />
        </div>; })}
    </Sec>
    {s.thread.length > 0 && <section class="sec" id="sec-thread"><h3>Your conversation</h3>{s.thread.map(e => <Turn key={e.id} e={e} d={d} />)}{s.asking && <button class="link" onClick={player.cancelAsk}>Stop this answer</button>}</section>}
    <Sec id="decide" title="Your decision" kicker={d.you}>
      <div class="options">{d.options.map(o => <button key={o.id} class={`option ${s.choice === o.id ? 'on' : ''}`} aria-pressed={s.choice === o.id} onClick={() => player.choose(o.id)}><b>{o.label}</b><span>{o.hint}</span>{decided && proposed.includes(o.id) && <em>Our proposed call here</em>}{decided && s.progress[ch.id]?.tried?.[`${sit.id}.${o.id}`] && s.choice !== o.id && <i>{VERDICT[s.progress[ch.id].tried[`${sit.id}.${o.id}`]]}</i>}</button>)}</div>
      {s.auto && decided && <p class="note">The guided journey chose the proposed call for you. Choose any other option to see where it leads.</p>}
    </Sec>
    {out && <Sec id="outcome" kicker="What happened">
      <div class={`verdict ${out.verdict}`}><span>{VERDICT[out.verdict]}</span><h3>{out.title}</h3></div>
      <p>{out.text} <Ref id={out.ref} /></p>
      <div class="meters" aria-label="What this call moved">{FX.map((n, i) => <div class="meter" key={n}><small>{n}</small><div class="track"><i class={out.fx[i] > 0 ? 'up' : out.fx[i] < 0 ? 'down' : 'flat'} style={{ width: `${Math.abs(out.fx[i]) * 25}%`, [out.fx[i] < 0 ? 'right' : 'left']: '50%' }} /></div><b>{out.fx[i] > 0 ? '+' + out.fx[i] : out.fx[i]}</b></div>)}</div>
      <p class="fine">An illustration of direction from the authored scenario, not a forecast. Try the other calls and circumstances: the best answer changes.</p>
      <Pressure d={d} />
    </Sec>}
    <Sec id="insight" kicker="What we learn"><blockquote class="insight">{d.insight}</blockquote></Sec>
    <Sec id="proposal" kicker="What we propose" title={d.proposal.move}>
      <p class="big">{d.proposal.line}</p>
      <ol class="stepsl">{d.proposal.steps.map(([t, x]) => <li key={t}><b>{t}</b><p>{x}</p></li>)}</ol>
      <div class="owns"><div><small>HR owns</small><ul>{d.proposal.owns.hr.map(x => <li key={x}>{x}</li>)}</ul></div><div><small>Shared</small><ul>{d.proposal.owns.shared.map(x => <li key={x}>{x}</li>)}</ul></div><div><small>The function owns</small><ul>{d.proposal.owns.fn.map(x => <li key={x}>{x}</li>)}</ul></div></div>
      <h4>Where Takeda already stands</h4><p>{d.proposal.today}</p>
      <h4>How we would know</h4><div class="refs">{d.proposal.measures.map(m => <Measure id={m} key={m} />)}</div><p class="note">{d.proposal.check}</p>
    </Sec>
    <Sec id="evidence" title="The evidence behind this"><div class="evlist">{ch.refs.map(r => evidence[r] && <button key={r} class="ev" onClick={() => set({ evidenceOpen: { type: 'evidence', id: r } })}><i>{r}</i><span><b>{evidence[r].title}</b><small>{evidence[r].source} · {evidence[r].date}</small></span></button>)}</div></Sec>
    <Sec id="reflect" kicker="Carry it into your work">
      <label class="reflect">Where does this decision appear in your own work this quarter, and what would you do differently?<textarea rows="3" value={s.notes[ch.id] || ''} onInput={e => saveNote(ch.id, e.target.value)} placeholder="Your note stays on this device." /></label>
      <div class="cta"><button onClick={() => player.goStep(s.steps.findIndex(x => x.id === 'decide'))}><Icon n="replay" s={15} /> Make the call again</button><button onClick={player.nextChapter}>Continue <Icon n="arrow" s={15} /></button></div>
    </Sec>
  </>;
}
function AskRow({ d, c }) { const s = useStore(), [q, setQ] = useState('');
  const send = e => { e.preventDefault(); const t = q.trim(); if (t.length < 3) return; setQ(''); player.ask(c.id, t); };
  return <div class="ask"><div class="qs">{(d.ask[c.id] || []).map(([question], i) => <button key={i} onClick={() => player.ask(c.id, question, i)}>{question}</button>)}</div>
    <form onSubmit={send}><input id={'ask-' + c.id} value={q} maxLength={300} onInput={e => setQ(e.target.value)} placeholder={`Ask ${c.name} your own question`} aria-label={`Ask ${c.name} your own question`} /><button disabled={q.trim().length < 3 || !!s.asking}>Ask</button></form></div>; }
function Turn({ e, d }) { const tag = { authored: 'Authored answer', live: `Live AI${e.model ? ' · ' + e.model : ''}`, demo: 'Demo answer · no model called', pending: 'Thinking…', error: 'Not answered' }[e.source];
  return <div class="turn"><p class="q">You asked {e.name}: {e.q}</p>{e.pending ? <p class="a wait">{e.name} is thinking…</p> : e.error ? <p class="a err">{e.error}</p> : <p class="a">{e.a}</p>}
    <div class="meta"><span class={`src ${e.source}`}>{tag}</span>{(e.refs || []).map(r => <Ref id={r} key={r} />)}{e.a && <button class="link" onClick={() => navigator.clipboard?.writeText(`${e.name}: ${e.a}`)}><Icon n="copy" s={13} /> Copy</button>}</div></div>; }
function Pressure({ d }) { const s = useStore(), [why, setWhy] = useState(''), p = s.pressure;
  return <div class="pressure"><label>Pressure-test your reasoning<textarea rows="2" maxLength={600} value={why} onInput={e => setWhy(e.target.value)} placeholder="In a sentence or two: why this call?" /></label>
    <button disabled={why.trim().length < 8 || p?.pending} onClick={() => player.pressureTest(why.trim())}>{p?.pending ? 'Reading your reasoning…' : 'Challenge my reasoning'}</button>
    {p && !p.pending && (p.error ? <p class="a err">{p.error}</p> : <div class="turn"><p class="a">{p.critique}</p><p class="note"><b>What would change the answer:</b> {p.whatWouldChange}</p><div class="meta"><span class={`src ${p.mode === 'live' ? 'live' : 'demo'}`}>{p.mode === 'live' ? `Live AI · ${p.model}` : 'Demo critique · no model called'}</span>{(p.refs || []).map(r => <Ref id={r} key={r} />)}</div></div>)}</div>; }

// ---------- evidence / measure detail
function Detail() { const s = useStore(), { type, id } = s.evidenceOpen, close = () => set({ evidenceOpen: null });
  useEffect(() => { const k = e => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  if (type === 'measure') { const m = measureById[id]; return <div class="modal" onClick={e => e.target === e.currentTarget && close()}><article class="sheet" role="dialog" aria-label={m.name}><button class="iconbtn close" onClick={close} aria-label="Close"><Icon n="x" /></button><p class="kicker">Measure {m.id}</p><h2>{m.name}</h2><p class="big">{m.purpose}</p><dl><dt>How it is calculated</dt><dd>{m.calc}</dd><dt>Baseline</dt><dd>{m.baseline}</dd><dt>Owner</dt><dd>{m.owner}</dd><dt>Rhythm</dt><dd>{m.cadence}</dd><dt>What to watch for</dt><dd>{m.watch}</dd></dl></article></div>; }
  const e = evidence[id]; return <div class="modal" onClick={ev => ev.target === ev.currentTarget && close()}><article class="sheet" role="dialog" aria-label={e.title}><button class="iconbtn close" onClick={close} aria-label="Close"><Icon n="x" /></button>
    <p class="kicker">{e.id} · {e.kind}</p><h2>{e.title}</h2>
    <dl>{Object.keys(EV_LABELS).filter(k => e[k]).map(k => <><dt>{EV_LABELS[k]}</dt><dd>{e[k]}</dd></>)}</dl>
    <p class="source"><b>{e.source}</b> · {e.date}</p>
    <a class="open" href={e.url} target="_blank" rel="noopener noreferrer">Open the original source <Icon n="arrow" s={15} /></a>
    {usedIn(e.id).length > 0 && <p class="fine">Used in: {usedIn(e.id).join(' · ')}</p>}
    <p class="fine">Summary written for this proposal. Read the source before relying on it; see REFERENCE_AUDIT.md for verification status.</p></article></div>; }

// The supplied film of the original garden, kept as a reference the visitor can watch.
function Film() { const close = () => set({ filmOpen: false });
  useEffect(() => { const a = app.world?.audio, was = a?.vol.muted; a?.set('muted', true); const k = e => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => { removeEventListener('keydown', k); a?.set('muted', was); }; }, []);
  return <div class="modal" onClick={e => e.target === e.currentTarget && close()}><article class="sheet film" role="dialog" aria-label="The original Hirameki Garden film"><button class="iconbtn close" onClick={close} aria-label="Close"><Icon n="x" /></button><p class="kicker">Reference</p><h2>The original Hirameki Garden film</h2><video src="./assets/video/garden-film.mp4" controls autoplay playsinline /><p class="fine">The film supplied with this project. The garden you walk through here is a reconstruction based on it, not the original 3D files.</p></article></div>; }
