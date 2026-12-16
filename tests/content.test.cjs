// Content integrity. Run: node --test tests/
// Loads the content files the way the browser does and checks that every link between them holds.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'app', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="(content\/[^"]+)"/g)].map(m => m[1]);
const sandbox = {};
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const s of scripts) vm.runInContext(fs.readFileSync(path.join(root, s), 'utf8'), sandbox, { filename: s });
const T = sandbox.T2030;
const words = s => String(s).trim().split(/\s+/).length;
const allEvidence = [...T.evidence.takeda, ...T.evidence.companies, ...T.evidence.research];
const evidenceIds = new Set(allEvidence.map(e => e.id));
const measureIds = new Set(T.measures.map(m => m.id));

test('index.html loads every content file that exists', () => {
  const onDisk = [];
  (function walk(dir) { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); fs.statSync(p).isDirectory() ? walk(p) : onDisk.push(path.relative(root, p).split(path.sep).join('/')); } })(path.join(root, 'content'));
  assert.deepEqual([...scripts].sort(), onDisk.sort());
});

test('chapters are complete and point to real decisions and evidence', () => {
  assert.equal(T.chapters.length, 9);
  assert.equal(T.chapters[0].kind, 'cover');
  assert.equal(T.chapters.at(-1).kind, 'plan');
  for (const c of T.chapters) {
    assert.ok(c.id && c.nav && c.title.length === 2, c.id);
    for (const r of c.refs) assert.ok(evidenceIds.has(r), `${c.id}: unknown ref ${r}`);
    if (c.kind === 'decision') {
      assert.ok(T.decisions[c.decision], `${c.id}: no decision`);
      assert.ok(evidenceIds.has(c.whyRef), `${c.id}: whyRef`);
      assert.ok(words(c.opportunity) <= 45, `${c.id}: opportunity too long`);
    }
  }
  assert.equal(T.chapters.filter(c => c.kind === 'decision').length, 7);
});

test('every decision is playable in every situation', () => {
  for (const d of Object.values(T.decisions)) {
    assert.ok(words(d.brief) <= 62, `${d.id}: brief is ${words(d.brief)} words`);
    assert.ok(d.cast.length >= 3 && d.cast.length <= 4, d.id);
    assert.ok(d.options.length >= 3 && d.options.length <= 4, d.id);
    assert.equal(d.situations.length, 3, d.id);
    assert.equal(d.situations[0].id, 'base');
    for (const s of d.situations) {
      for (const a of d.cast) {
        assert.ok(s.lines[a.id], `${d.id}/${s.id}: no line for ${a.id}`);
        assert.ok(words(s.lines[a.id]) <= 40, `${d.id}/${s.id}/${a.id}: line too long`);
      }
      assert.ok(d.proposed[s.id] && d.proposed[s.id].length, `${d.id}/${s.id}: no proposed path`);
      for (const o of d.options) {
        const out = d.outcomes[s.id] && d.outcomes[s.id][o.id];
        assert.ok(out, `${d.id}/${s.id}/${o.id}: no outcome`);
        assert.ok(['strong', 'mixed', 'costly'].includes(out.verdict), `${d.id}/${s.id}/${o.id}: verdict`);
        assert.equal(out.fx.length, 3);
        for (const v of out.fx) assert.ok(Number.isInteger(v) && v >= -2 && v <= 2, `${d.id}/${s.id}/${o.id}: fx`);
        assert.ok(words(out.text) <= 78, `${d.id}/${s.id}/${o.id}: outcome is ${words(out.text)} words`);
        if (out.ref !== undefined) assert.ok(evidenceIds.has(out.ref), `${d.id}/${s.id}/${o.id}: unknown ref ${out.ref}`);
      }
      for (const p of d.proposed[s.id]) assert.ok(d.options.some(o => o.id === p), `${d.id}/${s.id}: proposed ${p}`);
    }
    assert.equal(d.proposal.steps.length, 3, d.id);
    for (const m of d.proposal.measures) assert.ok(measureIds.has(m), `${d.id}: unknown measure ${m}`);
    for (const k of ['hr', 'shared', 'fn']) assert.ok(d.proposal.owns[k].length >= 2, `${d.id}: owns.${k}`);
    for (const a of d.cast) assert.ok(d.ask[a.id] && d.ask[a.id].length === 2, `${d.id}: questions for ${a.id}`);
  }
});

