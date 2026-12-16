// One-off repair: give the kept morph targets their runtime names (the glTF writer takes targetNames from the target objects).
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import { readdirSync } from 'node:fs';
const NAMES = ['v_PP', 'v_FF', 'v_TH', 'v_DD', 'v_kk', 'v_CH', 'v_SS', 'v_nn', 'v_RR', 'v_aa', 'v_E', 'v_I', 'v_O', 'v_U', 'browDownL', 'browDownR', 'browInnerUp', 'browUpL', 'browUpR', 'blinkL', 'blinkR', 'squintL', 'squintR', 'wideL', 'wideR', 'jawOpen', 'frownL', 'frownR', 'smileL', 'smileR'];
await MeshoptDecoder.ready; await MeshoptEncoder.ready; const dir = process.argv[2];
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
let n = 0; for (const f of readdirSync(dir).filter(f => f.endsWith('.glb'))) { const doc = await io.read(dir + '/' + f); let ok = true;
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const ts = p.listTargets(); if (!ts.length) continue; if (ts.length !== NAMES.length) { ok = false; console.log('unexpected target count', f, ts.length); continue; } ts.forEach((t, i) => t.setName(NAMES[i])); }
  if (ok) { await io.write(dir + '/' + f, doc); n++; } }
console.log('renamed targets in', n, 'avatars');
