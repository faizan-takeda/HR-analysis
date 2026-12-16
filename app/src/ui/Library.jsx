// Evidence & action: the whole strategy without 3D. Same canonical content, same intelligence service.
import { useEffect, useState } from 'preact/hooks';
import { useStore, set, saveNote } from '../story/store.js';
import { chapters, decisions, chapterById, evidenceGroups, evidence, measures, plan, planDepth, stationOf, usedIn, counts, VERDICT } from '../story/content.js';
import { intel } from '../story/intel.js';
import * as player from '../story/player.js';
import { Icon, Ref, Measure } from './App.jsx';
import { app } from '../main.jsx';

const TABS = [['strategy', 'Seven propositions'], ['plan', 'The plan'], ['measures', 'Measures'], ['evidence', 'Evidence library'], ['challenge', 'Challenge the plan'], ['research', 'New research'], ['journey', 'My journey']];
export function Library() {
  const s = useStore(), c = counts();
  return <div class="library">
    <header class="libhead">
      <img src="./assets/img/logo.png" alt="Takeda" /><div><p class="eyebrow">Takeda 2030 · Evidence &amp; action</p><h1>People are our advantage.</h1></div>
      <div class="libtools">{s.webgl ? <button class="btn" onClick={() => app.back()}>← Back to the garden</button> : <span class="pill off"><i />3D is not available on this device. Everything is here.</span>}<a class="btn ghost" href="./brief.html" target="_blank" rel="noopener">Printable brief</a></div>
    </header>
    <nav class="tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={s.libraryTab === k} class={s.libraryTab === k ? 'on' : ''} onClick={() => set({ libraryTab: k })}>{l}</button>)}</nav>
    <main class="libmain" key={s.libraryTab}>
      {s.libraryTab === 'strategy' && <Strategy />}{s.libraryTab === 'plan' && <Plan />}{s.libraryTab === 'measures' && <Measures />}{s.libraryTab === 'evidence' && <Evidence />}{s.libraryTab === 'challenge' && <Challenge />}{s.libraryTab === 'research' && <Research />}{s.libraryTab === 'journey' && <Journey />}
      <p class="fine foot">{c.chapters} chapters · {c.modules} decisions · {c.situations} situations · {c.characters} characters · {c.outcomes} outcomes · {c.questions} authored questions · {c.evidence} sources · {c.measures} measures. People and events in the scenarios are fictional.</p>
    </main>
  </div>;
}
const go = id => { if (!app.world) return; set({ mode: 'explore', phase: 'live' }); app.world.audio.unlock(); player.goChapter(id); };

function Strategy() { const cover = chapters[0];
  return <>
    <section class="hero"><p class="big">{cover.intro}</p><h2>{cover.question}</h2><div class="facts">{cover.facts.map(f => <div class="fact" key={f.value}><b>{f.value}</b><p>{f.label}</p><Ref id={f.ref} /></div>)}</div></section>
    <div class="tworesults wide"><div><b>1</b>What business outcome did we deliver?</div><div><b>2</b>Who became more capable because of the work?</div></div>
    {chapters.filter(c => c.kind === 'decision').map((c, i) => { const d = decisions[c.decision], p = d.proposal; return <article class="prop" key={c.id} id={'prop-' + c.id}>
      <header><span class="num">{i + 1}</span><div><small>{c.nav} · {c.pillar} · {stationOf(c.id).landmark}</small><h2>{c.title.join(' ')}</h2></div>{app.world && <button class="btn ghost" onClick={() => go(c.id)}>Experience it in the garden →</button>}</header>
      <div class="cols"><div><p>{c.opportunity}</p><p class="why">{c.why} <Ref id={c.whyRef} /></p><blockquote class="insight">{d.insight}</blockquote></div>
        <div><h3>{p.move}</h3><p>{p.line}</p><ol class="stepsl">{p.steps.map(([t, x]) => <li key={t}><b>{t}</b><p>{x}</p></li>)}</ol></div></div>
      <div class="owns"><div><small>HR owns</small><ul>{p.owns.hr.map(x => <li key={x}>{x}</li>)}</ul></div><div><small>Shared</small><ul>{p.owns.shared.map(x => <li key={x}>{x}</li>)}</ul></div><div><small>The function owns</small><ul>{p.owns.fn.map(x => <li key={x}>{x}</li>)}</ul></div></div>
      <div class="cols"><div><h4>Where Takeda already stands</h4><p>{p.today}</p></div><div><h4>How we would know</h4><div class="refs">{p.measures.map(m => <Measure id={m} key={m} />)}</div><p class="note">{p.check}</p></div></div>
      <details class="scenario"><summary>The learning scenario: {d.name} — {d.situations.length} situations, {d.options.length} calls, every outcome</summary>
        <p><b>{d.you}</b> {d.brief}</p>
        {d.situations.map(sit => <div class="sitblock" key={sit.id}><h4>{sit.label}</h4><p class="note">{sit.note}</p>
          {d.cast.map(k => <p key={k.id}><b>{k.name}, {k.role}:</b> “{sit.lines[k.id]}”</p>)}
          <table><thead><tr><th>Call</th><th>What happens</th><th>Result · Capability · Trust</th></tr></thead><tbody>{d.options.map(o => { const out = d.outcomes[sit.id][o.id]; return <tr key={o.id} class={d.proposed[sit.id].includes(o.id) ? 'proposed' : ''}><td><b>{o.label}</b><br /><small>{o.hint}</small>{d.proposed[sit.id].includes(o.id) && <em>Proposed</em>}</td><td><span class={`tag ${out.verdict}`}>{VERDICT[out.verdict]}</span> <b>{out.title}.</b> {out.text} <Ref id={out.ref} /></td><td class="fx">{out.fx.map(v => (v > 0 ? '+' : '') + v).join(' · ')}</td></tr>; })}</tbody></table></div>)}
        <h4>Questions you can ask each person</h4>{d.cast.map(k => <div key={k.id}>{(d.ask[k.id] || []).map(([q, a]) => <p key={q}><b>{k.name} — {q}</b><br />{a}</p>)}</div>)}
      </details>
      <div class="refs">{c.refs.map(r => <Ref id={r} key={r} />)}</div>
    </article>; })}
  </>; }

