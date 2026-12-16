// Build step: pack converted Rocketbox animation GLBs into one compact binary per sex.
// Format: anim_<sex>.json { fps, bones:[...], clips:[{name, source, frames, duration, offset(root float32), qoffset(int16)}] } + anim_<sex>.bin
import { NodeIO } from '@gltf-transform/core';
import { readFileSync, writeFileSync } from 'node:fs';
const WORK = process.argv[2], OUT = process.argv[3];
const FPS = 15, STEP = 2; // source baked at 30 fps
const FACE = /(Eye|Jaw|Lip|Tongue|Mouth|Masseter|Caninus|Cheek|Eyebrow|Nose)/;
const io = new NodeIO();
const manifest = JSON.parse(readFileSync(WORK + '/manifest.json', 'utf8'));
const MAXLEN = { talk1: 16, talk2: 16, talk3: 16, talk4: 16 }; // seconds; long talk takes are trimmed
for (const sex of ['f', 'm']) {
  let bones = null; const clips = []; const chunks = []; let byteOffset = 0;
  for (const [key, source] of Object.entries(manifest)) {
    if (!key.startsWith(sex + '_')) continue;
    const name = key.slice(2);
    const doc = await io.read(`${WORK}/${key}.glb`);
    const anim = doc.getRoot().listAnimations()[0];
    const rot = new Map(); let rootPos = null, nKeys = 0;
    for (const ch of anim.listChannels()) {
      const node = ch.getTargetNode(); if (!node) continue; const n = node.getName(); const s = ch.getSampler();
      if (ch.getTargetPath() === 'rotation' && n.startsWith('Bip01') && !FACE.test(n)) { rot.set(n, s.getOutput().getArray()); nKeys = Math.max(nKeys, s.getInput().getCount()); }
      if (ch.getTargetPath() === 'translation' && n === 'Bip01') rootPos = s.getOutput().getArray();
    }
    if (!bones) bones = [...rot.keys()].sort();
    let frames = Math.floor((nKeys - 1) / STEP) + 1;
    if (MAXLEN[name]) frames = Math.min(frames, MAXLEN[name] * FPS);
    const q = new Int16Array(frames * bones.length * 4), p = new Float32Array(frames * 3);
    const restOf = (b) => { const nd = doc.getRoot().listNodes().find(x => x.getName() === b); return nd ? nd.getRotation() : [0, 0, 0, 1]; };
    bones.forEach((b, bi) => {
      const arr = rot.get(b), rest = arr ? null : restOf(b);
      let prev = null;
      for (let f = 0; f < frames; f++) {
        const k = Math.min(f * STEP, nKeys - 1);
        let v = arr ? [arr[k * 4], arr[k * 4 + 1], arr[k * 4 + 2], arr[k * 4 + 3]] : rest.slice();
        if (prev && prev[0] * v[0] + prev[1] * v[1] + prev[2] * v[2] + prev[3] * v[3] < 0) v = v.map(x => -x); // keep hemisphere continuous
        prev = v;
        for (let c = 0; c < 4; c++) q[(f * bones.length + bi) * 4 + c] = Math.round(Math.max(-1, Math.min(1, v[c])) * 32767);
      }
    });
    const rootRest = doc.getRoot().listNodes().find(x => x.getName() === 'Bip01').getTranslation();
    for (let f = 0; f < frames; f++) { const k = Math.min(f * STEP, nKeys - 1); for (let c = 0; c < 3; c++) p[f * 3 + c] = rootPos ? rootPos[k * 3 + c] : rootRest[c]; }
    const pb = Buffer.from(p.buffer), qb = Buffer.from(q.buffer);
    clips.push({ name, source, frames, duration: +((frames - 1) / FPS).toFixed(3), poffset: byteOffset, qoffset: byteOffset + pb.length });
    chunks.push(pb, qb); byteOffset += pb.length + qb.length;
    if (byteOffset % 4) { const pad = Buffer.alloc(4 - byteOffset % 4); chunks.push(pad); byteOffset += pad.length; }
  }
  writeFileSync(`${OUT}/anim_${sex}.bin`, Buffer.concat(chunks));
  writeFileSync(`${OUT}/anim_${sex}.json`, JSON.stringify({ fps: FPS, bones, clips }));
  console.log(sex, bones.length, 'bones', clips.length, 'clips', (byteOffset / 1024 | 0) + ' KB', clips.map(c => c.name + ':' + c.duration).join(' '));
}
