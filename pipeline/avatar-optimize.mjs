// Build step: takes a raw FBX2glTF avatar GLB + converted textures and writes a compact, web-ready GLB.
// usage: node avatar-optimize.mjs raw.glb texDir out.glb targetNames.json
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTTextureWebP, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { prune, dedup, reorder, quantize } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const [, , rawPath, texDir, outPath, namesPath] = process.argv;
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(rawPath);
const root = doc.getRoot();
doc.createExtension(EXTTextureWebP).setRequired(true);

// Morph targets we keep, by source name → runtime name.
const KEEP = {
  AA_VI_01_PP: 'v_PP', AA_VI_02_FF: 'v_FF', AA_VI_03_TH: 'v_TH', AA_VI_04_DD: 'v_DD', AA_VI_05_KK: 'v_kk', AA_VI_06_CH: 'v_CH', AA_VI_07_SS: 'v_SS',
  AA_VI_08_nn: 'v_nn', AA_VI_09_RR: 'v_RR', AA_VI_10_aa: 'v_aa', AA_VI_11_E: 'v_E', AA_VI_12_I: 'v_I', AA_VI_13_O: 'v_O', AA_VI_14_U: 'v_U',
  AK_01_BrowDownLeft: 'browDownL', AK_02_BrowDownRight: 'browDownR', AK_03_BrowInnerUp: 'browInnerUp', AK_04_BrowOuterUpLeft: 'browUpL', AK_05_BrowOuterUpRight: 'browUpR',
  AK_09_EyeBlinkLeft: 'blinkL', AK_10_EyeBlinkRight: 'blinkR', AK_19_EyeSquintLeft: 'squintL', AK_20_EyeSquintRight: 'squintR', AK_21_EyeWideLeft: 'wideL', AK_22_EyeWideRight: 'wideR',
  AK_25_JawOpen: 'jawOpen', AK_30_MouthFrownLeft: 'frownL', AK_31_MouthFrownRight: 'frownR', AK_44_MouthSmileLeft: 'smileL', AK_45_MouthSmileRight: 'smileR'
};
const srcNames = JSON.parse(readFileSync(namesPath, 'utf8'));
const keepIdx = [], keepNames = [];
srcNames.forEach((n, i) => { if (KEEP[n]) { keepIdx.push(i); keepNames.push(KEEP[n]); } });
if (keepIdx.length !== Object.keys(KEEP).length) console.warn('WARN: only', keepIdx.length, 'of', Object.keys(KEEP).length, 'morph targets found');

const tex = (file, name) => {
  const p = join(texDir, file); if (!existsSync(p)) return null;
  return doc.createTexture(name).setImage(readFileSync(p)).setMimeType('image/webp').setURI(name + '.webp');
};
for (const mat of root.listMaterials()) {
  const n = mat.getName(); const kind = n.endsWith('_body') ? 'body' : n.endsWith('_head') ? 'head' : n.endsWith('_opacity') ? 'opacity' : null;
  for (const t of [mat.getBaseColorTexture(), mat.getNormalTexture(), mat.getMetallicRoughnessTexture(), mat.getOcclusionTexture(), mat.getEmissiveTexture()]) if (t) t.dispose();
  mat.setBaseColorFactor([1, 1, 1, 1]).setMetallicFactor(0).setEmissiveFactor([0, 0, 0]);
  if (!kind) { console.warn('WARN: unknown material', n); continue; }
  mat.setName(kind);
  const c = tex(kind + '_color.webp', kind + '_color'); if (c) mat.setBaseColorTexture(c);
  if (kind === 'opacity') { mat.setAlphaMode('MASK').setAlphaCutoff(0.42).setDoubleSided(true).setRoughnessFactor(0.6); continue; }
  const nm = tex(kind + '_normal.webp', kind + '_normal'); if (nm) mat.setNormalTexture(nm);
  const orm = tex(kind + '_orm.webp', kind + '_orm'); if (orm) mat.setMetallicRoughnessTexture(orm);
  mat.setRoughnessFactor(1).setAlphaMode('OPAQUE');
}
for (const mesh of root.listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    const c = prim.getAttribute('COLOR_0'); if (c) prim.setAttribute('COLOR_0', null);
    const targets = prim.listTargets();
    const kept = keepIdx.map(i => targets[i]);
    // Does this primitive move at all under the kept targets?
    let moves = false;
    for (const t of kept) { const a = t?.getAttribute('POSITION'); if (!a) continue; const arr = a.getArray(); for (let i = 0; i < arr.length; i++) if (Math.abs(arr[i]) > 1e-5) { moves = true; break; } if (moves) break; }
    for (const t of targets) if (!moves || !kept.includes(t)) { prim.removeTarget(t); }
    if (moves) kept.forEach((t, k) => { t.setName(keepNames[k]); for (const s of t.listSemantics()) if (s !== 'POSITION') t.setAttribute(s, null); });   // the writer derives targetNames from these names
    prim.setExtras({ morphs: moves });
  }
  mesh.setWeights(keepIdx.map(() => 0)); mesh.setExtras({ targetNames: keepNames });
}
for (const a of root.listAnimations()) a.dispose();
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
await doc.transform(prune(), dedup(), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
await io.write(outPath, doc);
console.log('wrote', outPath);
