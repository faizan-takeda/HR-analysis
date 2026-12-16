// Sound: one continuous garden bed, water that grows as you approach it, occasional timber sounds at the Treehouse,
// and a voice channel that gently ducks everything else. All playback waits for the visitor's first click (browser autoplay rules).
import { BASE } from './assets.js';
import { FALL, ISLAND, streamDist } from './layout.js';

const KEY = 'hirameki.audio.v1';
export function createAudio() {
  const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  const vol = { master: 0.9, ambience: 0.7, voice: 1, effects: 0.7, muted: false, captions: true, browserVoice: false, ...saved };
  let ctx = null, master, amb, water, pan, voice, fx, duck, analyser, data, unlocked = false, voiceNode = null, voiceToken = 0, woodBuf = null, level = 0, woodT = 12;
  const buffers = new Map(); let manifest = {}, speechOk = true;
  const manifestReady = fetch(BASE + 'voice/manifest.json').then(r => r.ok ? r.json() : {}).then(m => { manifest = m; }).catch(() => {});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(vol)); } catch {} };
  const apply = () => { if (!ctx) return; const t = ctx.currentTime; master.gain.setTargetAtTime(vol.muted ? 0 : vol.master, t, 0.05); amb.gain.setTargetAtTime(vol.ambience * 0.55, t, 0.05); voice.gain.setTargetAtTime(vol.voice, t, 0.05); fx.gain.setTargetAtTime(vol.effects, t, 0.05); };
  const decode = async url => { if (!buffers.has(url)) buffers.set(url, fetch(BASE + url).then(r => { if (!r.ok) throw new Error('missing ' + url); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b))); return buffers.get(url); };
  // loop with overlapping crossfades so the join is never audible and nothing restarts on navigation
  function xfadeLoop(buf, dest, xf = 3) {
    const play = (when) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.connect(g).connect(dest); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(1, when + xf); g.gain.setValueAtTime(1, when + buf.duration - xf); g.gain.linearRampToValueAtTime(0, when + buf.duration); s.start(when); const next = when + buf.duration - xf; setTimeout(() => play(next), Math.max(0, (next - ctx.currentTime - 1) * 1000)); };
    play(ctx.currentTime + 0.05);
  }
  async function unlock() {
    if (unlocked) { ctx.resume(); return; } unlocked = true;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.connect(ctx.destination); duck = ctx.createGain(); duck.connect(master);
    amb = ctx.createGain(); amb.connect(duck); water = ctx.createGain(); water.gain.value = 0; pan = ctx.createStereoPanner(); water.connect(pan).connect(duck);
    fx = ctx.createGain(); fx.connect(duck); voice = ctx.createGain(); analyser = ctx.createAnalyser(); analyser.fftSize = 512; data = new Uint8Array(analyser.fftSize); voice.connect(analyser); analyser.connect(master);
    apply();
    decode('audio/garden.mp3').then(b => xfadeLoop(b, amb, 4)).catch(() => {});
    decode('audio/river.mp3').then(b => xfadeLoop(b, water, 2.5)).catch(() => {});
    decode('audio/wood.mp3').then(b => { woodBuf = b; }).catch(() => {});
  }
  function playWood(gain = 0.5) { if (!ctx || !woodBuf) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = woodBuf; s.playbackRate.value = 0.86 + Math.random() * 0.3; g.gain.value = gain * (0.6 + Math.random() * 0.4); s.connect(g).connect(fx); const off = Math.random() * Math.max(0, woodBuf.duration - 2.2); s.start(0, off, 2 + Math.random()); g.gain.setTargetAtTime(0, ctx.currentTime + 1.6, 0.3); }
  function stopVoice() { voiceToken++; if (voiceNode) { try { voiceNode.stop(); } catch {} voiceNode = null; } try { window.speechSynthesis?.cancel(); } catch {} if (ctx) duck.gain.setTargetAtTime(1, ctx.currentTime, 0.35); }
  // Plays a recorded line if one exists. Resolves when finished (or after the reading time if there is no recording).
  async function say(id, text, opts = {}) { const rate = opts.rate || 1;
    stopVoice(); const mine = voiceToken; await manifestReady; if (window.__QA_FAST) { await new Promise(r => setTimeout(r, 700)); return mine === voiceToken; } const rec = manifest[id]; const words = String(text || '').split(/\s+/).length;
    const wait = ms => new Promise(ok => { const t0 = performance.now(); const tick = () => { if (mine !== voiceToken) return ok(false); if (performance.now() - t0 >= ms) return ok(true); setTimeout(tick, 80); }; tick(); });
    if (rec && unlocked && !vol.muted) {
      try { const buf = await decode(`voice/${id}.mp3`); if (mine !== voiceToken) return false; if (ctx.state === 'suspended') await ctx.resume();
        const s = ctx.createBufferSource(); s.buffer = buf; s.connect(voice); duck.gain.setTargetAtTime(0.32, ctx.currentTime, 0.12); voiceNode = s;
        const done = new Promise(ok => { s.onended = () => ok(mine === voiceToken); }); s.start(); const fin = await done; if (fin) { voiceNode = null; duck.gain.setTargetAtTime(1, ctx.currentTime, 0.5); await wait(350); } return fin; } catch { /* fall through to timed captions */ }
    }
    if (opts.voice && speechOk && unlocked && !vol.muted && text) {
      // Live answer: the server streams raw 16-bit PCM (mono, 24 kHz). Each chunk is scheduled as it arrives.
      let at = 0;
      try {
        const r = await fetch('./api/speak', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text, voice: opts.voice }) });
        if (r.status === 503) speechOk = false;
        if (!r.ok) throw new Error(r.status);
        const reader = r.body.getReader(), g = ctx.createGain(); g.connect(voice);
        if (mine !== voiceToken) { reader.cancel(); return false; }
        if (ctx.state === 'suspended') await ctx.resume();
        voiceNode = { stop: () => { g.disconnect(); reader.cancel().catch(() => {}); } }; duck.gain.setTargetAtTime(0.32, ctx.currentTime, 0.12);
        let rest = null;
        for (;;) {
          const { done, value } = await reader.read(); if (mine !== voiceToken) return false; if (done) break;
          let b = value; if (rest) { b = new Uint8Array(rest.length + value.length); b.set(rest); b.set(value, rest.length); }
          const n = b.length & ~1; rest = n < b.length ? b.slice(n) : null; if (!n) continue;
          const pcm = new Int16Array(b.slice(0, n).buffer), buf = ctx.createBuffer(1, pcm.length, 24000), ch = buf.getChannelData(0);
          for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 32768;
          const s = ctx.createBufferSource(); s.buffer = buf; s.connect(g); at = Math.max(at, ctx.currentTime + 0.05); s.start(at); at += buf.duration;
        }
        if (!at) throw new Error('no audio');
        if (!(await wait((at - ctx.currentTime) * 1000))) return false;
        voiceNode = null; duck.gain.setTargetAtTime(1, ctx.currentTime, 0.5); return wait(350);
      } catch { voiceNode = null; if (mine !== voiceToken) return false; if (at) return wait(1000); /* nothing played: fall through */ }
    }
    if (vol.browserVoice && unlocked && !vol.muted && window.speechSynthesis && text) {
      const fin = await new Promise(ok => { const u = new SpeechSynthesisUtterance(text); u.rate = 1; u.onend = () => ok(mine === voiceToken); u.onerror = () => ok(mine === voiceToken); window.speechSynthesis.speak(u); }); return fin;
    }
    return wait(Math.max(2200, words * 330 / rate + 700));
  }
  return {
    vol, unlock, say, stopVoice, playWood, get unlocked() { return unlocked; },
    hasRecording: id => !!manifest[id], voiceOf: id => manifest[id]?.v, recordedCount: () => Object.keys(manifest).length, manifestReady,
    set(k, v) { vol[k] = v; save(); apply(); if (k === 'muted' && v) stopVoice(); },
    // 0..1 loudness of the voice channel right now (drives mouth movement); falls back to a speech-like rhythm for unrecorded lines
    level(t, speaking) { if (voiceNode && analyser) { analyser.getByteTimeDomainData(data); let s = 0; for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; s += v * v; } level = Math.min(1, Math.sqrt(s / data.length) * 5.5); } else level = speaking ? Math.max(0, 0.35 + 0.35 * Math.sin(t * 13) + 0.25 * Math.sin(t * 7.3 + 1)) : 0; return level; },
    // called every frame with the camera position: water grows near the fall, pond and stream; timber sounds near the Treehouse
    update(dt, cam, yaw) {
      if (!ctx) return; const df = Math.hypot(cam.x - FALL.x, cam.z - FALL.z), dp = Math.max(0, Math.hypot(cam.x - ISLAND.x, cam.z - ISLAND.z) - ISLAND.pondR), ds = streamDist(cam.x, cam.z);
      const hgt = Math.max(0.35, 1 - Math.max(0, cam.y - 6) / 60);
      const g = Math.min(1, 1.15 * Math.exp(-df / 15) + 0.34 * Math.exp(-dp / 9) + 0.3 * Math.exp(-ds / 7)) * hgt * vol.ambience;
      water.gain.setTargetAtTime(g, ctx.currentTime, 0.4);
      const ang = Math.atan2(FALL.x - cam.x, -(FALL.z - cam.z)) - yaw; pan.pan.setTargetAtTime(Math.max(-0.8, Math.min(0.8, Math.sin(ang) * Math.min(1, 12 / (df + 1)))), ctx.currentTime, 0.3);
      const dtree = Math.hypot(cam.x - 42.5, cam.z - 23.5); if (dtree < 22) { woodT -= dt; if (woodT < 0) { woodT = 11 + Math.random() * 14; playWood(0.45 * Math.max(0.2, 1 - dtree / 22)); } } else woodT = Math.min(woodT, 1.2);
    }
  };
}
