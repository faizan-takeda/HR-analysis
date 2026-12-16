// Content preservation: the canonical content files must be byte-identical to the approved baseline, and the inventory must match.
import test from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import vm from 'node:vm';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), base = JSON.parse(readFileSync(join(root, 'docs/baseline/CONTENT_MANIFEST.baseline.json'), 'utf8'));
const sha = f => createHash('sha256').update(readFileSync(f)).digest('hex');
const w = {}; w.window = w; vm.createContext(w);
const files = [...readFileSync(join(root, 'app/index.html'), 'utf8').matchAll(/<script src="(content\/[^"]+)"/g)].map(m => m[1]);
for (const f of files) vm.runInContext(readFileSync(join(root, f), 'utf8'), w); const T = w.T2030;
test('all 15 canonical content files are byte-identical to the baseline', () => {
  const canon = base.files.filter(f => /content\//.test(f.path || f.file || f.name)); assert.equal(canon.length, 15); assert.equal(files.length, 15);
  for (const f of canon) { const rel = f.path || f.file || f.name; const p = join(root, 'content', rel.replace(/^.*content\//, '')); assert.ok(existsSync(p), rel + ' exists'); assert.equal(sha(p), f.sha256, rel + ' unchanged'); }
});
test('inventory matches the canonical baseline: 9 / 7 / 22 / 21 / 66 / 44 / 55 / 13', () => {
  const D = Object.values(T.decisions), n = { chapters: T.chapters.length, modules: D.length, characters: D.reduce((a, d) => a + d.cast.length, 0), situations: D.reduce((a, d) => a + d.situations.length, 0), outcomes: D.reduce((a, d) => a + Object.values(d.outcomes).reduce((b, o) => b + Object.keys(o).length, 0), 0), questions: D.reduce((a, d) => a + Object.values(d.ask).reduce((b, q) => b + q.length, 0), 0), evidence: T.evidence.takeda.length + T.evidence.companies.length + T.evidence.research.length, measures: T.measures.length };
  assert.deepEqual(n, { chapters: 9, modules: 7, characters: 22, situations: 21, outcomes: 66, questions: 44, evidence: 55, measures: 13 });
});
test('every situation has a line for every character, an outcome for every option, and a proposed call', () => {
  for (const d of Object.values(T.decisions)) for (const s of d.situations) { for (const c of d.cast) assert.ok(s.lines[c.id], `${d.id}.${s.id}.${c.id}`); for (const o of d.options) { const out = d.outcomes[s.id][o.id]; assert.ok(out?.title && out.text && out.fx.length === 3 && ['strong', 'mixed', 'costly'].includes(out.verdict), `${d.id}.${s.id}.${o.id}`); } assert.ok(d.proposed[s.id].every(x => d.options.some(o => o.id === x))); }
});
test('every character has an avatar, a voice and a portrait; every chapter has a place in the garden', () => {
  const cast = JSON.parse(readFileSync(join(root, 'app/src/cast.json'), 'utf8')), layout = readFileSync(join(root, 'app/src/world/layout.js'), 'utf8');
  for (const d of Object.values(T.decisions)) for (const c of d.cast) { const k = `${d.id}.${c.id}`; assert.equal(cast[k]?.name, c.name, k); assert.ok(existsSync(join(root, 'app/public/assets/avatars', k + '.glb')), k + ' avatar'); assert.ok(existsSync(join(root, 'app/public/assets/img/portraits', k + '.webp')), k + ' portrait'); }
  assert.equal(new Set(Object.values(cast).map(c => c.avatar)).size, 22, 'each character has a distinct body');
  for (const ch of T.chapters) assert.ok(layout.includes(`id: '${ch.id}'`), ch.id + ' has a station');
});
test('voice manifest only lists recordings that exist, and every id maps to canonical text', () => {
  const man = JSON.parse(readFileSync(join(root, 'app/public/assets/voice/manifest.json'), 'utf8')), lines = Object.fromEntries(JSON.parse(readFileSync(join(root, 'pipeline/voice-lines.json'), 'utf8')).map(l => [l.id, l]));
  for (const id of Object.keys(man)) { assert.ok(existsSync(join(root, 'app/public/assets/voice', id + '.mp3')), id); assert.ok(lines[id], id + ' is a canonical line'); }
});
test('no secrets are packaged', () => {
  assert.ok(!existsSync(join(root, '.env')), '.env must not ship');
  const scan = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.name === 'node_modules' || e.name === 'assets' ? [] : e.isDirectory() ? scan(join(dir, e.name)) : /\.(js|mjs|cjs|jsx|json|md|html|txt|example|cmd|command)$/.test(e.name) ? [join(dir, e.name)] : []);
  for (const f of scan(root)) assert.ok(!/sk-[A-Za-z0-9_-]{20,}|dapi[a-f0-9]{30,}/.test(readFileSync(f, 'utf8')), 'key-like string in ' + f);
});
