// Spoken answers to your own questions, streamed to the page as raw 16-bit PCM, mono, 24 kHz.
// With PROVIDER=openai: OpenAI Realtime reads the answer aloud; one connection is kept open ahead of time so speech starts fast.
// Otherwise, or if OpenAI fails before any sound: Kokoro-82M (Apache-2.0) on this computer, installed by `npm install`.
import { readFileSync } from 'node:fs';
import { BudgetError } from '../intelligence/src/budget.js';
import { isTrustedHost } from '../intelligence/src/request-host.js';

export const SPEECH_MODEL = 'gpt-realtime-2.1-mini';
let engine;
const kokoro = () => engine ??= import('kokoro-js').then(({ KokoroTTS }) => KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' }));
export const warmSpeech = () => kokoro().then(() => true, () => false);

// Each recorded Kokoro voice maps to an OpenAI voice of the same gender; British voices (b*) keep a British accent.
const OPENAI = { f: ['marin', 'coral', 'shimmer', 'sage'], m: ['cedar', 'ash', 'echo', 'verse'] };

export function createSpeech(manifestPath, cfg, budget) {
  const recorded = [...new Set(Object.values(JSON.parse(readFileSync(manifestPath, 'utf8'))).map(x => x.v))].sort();
  const voices = new Set(recorded), toOpenAI = v => { const g = v[1] === 'f' ? 'f' : 'm'; return OPENAI[g][recorded.filter(x => x[1] === v[1]).indexOf(v) % 4]; };
  let queue = Promise.resolve(); // Kokoro: one request at a time, so the CPU is not split
  const fail = (res, status, msg) => res.headersSent ? res.end() : res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify({ error: msg }));
  const start = res => res.headersSent || res.writeHead(200, { 'content-type': 'application/octet-stream', 'cache-control': 'no-store', 'x-audio': 'pcm16le;rate=24000' });

  // A spare connection, opened before it is needed. Idle connections cost nothing; sessions last at most 60 minutes.
  let spare = null;
  const connect = () => { const ws = new WebSocket(cfg.openai.base.replace(/^http/, 'ws') + '/realtime?model=' + SPEECH_MODEL, { headers: { Authorization: 'Bearer ' + cfg.openai.key } });
    const ready = new Promise((ok, no) => { ws.onopen = () => ok(ws); ws.onerror = () => no(new Error('Realtime connection failed')); }); ready.catch(() => {}); return { ready, at: Date.now(), ws }; };
  const take = () => { const s = spare && spare.ws.readyState <= 1 && Date.now() - spare.at < 50 * 60e3 ? spare : connect(); spare = connect(); return s.ready; };
  if (cfg.provider === 'openai') spare = connect();

  async function openai(text, voice, res) {
    const release = budget.reserve(0.03); // about a minute of speech, the most 700 characters can need
    const ws = await take().catch(e => { release(); throw e; });
    return new Promise((ok, no) => {
      let sent = false, settled = false;
      const end = (err, usage) => { if (settled) return; settled = true; try { ws.close(); } catch {} if (usage) budget.record('speak', SPEECH_MODEL, { input: usage.input_tokens, output: usage.output_tokens }, 0); release(); if (err && !sent) no(err); else { res.end(); ok(); } };
      res.on('close', () => end(null)); // the page stopped listening: stop generating
      ws.onmessage = e => { const m = JSON.parse(e.data);
        if (m.type === 'response.output_audio.delta') { start(res); sent = true; res.write(Buffer.from(m.delta, 'base64')); }
        else if (m.type === 'response.done') end(m.response.status === 'completed' ? null : new Error('Speech ' + m.response.status), m.response.usage);
        else if (m.type === 'error') { console.error('[speech]', m.error.code || m.error.type); end(new Error('Realtime error')); } };
      ws.onclose = () => end(new Error('Realtime connection closed'));
      const accent = voice[0] === 'b' ? ' with a British accent' : '';
      ws.send(JSON.stringify({ type: 'session.update', session: { type: 'realtime', output_modalities: ['audio'], instructions: `You are a voice actor. Read the user's text aloud exactly as written, word for word, in a natural conversational tone${accent}. Do not add, answer, or comment on anything.`, audio: { output: { format: { type: 'audio/pcm', rate: 24000 }, voice: toOpenAI(voice) } } } }));
      ws.send(JSON.stringify({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text }] } }));
      ws.send(JSON.stringify({ type: 'response.create' }));
    });
  }

  const local = (text, voice, res) => queue = queue.then(async () => {
    let tts; try { tts = await kokoro(); } catch { return fail(res, 503, 'No voice is available. Run npm install.'); }
    for (const part of text.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) || [text]) { // sentence by sentence, so sound starts early
      if (res.destroyed) return;
      const f = (await tts.generate(part.trim(), { voice })).audio, pcm = new Int16Array(f.length);
      for (let i = 0; i < f.length; i++) pcm[i] = Math.max(-1, Math.min(1, f[i])) * 32767;
      start(res); res.write(Buffer.from(pcm.buffer));
    }
    res.end();
  }).catch(() => fail(res, 500, 'Speech failed.'));

  return (req, res, port) => {
    if (!isTrustedHost(req, cfg, port)) return fail(res, 403, 'Unexpected Host header.');
    if (req.headers.origin !== undefined && !cfg.origins.includes(req.headers.origin)) return fail(res, 403, 'This origin is not allowed.');
    if (req.method !== 'POST' || !String(req.headers['content-type'] || '').startsWith('application/json')) return fail(res, 405, 'POST JSON.');
    let body = '';
    req.on('data', c => { body += c; if (body.length > 2048) req.destroy(); });
    req.on('end', async () => {
      let text, voice; try { ({ text, voice } = JSON.parse(body)); } catch { return fail(res, 400, 'Not JSON.'); }
      if (typeof text !== 'string' || !text.trim() || text.length > 700 || !voices.has(voice)) return fail(res, 400, 'Unknown voice or bad text.');
      if (cfg.provider === 'openai') {
        try { return await openai(text.trim(), voice, res); }
        catch (e) { if (!(e instanceof BudgetError)) console.error('[speech] OpenAI voice failed, using the local voice:', e.message); }
      }
      local(text.trim(), voice, res);
    });
  };
}