function Plan() { const D = planDepth;
  return <>
    <article class="prop"><h2>{plan.ask.title}</h2><ol class="asks">{plan.ask.items.map(i => <li key={i}>{i}</li>)}</ol><p class="note">{plan.ask.not}</p>
      <div class="cols"><div><h3>{plan.why.title}</h3><p>{plan.why.text}</p></div><div><h3>{plan.rule.name}</h3><p>{plan.rule.text}</p></div></div></article>
    <article class="prop"><h2>Three proving grounds</h2><div class="grid3">{plan.grounds.map(g => <div class="card" key={g.id}><h3>{g.name}</h3><p class="muted">{g.where}</p><p>{g.work}</p><h4>Two results</h4><ul>{g.results.map(r => <li key={r}>{r}</li>)}</ul><p class="muted">{g.owner}</p><div class="refs">{g.tests.map(t => <button class="ref" key={t} onClick={() => { set({ libraryTab: 'strategy' }); setTimeout(() => document.getElementById('prop-' + t)?.scrollIntoView({ behavior: 'smooth' }), 60); }}>Tests: {chapterById[t].nav}</button>)}</div></div>)}</div><p>{plan.across}</p></article>
    <article class="prop"><h2>The first 90 days</h2><div class="grid3">{plan.first90.map(f => <div class="card" key={f.when}><small>{f.when}</small><h3>{f.title}</h3><p>{f.text}</p></div>)}</div>
      <h3>At day 90</h3><div class="grid3">{plan.gates.map(g => <div class="card" key={g.id}><h4>{g.name}</h4><p>{g.text}</p></div>)}</div></article>
    <article class="prop"><h2>The road to 2032</h2><div class="road">{plan.roadmap.map(r => <div key={r.when}><small>{r.when}</small><h4>{r.title}</h4><ul>{r.points.map(p => <li key={p}>{p}</li>)}</ul></div>)}</div></article>
    <article class="prop"><h2>What each call moves</h2><div class="grid3">{plan.ledger.map(l => <div class="card" key={l.id}><h4>{l.name}</h4><p>{l.text}</p></div>)}</div><p class="note">{plan.debrief.intro}</p><div class="grid3">{Object.entries(plan.debrief.profiles).map(([k, [t, x]]) => <div class="card" key={k}><h4>{t}</h4><p>{x}</p></div>)}</div></article>
    <article class="prop"><h2>{D.pipelines.title}</h2><p>{D.pipelines.intro}</p><div class="tablewrap"><table><thead><tr><th></th>{D.pipelines.stages.map(([n, x]) => <th key={n}>{n}<small>{x}</small></th>)}</tr></thead><tbody>{D.pipelines.rows.map(([n, cells]) => <tr key={n}><td><b>{n}</b></td>{cells.map(x => <td key={x}>{x}</td>)}</tr>)}</tbody></table></div><p class="note">{D.pipelines.note}</p></article>
    <article class="prop"><h2>{D.capabilities.title}</h2><div class="grid3">{D.capabilities.rows.map(r => <div class="card" key={r.route}><h4>{r.route}</h4><p class="muted">{r.why}</p><ul>{r.items.map(i => <li key={i}>{i}</li>)}</ul></div>)}</div></article>
    <article class="prop"><h2>{D.shifts.title}</h2><p>{D.shifts.intro}</p>{D.shifts.rows.map(r => <div class="row" key={r.title}><b>{r.title}</b><p>{r.text} <Ref id={r.ref} /></p></div>)}</article>
    <article class="prop"><h2>{D.value.title}</h2><p>{D.value.intro}</p>{D.value.rows.map(r => <div class="row" key={r.lever}><b>{r.lever}</b><div><p>{r.logic}</p><div class="refs">{r.refs.map(x => <Ref id={x} key={x} />)}{r.measures.map(x => <Measure id={x} key={x} />)}</div></div></div>)}</article>
  </>; }

