"""Build step: pre-generate local voice recordings for canonical lines with Kokoro (Apache-2.0), fully offline.
Resumable; writes app/public/assets/voice/<id>.mp3 and manifest.json (id -> {d: seconds, v: voice}).  usage: python3 voices.py [seconds_budget]"""
import json, os, sys, time, subprocess, re, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'app/public/assets/voice'); TTS = os.environ.get('KOKORO_DIR', '/home/claude/tts')
budget = float(sys.argv[1]) if len(sys.argv) > 1 else 1e9; t0 = time.time()
lines = json.load(open(os.path.join(ROOT, 'pipeline/voice-lines.json')))
mpath = os.path.join(OUT, 'manifest.json'); man = json.load(open(mpath)) if os.path.exists(mpath) else {}
todo = [l for l in lines if l['id'] not in man or man[l['id']].get('h') != hashlib.md5((l['voice'] + l['text']).encode()).hexdigest()[:8]]
print(len(lines), 'lines,', len(todo), 'to do', flush=True)
if not todo: sys.exit(0)
import soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro(os.path.join(TTS, 'kokoro-v1.0.onnx'), os.path.join(TTS, 'voices-v1.0.bin'))
def clean(t):
    t = t.replace('’', "'").replace('“', '"').replace('”', '"').replace('–', ' to ').replace('—', ', ').replace('·', ',')
    t = t.replace('ORZEYFUL', 'Orzayful').replace('MIMRYLO', 'Mimrylo').replace('zasocitinib', 'zaso-sitinib').replace('Zasocitinib', 'Zaso-sitinib')
    return re.sub(r'\s+', ' ', t).strip()
for l in todo:
    if time.time() - t0 > budget: break
    v = l['voice']; lang = 'en-gb' if v[0] == 'b' else 'en-us'
    s, sr = k.create(clean(l['text']), voice=v, speed=l.get('speed', 1.0), lang=lang)
    s = np.concatenate([np.zeros(int(sr * 0.08), np.float32), s.astype(np.float32), np.zeros(int(sr * 0.18), np.float32)])
    wav = os.path.join(OUT, '_tmp.wav'); sf.write(wav, s, sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-19:TP=-2:LRA=7', '-ac', '1', '-ar', '24000', '-b:a', '48k', os.path.join(OUT, l['id'] + '.mp3')], check=True)
    man[l['id']] = {'d': round(len(s) / sr, 2), 'v': v, 'h': hashlib.md5((l['voice'] + l['text']).encode()).hexdigest()[:8]}
    json.dump(man, open(mpath, 'w'))
if os.path.exists(os.path.join(OUT, '_tmp.wav')): os.remove(os.path.join(OUT, '_tmp.wav'))
print('done', len(man), 'of', len(lines), flush=True)
