// Visual QA: starts the real server, opens the real app in headless Chromium and saves screenshots.
// usage: node qa/shot.cjs <outDir> <scenario...>      scenarios: welcome | st:<chapterId>[:step] | library:<tab> | overview | roam
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { spawn } = require('node:child_process'); const path = require('node:path'); const fs = require('node:fs');
const out = path.resolve(process.argv[2] || 'qa/screenshots'), scenarios = process.argv.slice(3); fs.mkdirSync(out, { recursive: true });
const PORT = process.env.QA_PORT || '5199', W = +(process.env.QA_W || 1280), H = +(process.env.QA_H || 720), Q = process.env.QA_QUALITY || 'qa';
(async () => {
  const srv = spawn(process.execPath, ['start.mjs'], { cwd: path.join(__dirname, '..'), env: { ...process.env, APP_PORT: PORT, NO_OPEN: '1', PROVIDER: 'mock' }, stdio: 'pipe' });
  await new Promise(r => srv.stdout.on('data', d => String(d).includes('running') && r()));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H } }); const errors = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text().slice(0, 400)); }); p.on('pageerror', e => errors.push('PAGEERROR: ' + String(e.stack || e).slice(0, 600)));
  const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);
  const frames = async (n, dt = 0.25) => { for (let i = 0; i < n; i++) await p.evaluate(d => window.__app.world.engine.step(d, 1), dt); };
  const sharp = require(process.env.SHARP || 'sharp');
  // WebGL under software rendering makes full-page capture extremely slow, so capture the 3D canvas and the interface separately and composite them.
  const snap = async name => {
    const gl = await p.evaluate(() => { const e = window.__app.world?.engine; if (!e) return null; const c = document.getElementById('world'); const d = c.toDataURL('image/jpeg', 0.93); c.style.visibility = 'hidden'; document.body.style.background = 'transparent'; return d; });
    const ui = await p.screenshot({ omitBackground: !!gl, timeout: 120000 });
    await p.evaluate(() => { const c = document.getElementById('world'); c.style.visibility = ''; document.body.style.background = ''; });
    const file = path.join(out, name + '.jpg');
    if (gl) await sharp(Buffer.from(gl.split(',')[1], 'base64')).resize(W, H, { fit: 'fill' }).composite([{ input: ui }]).jpeg({ quality: 90 }).toFile(file); else await sharp(ui).jpeg({ quality: 90 }).toFile(file);
    log('saved', name);
  };
  try {
    await p.goto(`http://127.0.0.1:${PORT}/?qa&manual&quality=${Q}`, { waitUntil: 'load', timeout: 60000 }); await p.addStyleTag({ content: '*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' });
    const needWorld = scenarios.some(s => !s.startsWith('library'));
    if (needWorld) { await p.waitForFunction(() => window.__state && window.__state.phase !== 'loading', null, { timeout: 280000, polling: 500 }); log('phase', await p.evaluate(() => window.__state.phase + ' ' + (window.__state.loadError || ''))); await frames(1); log('first frame; stats', JSON.stringify(await p.evaluate(() => { const w = window.__app.world, i = w.engine.renderer.info; return { tris: i.render.triangles, calls: i.render.calls, grass: w.plants.grassCount, treeTris: Math.round(w.plants.triCount), v: w.plants.variantTris }; }))); }
    for (const sc of scenarios) {
      const [kind, a, b2] = sc.split(':');
      if (kind === 'welcome') { await frames(2); await snap('welcome'); }
      else if (kind === 'library') { await p.evaluate(t => window.__app.library(t), a); await p.waitForTimeout(600); await snap('library-' + a); }
      else if (kind === 'overview') { await p.evaluate(() => { window.__state.phase === 'welcome' && window.__app.begin('explore'); window.__player.overview(); window.__app.world.director.skip(); }); await frames(3); await snap('overview'); }
      else if (kind === 'fly') {   // real (non-reduced) flight: step the simulation without drawing, then draw one frame mid-flight
        const r = await p.evaluate(async id => { const w = window.__app.world, d = w.director; d.setReduced(false); w.engine.scene.visible = false; let done = false; d.flyTo(id).then(() => { done = true; }); for (let i = 0; i < 9; i++) w.engine.step(0.25, 1); const mid = d.flying, bpos = w.butterflies.guide.pos.toArray().map(v => +v.toFixed(1)), cpos = w.engine.camera.position.toArray().map(v => +v.toFixed(1)); w.engine.scene.visible = true; return { mid, bpos, cpos }; }, a);
        await frames(1, 0.05); await snap('fly-' + a);
        const end = await p.evaluate(async () => { const w = window.__app.world; w.engine.scene.visible = false; for (let i = 0; i < 40; i++) w.engine.step(0.25, 1); await new Promise(r => setTimeout(r, 50)); w.engine.scene.visible = true; return { flying: w.director.flying, cam: w.engine.camera.position.toArray().map(v => +v.toFixed(1)) }; });
        log('flight', JSON.stringify(r), '→', JSON.stringify(end));
      }
      else if (kind === 'story') {   // a populated moment: someone speaking with subtitle, panel filled, decision made
        await p.evaluate(id => { window.__state.mode = 'explore'; window.__state.phase = 'live'; window.__player.goChapter(id, { autoplay: false, instant: true }); }, a);
        await p.waitForFunction(id => window.__app.world.cast.people.length === window.T2030.decisions[window.T2030.chapters.find(c => c.id === id).decision].cast.length, a, { timeout: 120000, polling: 300 });
        await p.evaluate(id => { const w = window.__app.world, T = window.T2030, d = T.decisions[T.chapters.find(c => c.id === id).decision], c = d.cast[1]; w.setSpeaker(c.id); w.speakerShot(id, c.id, 0); Object.assign(window.__state, { speaker: c.id, caption: { who: c.name, role: c.role, text: d.situations[0].lines[c.id] }, spoken: { ['base.' + d.cast[0].id]: true }, revealed: { why: true, brief: true, people: true }, stepIndex: 3 }); window.__player.showEverything(); window.__state.showAll = false; }, a);
        await frames(3, 0.3); await snap('story-' + a + '-speaking');
        await p.evaluate(id => { const T = window.T2030, d = T.decisions[T.chapters.find(c => c.id === id).decision]; Object.assign(window.__state, { choice: d.proposed.base[0], caption: null, speaker: null }); window.__player.showEverything(); }, a); await p.waitForTimeout(300);
        await p.evaluate(() => document.querySelector('#sec-decide')?.scrollIntoView()); await p.waitForTimeout(400); await snap('story-' + a + '-decision');
      }
      else if (kind === 'st') {
        await p.evaluate(([id, step]) => { const A = window.__app, P = window.__player; if (window.__state.phase !== 'live') { window.__state.mode = 'explore'; window.__state.phase = 'live'; } P.goChapter(id, { autoplay: false, instant: true }); if (step === 'all') P.showEverything(); }, [a, b2 || '']);
        await p.waitForFunction(id => { const w = window.__app.world, d = window.T2030.decisions[id]; return !d || w.cast.people.length === d.cast.length || ['people', 'plan'].includes(id); }, a, { timeout: 120000, polling: 300 }).catch(() => log('cast timeout'));
        if (b2 && b2.startsWith('speak')) await p.evaluate(id => { const w = window.__app.world, c = w.cast.people[+(id.split('-')[1] || 0)]; w.setSpeaker(c.id); w.speakerShot(window.__state.chapterId, c.id, 0); window.__state.caption = { who: c.info.name, role: 'speaking', text: 'Close-up check: lips, eyes, hair and clothing should read as a real person.' }; }, b2);
        if (b2 === 'group') await p.evaluate(() => { const w = window.__app.world, s = w.director; s.shot(s.poses.group(window.__stations[window.__state.chapterId]), 0); });
        if (b2 && b2.startsWith('face')) { await frames(2, 0.3); await p.evaluate(id => { const w = window.__app.world, c = w.cast.people[+(id.split('-')[1] || 0)]; w.speakerShot(window.__state.chapterId, c.id, 0); w.engine.step(0.01, 1); for (const o of c.morphs) { const D = o.morphTargetDictionary, I = o.morphTargetInfluences; I.fill(0); for (const k of ['blinkL', 'blinkR', 'v_aa', 'jawOpen', 'smileL', 'smileR']) if (D[k] !== undefined) I[D[k]] = k === 'jawOpen' ? 0.5 : 1; } w.engine.renderer.render(w.engine.scene, w.engine.camera); window.__faceInfo = c.morphs.map(o => Object.keys(o.morphTargetDictionary).length); }, b2); log('morph meshes', JSON.stringify(await p.evaluate(() => window.__faceInfo))); await snap('st-' + a + '-' + b2); continue; }
        await frames(+(process.env.QA_FRAMES || 3), 0.3); await snap('st-' + a + (b2 ? '-' + b2 : ''));
      }
    }
    log('stats', JSON.stringify(await p.evaluate(() => { const w = window.__app.world; if (!w) return null; const i = w.engine.renderer.info; return { tris: i.render.triangles, calls: i.render.calls, geos: i.memory.geometries, tex: i.memory.textures, grass: w.plants.grassCount, treeTris: Math.round(w.plants.triCount) }; })));
  } catch (e) { log('FAIL', e.message.slice(0, 300)); }
  console.log(errors.length ? 'CONSOLE:\n' + [...new Set(errors)].slice(0, 25).join('\n') : 'no console errors');
  await b.close(); srv.kill();
})();