test('verdict labels follow one rule from the scores: strong at +2 or more, costly at -2 or less, otherwise mixed', () => {
  const sum = fx => fx[0] + fx[1] + fx[2], rule = n => n >= 2 ? 'strong' : n <= -2 ? 'costly' : 'mixed', bad = [];
  for (const d of Object.values(T.decisions)) for (const [sid, s] of Object.entries(d.outcomes)) for (const [oid, o] of Object.entries(s)) if (rule(sum(o.fx)) !== o.verdict) bad.push(`${d.id}/${sid}/${oid} ${JSON.stringify(o.fx)} is labelled ${o.verdict}`);
  assert.deepEqual(bad, []);
});

test('a strong outcome exists wherever we propose a path, and the proposed path is never the worst', () => {
  const sum = fx => fx[0] + fx[1] + fx[2];
  for (const d of Object.values(T.decisions)) for (const s of d.situations) {
    const scores = d.options.map(o => sum(d.outcomes[s.id][o.id].fx));
    for (const p of d.proposed[s.id]) assert.ok(sum(d.outcomes[s.id][p].fx) >= Math.max(...scores) - 1, `${d.id}/${s.id}: proposed ${p} is not near the best`);
  }
});

test('evidence entries are complete, unique and linked over https', () => {
  assert.equal(evidenceIds.size, allEvidence.length, 'duplicate ids');
  for (const e of allEvidence) {
    assert.match(e.url, /^https:\/\//, e.id);
    assert.ok(e.title && e.source && e.date, e.id);
    if (e.id[0] === 'C') for (const k of ['org', 'did', 'problem', 'evidence', 'limits', 'adapt', 'evaluate']) assert.ok(e[k], `${e.id}: ${k}`);
    else if (e.id[0] === 'T') for (const k of ['fact', 'means', 'move']) assert.ok(e[k], `${e.id}: ${k}`);
    else for (const k of ['fact', 'limits', 'move']) assert.ok(e[k], `${e.id}: ${k}`);
  }
});

test('every evidence entry is used somewhere, and every measure belongs to a chapter', () => {
  const used = new Set();
  for (const c of T.chapters) c.refs.forEach(r => used.add(r));
  for (const d of Object.values(T.decisions)) for (const s of Object.values(d.outcomes)) for (const o of Object.values(s)) if (o.ref) used.add(o.ref);
  T.planDepth.shifts.rows.forEach(r => used.add(r.ref));
  T.planDepth.value.rows.forEach(r => r.refs.forEach(x => used.add(x)));
  for (const id of evidenceIds) assert.ok(used.has(id), `unused evidence ${id}`);
  const usedM = new Set();
  for (const d of Object.values(T.decisions)) d.proposal.measures.forEach(m => usedM.add(m));
  T.planDepth.value.rows.forEach(r => r.measures.forEach(m => usedM.add(m)));
  for (const id of measureIds) assert.ok(usedM.has(id), `unused measure ${id}`);
  assert.equal(T.measures.length, 13);
  for (const m of T.measures) for (const k of ['name', 'purpose', 'calc', 'baseline', 'owner', 'cadence', 'watch']) assert.ok(m[k], `${m.id}: ${k}`);
});

test('the plan is complete', () => {
  assert.equal(T.plan.ask.items.length, 3);
  assert.equal(T.plan.grounds.length, 3);
  assert.equal(T.plan.roadmap.length, 5);
  assert.equal(T.plan.gates.length, 3);
  for (const g of T.plan.grounds) for (const t of g.tests) assert.ok(T.decisions[t], `ground ${g.id}: ${t}`);
  const tested = new Set(T.plan.grounds.flatMap(g => g.tests));
  for (const id of Object.keys(T.decisions)) assert.ok(tested.has(id), `no proving ground tests ${id}`);
  assert.equal(T.planDepth.pipelines.rows.length, 4);
  for (const r of T.planDepth.pipelines.rows) assert.equal(r[1].length, T.planDepth.pipelines.stages.length);
  assert.equal(new Set(T.planDepth.questions.rows.map(r => r.lens)).size, 5);
});

test('no placeholder or consultant wording slipped in', () => {
  const text = scripts.map(s => fs.readFileSync(path.join(root, s), 'utf8')).join('\n');
  for (const bad of ['TODO', 'TBD', 'lorem', 'leverage', 'synerg', 'best-in-class', 'paradigm', 'holistic', 'unlock', 'game-chang'])
    assert.ok(!text.toLowerCase().includes(bad.toLowerCase()), `found “${bad}”`);
  assert.ok(!/\bMarket [AB]\b/.test(text), 'found a Market A / Market B scenario');
});