function Measures() { return <><p class="big intro">Thirteen measures. Each has a purpose, a calculation, a baseline, an owner, a rhythm and a warning.</p><div class="grid2">{measures.map(m => <article class="card measurecard" key={m.id}><small>{m.id} · {m.cadence}</small><h3>{m.name}</h3><p>{m.purpose}</p><dl><dt>Calculation</dt><dd>{m.calc}</dd><dt>Baseline</dt><dd>{m.baseline}</dd><dt>Owner</dt><dd>{m.owner}</dd><dt>Watch for</dt><dd>{m.watch}</dd></dl></article>)}</div></>; }

function Evidence() { const [q, setQ] = useState(''), [g, setG] = useState('all'), needle = q.trim().toLowerCase();
  const items = evidenceGroups.filter(x => g === 'all' || x.key === g).flatMap(x => x.items.map(e => evidence[e.id])).filter(e => !needle || Object.values(e).join(' ').toLowerCase().includes(needle));
  return <><div class="filters"><input type="search" value={q} onInput={e => setQ(e.target.value)} placeholder="Search 55 sources: a company, an author, a topic…" aria-label="Search the evidence library" />
    <div class="seg">{[['all', 'All'], ...evidenceGroups.map(x => [x.key, x.label])].map(([k, l]) => <button key={k} class={g === k ? 'on' : ''} onClick={() => setG(k)}>{l}</button>)}</div><span class="muted">{items.length} of {Object.keys(evidence).length}</span></div>
    <div class="grid2">{items.map(e => <article class="card evcard" key={e.id}><small>{e.id} · {e.kind}</small><h3>{e.title}</h3><p>{e.fact || e.did || e.evidence}</p>{e.limits && <p class="note"><b>Limits:</b> {e.limits}</p>}<p><b>For Takeda:</b> {e.move || e.adapt || e.means}</p>
      <p class="muted">{e.source} · {e.date}</p>{usedIn(e.id).length > 0 && <p class="fine">Used in: {usedIn(e.id).join(' · ')}</p>}
      <div class="cta"><button onClick={() => set({ evidenceOpen: { type: 'evidence', id: e.id } })}>Full entry</button><a href={e.url} target="_blank" rel="noopener noreferrer">Open source <Icon n="arrow" s={14} /></a></div></article>)}</div></>; }

