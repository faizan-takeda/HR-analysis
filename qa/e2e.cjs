// End-to-end check in a real browser (headless Chromium): the guided journey plays by itself, decisions resolve from canonical
// outcomes, every situation × option shows the authored result, conversations, pressure-test, evidence, library, keyboard, mobile, no-WebGL.
// Rendering is not exercised here (motion is reduced and frames are not drawn) so the run is fast and deterministic; see qa/shot.cjs for pictures.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { spawn } = require('node:child_process'); const path = require('node:path'); const fs = require('node:fs');
const PORT = process.env.QA_PORT || '5198', U = `http://127.0.0.1:${PORT}`, out = path.join(__dirname, 'screenshots'); fs.mkdirSync(out, { recursive: true });
const results = []; const ok = (name, cond, detail = '') => { results.push({ name, pass: !!cond, detail: cond ? '' : String(detail).slice(0, 200) }); console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : '  → ' + String(detail).slice(0, 200))); };
(async () => {
  try { fs.rmSync(path.join(__dirname, '..', 'intelligence', 'data', 'research.json')); } catch {}   // research refresh has a ten-minute cooldown; start clean
  const srv = spawn(process.execPath, ['start.mjs'], { cwd: path.join(__dirname, '..'), env: { ...process.env, APP_PORT: PORT, NO_OPEN: '1', PROVIDER: 'mock' }, stdio: 'pipe' });
  await new Promise(r => srv.stdout.on('data', d => String(d).includes('running') && r()));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }); const p = await ctx.newPage(); const errors = [];
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); }); p.on('pageerror', e => errors.push('PAGEERROR ' + String(e.stack || e).slice(0, 400)));
  const st = () => p.evaluate(() => ({ phase: __state.phase, ch: __state.chapterId, step: __state.steps[__state.stepIndex]?.id, playing: __state.playing, choice: __state.choice, sit: __state.situationId, mode: __state.mode, count: __state.countdown?.label, cap: __state.caption?.who }));
  const until = (fn, arg, ms = 30000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 100 }).then(() => true).catch(() => false);
  const T = () => p.evaluate(() => window.T2030);
  try {
    // ---------- 1. load and begin the guided journey
    await p.goto(`${U}/?qa&manual&quality=qa`, { waitUntil: 'load' });
    ok('world loads without a load error', await until(() => window.__state?.phase === 'welcome', null, 120000), JSON.stringify(await st()));
    await p.evaluate(() => { __app.world.director.setReduced(true); });
    const content = await T();
    await p.click('.choice.primary');
    ok('begin: live, guided mode, first place is People', await until(() => __state.phase === 'live' && __state.chapterId === 'people' && __state.mode === 'journey'));
    ok('sound engine unlocks on the first click', await p.evaluate(() => __app.world.audio.unlocked));
    ok('cover content appears by itself (intro, then facts)', await until(() => document.querySelector('#sec-why') && document.querySelectorAll('#sec-facts .fact').length === 3), await p.evaluate(() => document.querySelector('.panel')?.innerText.slice(0, 200)));
    ok('journey advances by itself to the next essential place (Deploy)', await until(() => __state.chapterId === 'deploy', null, 40000), JSON.stringify(await st()));
    ok('each person speaks in turn with a subtitle', await until(() => __state.caption && __state.speaker && document.querySelector('.caption p')?.textContent.length > 20, null, 20000), JSON.stringify(await st()));
    ok('four characters are on stage at Innovation Island', await until(() => __app.world.cast.people.length === 4));
    ok('decision shows a visible countdown to the proposed call', await until(() => __state.steps[__state.stepIndex]?.id === 'decide' && /Continuing with/.test(__state.countdown?.label || ''), null, 30000), JSON.stringify(await st()));
    ok('all four options are visible as buttons without any click', (await p.locator('#sec-decide .option').count()) === 4);
    ok('journey takes the proposed call and shows the authored outcome', await until(() => __state.choice === 'c' && document.querySelector('.verdict h3')?.textContent === window.T2030.decisions.deploy.outcomes.base.c.title, null, 20000), JSON.stringify(await st()));
    ok('three meters show result, capability, trust', (await p.locator('.meter').count()) === 3);
    ok('insight, proposal and evidence reveal by themselves', await until(() => document.querySelector('#sec-insight') && document.querySelector('#sec-proposal') && document.querySelectorAll('#sec-evidence .ev').length === window.T2030.chapters.find(c => c.id === 'deploy').refs.length, null, 40000), JSON.stringify(await st()));
    // ---------- 2. controls: pause, keyboard, step dots
    await p.evaluate(() => __player.hold()); ok('pause stops playback', !(await st()).playing);
    await p.keyboard.press('Space'); ok('Space resumes', await until(() => __state.playing));
    await p.evaluate(() => __player.hold());
    const btnNames = await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => !(b.textContent.trim() || b.getAttribute('aria-label') || b.title)).length);
    ok('every button has a visible or accessible name', btnNames === 0, btnNames + ' unnamed');
    ok('transport shows Back, Play/Pause and Next with text labels', await p.evaluate(() => ['Back', 'Play', 'Next'].every(t => [...document.querySelectorAll('.transport .tbtn em')].some(e => e.textContent.includes(t)))));
    // ---------- 3. explore: change circumstances, choose, replay
    await p.click('.modes button:nth-child(2)'); await p.click('.rail li:nth-child(5) button');
    ok('rail click goes to Grow in explore mode', await until(() => __state.chapterId === 'grow' && __state.mode === 'explore'));
    ok('explore waits at the decision instead of choosing for you', await until(() => __state.steps[__state.stepIndex]?.id === 'decide' && !__state.countdown && !__state.choice, null, 30000), JSON.stringify(await st()));
    await p.click('#sec-decide .option:nth-child(2)');
    ok('choosing "Kenji leads alone" shows its authored outcome', await until(() => document.querySelector('.verdict h3')?.textContent === window.T2030.decisions.grow.outcomes.base.b.title, null, 15000), await p.evaluate(() => document.querySelector('.verdict')?.innerText));
    await p.evaluate(() => __player.hold()); await p.click('.sits button:nth-child(4)');
    ok('changing the circumstances resets the decision and replays the new lines', await until(() => __state.situationId === window.T2030.decisions.grow.situations[2].id && __state.choice === null && __state.playing), JSON.stringify(await st()));
    ok('the new situation line is the canonical one', await until(() => [...document.querySelectorAll('.person .line')].some(l => l.textContent.includes(window.T2030.decisions.grow.situations[2].lines.ana.slice(0, 40))), null, 20000));
    // ---------- 4. conversation: authored question, own question with history, pressure-test
    await until(() => __state.steps[__state.stepIndex]?.id === 'decide', null, 20000);
    await p.click('.person:nth-child(2) .qs button:first-child');
    ok('authored question returns the authored answer, labelled as authored', await until(() => { const t = document.querySelector('.turn'); return t && t.querySelector('.a')?.textContent === window.T2030.decisions.grow.ask.site[0][1] && /Authored/.test(t.querySelector('.src')?.textContent); }, null, 15000), await p.evaluate(() => document.querySelector('.turn')?.innerText));
    await until(() => !__state.asking, null, 15000);
    await p.fill('#ask-ken', 'What worries you most about leading this alone?'); await p.press('#ask-ken', 'Enter');
    ok('own question is answered through the service and labelled demo (no model called)', await until(() => { const t = [...document.querySelectorAll('.turn')].pop(); return t && /Demo answer/.test(t.querySelector('.src')?.textContent || '') && t.querySelector('.a')?.textContent.length > 20; }, null, 20000), await p.evaluate(() => [...document.querySelectorAll('.turn')].pop()?.innerText));
    await until(() => !__state.asking, null, 15000);
    await p.click('#sec-decide .option:nth-child(1)'); await until(() => document.querySelector('.pressure textarea'), null, 15000); await p.evaluate(() => __player.hold());
    await p.fill('.pressure textarea', 'Ana has done it six times so the risk is lowest with her leading.'); await p.click('.pressure > button');
    ok('pressure-test returns a critique and what would change the answer', await until(() => document.querySelector('.pressure .turn .a')?.textContent.length > 20 && /What would change/.test(document.querySelector('.pressure .turn')?.textContent || ''), null, 20000), await p.evaluate(() => document.querySelector('.pressure')?.innerText.slice(0, 300)));
    // ---------- 5. evidence detail
    await p.evaluate(() => __player.showEverything()); await p.click('#sec-evidence .ev:first-child');
    const ev = await p.evaluate(() => ({ href: document.querySelector('.sheet a.open')?.href, rel: document.querySelector('.sheet a.open')?.rel, target: document.querySelector('.sheet a.open')?.target, title: document.querySelector('.sheet h2')?.textContent }));
    const firstRef = content.chapters.find(c => c.id === 'grow').refs[0], all = [...content.evidence.takeda, ...content.evidence.companies, ...content.evidence.research], src = all.find(e => e.id === firstRef);
    ok('evidence opens with the canonical title and a safe external link', ev.title === src.title && ev.href === new URL(src.url).href && /noopener/.test(ev.rel) && ev.target === '_blank', JSON.stringify(ev));
    await p.keyboard.press('Escape'); ok('Escape closes the evidence sheet', await until(() => !document.querySelector('.sheet')));
    // ---------- 6. every situation × option shows the authored outcome; every line is the canonical line
    let bad = [], n = 0;
    for (const d of Object.values(content.decisions)) {
      const chId = content.chapters.find(c => c.decision === d.id).id;
      await p.evaluate(id => { __player.goChapter(id, { autoplay: false, instant: true }); __player.showEverything(); }, chId);
      for (const s of d.situations) {
        await p.evaluate(sid => { __state.situationId = sid; __state.choice = null; }, s.id);
        for (const o of d.options) { n++; await p.evaluate(oid => __player.choose(oid), o.id); const exp = d.outcomes[s.id][o.id];
          const good = await until(([t, x]) => document.querySelector('.verdict h3')?.textContent === t && document.querySelector('#sec-outcome')?.textContent.includes(x), [exp.title, exp.text.slice(0, 60)], 6000); if (!good) bad.push(`${d.id}.${s.id}.${o.id}`); }
        const lines = await p.evaluate(() => [...document.querySelectorAll('.person .line')].map(l => l.textContent)); for (const c of d.cast) if (!lines.some(l => l.includes(s.lines[c.id]))) bad.push(`line ${d.id}.${s.id}.${c.id}`);
      }
      await p.evaluate(() => __player.hold());
    }
    ok(`all ${n} outcomes and all situation lines render exactly as authored`, n === 66 && bad.length === 0, bad.join(', '));
    // ---------- 7. plan place, whole garden, walking
    await p.evaluate(() => __player.goChapter('plan'));
    ok('the plan place reveals the ask, the rule and the proving grounds by itself', await until(() => document.querySelectorAll('#sec-ask .asks li').length === 3 && document.querySelector('#sec-rule') && document.querySelectorAll('#sec-grounds .card').length === 3, null, 40000), JSON.stringify(await st()));
    await p.click('.rail-actions button:first-child'); ok('whole-garden view shows nine clickable place labels', await until(() => document.querySelectorAll('.beacon').length === 9));
    await p.click('.rail-actions button:nth-child(2)'); ok('walk mode turns on with a plain-language hint', await until(() => __state.roam && /Click the ground/.test(document.querySelector('.hint')?.textContent || '')));
    await p.evaluate(() => __player.roam(false));
    await p.click('.rail-actions button:nth-child(3)');
    ok('garden film opens and its file is served', await until(() => !!document.querySelector('.sheet.film video')) && await p.evaluate(async () => (await fetch(document.querySelector('.sheet.film video').src, { method: 'HEAD' })).ok));
    await p.keyboard.press('Escape'); ok('Escape closes the film', await until(() => !document.querySelector('.sheet.film')));
    // ---------- 8. evidence & action pages
    await p.click('.modes button:nth-child(3)'); ok('Evidence & action opens', await until(() => __state.phase === 'library' && document.querySelectorAll('.prop').length >= 7));
    await p.click('.tabs button:nth-child(4)'); ok('evidence library lists all 55 sources', await until(() => document.querySelectorAll('.evcard').length === 55), await p.evaluate(() => document.querySelectorAll('.evcard').length));
    await p.fill('.filters input', 'Bidwell'); ok('search narrows the library', await until(() => { const n = document.querySelectorAll('.evcard').length; return n >= 1 && n < 10; }));
    const links = await p.evaluate(() => [...document.querySelectorAll('.evcard a')].every(a => a.target === '_blank' && /noopener/.test(a.rel) && /^https:/.test(a.href))); ok('source links are https, open in a new tab, noopener', links);
    await p.click('.tabs button:nth-child(3)'); ok('thirteen measures', await until(() => document.querySelectorAll('.measurecard').length === 13));
    await p.click('.tabs button:nth-child(2)'); ok('plan page shows gates, road map and depth tables', await until(() => document.querySelectorAll('.road > div').length === 5 && document.querySelector('.tablewrap table')));
    await p.click('.tabs button:nth-child(5)'); await p.fill('.challenge input', 'Why should we add this during a transformation?'); await p.click('.challenge .btn');
    ok('challenge returns a grounded answer labelled demo', await until(() => /Demo answer/.test(document.querySelector('.prop .turn .src')?.textContent || ''), null, 20000));
    ok('ten prepared hard questions are shown in full', (await p.locator('.qa').count()) === 10);
    await p.click('.tabs button:nth-child(6)'); await p.click('.prop .btn');
    ok('research refresh returns items marked unreviewed', await until(() => document.querySelectorAll('.evcard').length > 0 && /Unreviewed/.test(document.querySelector('.evcard small')?.textContent || ''), null, 20000));
    await p.click('.tabs button:nth-child(7)'); ok('my journey shows progress recorded for Grow', await until(() => /of 9/.test(document.querySelector('.bars')?.textContent || '') && [...document.querySelectorAll('.bars span')].some(s => /^[1-9]/.test(s.textContent))));
    await p.screenshot({ path: path.join(out, 'library-journey.png') }).catch(() => {});
    // ---------- 9. mobile layout and no-WebGL fallback
    const m = await ctx.newPage(); await m.setViewportSize({ width: 390, height: 844 }); await m.goto(`${U}/?nowebgl`, { waitUntil: 'load' });
    ok('without WebGL the full strategy is still available', await m.waitForFunction(() => window.__state?.phase === 'library' && document.querySelectorAll('.prop').length >= 7, null, { timeout: 15000 }).then(() => true).catch(() => false));
    ok('mobile width has no sideways scrolling', await m.evaluate(() => document.querySelector('.library').scrollWidth <= innerWidth + 1), await m.evaluate(() => document.querySelector('.library').scrollWidth));
    await m.screenshot({ path: path.join(out, 'mobile-strategy.png') }); await m.setViewportSize({ width: 1366, height: 768 });
    for (const [i, name] of [[1, 'strategy'], [2, 'plan'], [4, 'evidence'], [5, 'challenge']]) { await m.click(`.tabs button:nth-child(${i})`); await m.waitForTimeout(300); await m.screenshot({ path: path.join(out, `library-${name}.png`) }); }
    const br = await ctx.newPage(); await br.goto(`${U}/brief.html`, { waitUntil: 'load' }); ok('printable brief renders', (await br.evaluate(() => document.body.innerText.length)) > 1500); await br.screenshot({ path: path.join(out, 'brief.png') });
  } catch (e) { ok('run completed', false, e.message); }
  ok('no console errors or page errors', errors.length === 0, [...new Set(errors)].slice(0, 5).join(' | '));
  const pass = results.filter(r => r.pass).length; console.log(`\n${pass} of ${results.length} checks passed`);
  fs.writeFileSync(path.join(__dirname, 'e2e-results.json'), JSON.stringify({ when: new Date().toISOString(), browser: 'Chromium (headless, software rendering)', pass, total: results.length, results }, null, 1));
  await b.close(); srv.kill(); process.exit(pass === results.length ? 0 : 1);
})();