function Challenge() { const s = useStore(), rows = planDepth.questions.rows, lenses = [...new Set(rows.map(r => r.lens))], [lens, setLens] = useState(lenses[0]), [q, setQ] = useState(''), [res, setRes] = useState(null);
  const send = async e => { e.preventDefault(); setRes({ pending: true }); try { setRes(await intel.challenge({ lens, question: q.trim().slice(0, 300) })); } catch (err) { setRes({ error: err.message }); } };
  return <><article class="prop"><h2>{planDepth.questions.title}</h2><p>{planDepth.questions.intro}</p>
    <form class="challenge" onSubmit={send}><label>Ask as<select value={lens} onChange={e => setLens(e.target.value)}>{lenses.map(l => <option key={l}>{l}</option>)}</select></label><input value={q} maxLength={300} onInput={e => setQ(e.target.value)} placeholder="Your hardest question about this plan" aria-label="Your question" /><button class="btn" disabled={q.trim().length < 8 || res?.pending}>{res?.pending ? 'Thinking…' : 'Challenge'}</button></form>
    <p class="fine">{!s.intel.online ? 'The intelligence service is not reachable; prepared answers are below.' : s.intel.mode === 'live' ? `Answered by a live model (${s.intel.model}), grounded in this plan and its evidence. AI analysis, not approved content.` : 'Demo mode: no model is called. Your question is matched to the closest prepared answer.'}</p>
    {res && !res.pending && (res.error ? <p class="a err">{res.error}</p> : <div class="turn"><p class="a">{res.answer}</p>{res.unknowns?.length > 0 && <><h4>What we do not know yet</h4><ul>{res.unknowns.map(u => <li key={u}>{u}</li>)}</ul></>}<div class="meta"><span class={`src ${res.mode === 'live' ? 'live' : 'demo'}`}>{res.mode === 'live' ? `Live AI · ${res.model}` : 'Demo answer · no model called'}</span>{(res.refs || []).map(r => <Ref id={r} key={r} />)}</div></div>)}</article>
    <article class="prop"><h2>Prepared answers to ten hard questions</h2>{rows.map(r => <div class="row qa" key={r.q}><b>{r.lens}</b><div><h4>{r.q}</h4><p>{r.a}</p></div></div>)}</article></>; }

function Research() { const s = useStore(), [data, setData] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  useEffect(() => { intel.research().then(setData).catch(e => setErr(e.message)); }, []);
  const refresh = async () => { setBusy(true); setErr(''); try { setData(await intel.refreshResearch()); } catch (e) { setErr(e.message); } setBusy(false); };
  return <article class="prop"><h2>New research</h2><p>The intelligence service can search for recent, relevant publications. Results are kept apart from the approved evidence library and are <b>not approved content</b>: a reviewer must read each source before it informs strategy or training.</p>
    <button class="btn" disabled={busy || !s.intel.online} onClick={refresh}>{busy ? 'Searching…' : 'Look for new research'}</button> {err && <span class="a err">{err}</span>}
    {data?.generatedAt && <p class="fine">Last refreshed {new Date(data.generatedAt).toLocaleString()} · {data.mode === 'live' ? `live search, ${data.model}` : 'demo mode: sample entries from the existing library, no search performed'}{data.droppedUnverified ? ` · ${data.droppedUnverified} unverified links dropped` : ''}</p>}
    <div class="grid2">{(data?.items || []).map(it => <article class="card evcard" key={it.url}><small>Unreviewed · {it.source} · {it.date}</small><h3>{it.title}</h3><p>{it.summary}</p><p class="note">{it.why}</p><div class="cta"><a href={it.url} target="_blank" rel="noopener noreferrer">Open source <Icon n="arrow" s={14} /></a></div></article>)}</div>
    {data && !data.items?.length && <p class="muted">Nothing fetched yet.</p>}</article>; }

function Journey() { const s = useStore(), ds = chapters.filter(c => c.kind === 'decision');
  return <article class="prop"><h2>My inspiration journey</h2><p>A record of what you have explored on this device: places visited, circumstances tried, calls made and questions asked. It is not a score and not a rating of you; finishing a scenario is not proof of proficiency.</p>
    <div class="grid2">{ds.map(c => { const d = decisions[c.decision], p = s.progress[c.id] || {}, tried = Object.keys(p.tried || {}).length, total = d.situations.length * d.options.length, sits = new Set(['base', ...Object.keys(p.situations || {})]).size;
      return <div class="card" key={c.id}><small>{stationOf(c.id).landmark}</small><h3>{c.nav}: {d.name}</h3>
        <div class="bars"><label>Calls explored<progress max={total} value={tried} /><span>{tried} of {total}</span></label><label>Circumstances<progress max={d.situations.length} value={p.visited || p.decided ? sits : 0} /><span>{p.visited || p.decided ? sits : 0} of {d.situations.length}</span></label></div>
        <p class="muted">{p.asked ? `${p.asked} question${p.asked > 1 ? 's' : ''} asked` : 'No questions asked yet'}{p.pressured ? ' · reasoning pressure-tested' : ''}</p>
        <label class="reflect">Where does this appear in your work?<textarea rows="2" value={s.notes[c.id] || ''} onInput={e => saveNote(c.id, e.target.value)} placeholder="Your note stays on this device." /></label>
        {app.world && <button class="btn ghost" onClick={() => go(c.id)}>{p.decided ? 'Try another call' : 'Go there'} →</button>}</div>; })}</div></article>; }
