// Vegetation and rocks: procedurally grown trees (ez-tree, MIT) with real bark/leaf textures, instanced grass with wind, shrubs, flowers, boulders, petals.
import * as THREE from 'three';
import { Tree } from '@dgreenheck/ez-tree';
import { loadGLB, rng, canvasTex } from './assets.js';
import { heightAt, pathDist, streamDist, STATIONS, PATH_PTS, ISLAND, FALL, WATER_Y, fbm } from './layout.js';

const windU = { uTime: { value: 0 } };
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler();
export function instanced(geo, mat, list, { cast = true, receive = true, depthMat = null } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((t, i) => { P3.set(t.x, t.y, t.z); Q4.setFromEuler(E3.set(t.rx || 0, t.ry || 0, t.rz || 0)); S3.set(t.sx ?? t.s, t.sy ?? t.s, t.sz ?? t.s); im.setMatrixAt(i, M4.compose(P3, Q4, S3)); if (t.color) im.setColorAt(i, t.color); });
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.castShadow = cast; im.receiveShadow = receive; if (depthMat) im.customDepthMaterial = depthMat; im.computeBoundingSphere(); return im;
}
function windy(mat, strength) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = windU.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 wip = instanceMatrix[3].xyz;
      #else
        vec3 wip = vec3(0.0);
      #endif
      float wph = dot(wip.xz, vec2(0.13, 0.17)) + position.y * 0.07 + position.x * 0.05;
      float wsw = sin(uTime * 1.2 + wph) * 0.5 + sin(uTime * 2.7 + wph * 1.7) * 0.3 + sin(uTime * 5.9 + wph * 3.1 + position.z) * 0.14;
      transformed.xz += wsw * uv.y * ${strength.toFixed(3)};`);
  };
  return mat;
}
// A grown tree turned into shareable geometry + materials. `height` is the natural height in tree units.
export function growTree(preset, seed, { tweak, leafMap, leafTint = 0xffffff, lod = false, emissive = 0x000000, env = 0.7 } = {}) {
  const t = new Tree(); t.loadPreset(preset); t.options.seed = seed;
  if (lod) { const o = t.options; o.leaves.count = Math.max(3, Math.round(o.leaves.count / 3.6)); o.leaves.size *= 2.05; o.branch.levels = Math.min(o.branch.levels, 2); for (const k of Object.keys(o.branch.sections)) o.branch.sections[k] = Math.max(1, Math.round(o.branch.sections[k] * 0.5)); for (const k of Object.keys(o.branch.segments)) o.branch.segments[k] = 3; }
  tweak?.(t.options); t.generate();
  const bg = t.branchesMesh.geometry, lg = t.leavesMesh.geometry, bm0 = t.branchesMesh.material, lm0 = t.leavesMesh.material;
  bg.computeBoundingBox(); lg.computeBoundingBox();
  const height = Math.max(bg.boundingBox.max.y, lg.boundingBox.max.y);
  // soft, volume-like leaf shading: normals point away from the crown centre
  const c = lg.boundingBox.getCenter(new THREE.Vector3()), p = lg.attributes.position, n = lg.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.set(p.getX(i) - c.x, (p.getY(i) - c.y) * 0.7 + height * 0.16, p.getZ(i) - c.z).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  const bark = new THREE.MeshStandardMaterial({ map: bm0.map, normalMap: bm0.normalMap, roughness: 0.92, color: bm0.color });
  const map = leafMap || lm0.map;
  const leaf = windy(new THREE.MeshStandardMaterial({ map, color: leafTint, side: THREE.DoubleSide, alphaTest: 0.42, roughness: 0.72, envMapIntensity: env, emissive, emissiveMap: emissive ? map : null }), t.options.leaves.size * 0.11);
  const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.42 });
  return { bg, lg, bark, leaf, depthMat, height, tris: (bg.index.count + lg.index.count) / 3 };
}
export function plantTrees(scene, variant, list, cast = true) {         // list: {x,z,h,ry}
  if (!list.length) return;
  const pl = list.map(t => ({ x: t.x, y: (t.y ?? heightAt(t.x, t.z)) - 0.08, z: t.z, ry: t.ry ?? 0, s: t.h / variant.height }));
  scene.add(instanced(variant.bg, variant.bark, pl, { cast }), instanced(variant.lg, variant.leaf, pl, { depthMat: variant.depthMat, cast }));
}
async function instanceGLB(scene, url, list, { size = 1, cast = true, tint } = {}) {
  const g = await loadGLB(url); g.scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(g.scene), dim = box.getSize(new THREE.Vector3()), k = size / Math.max(dim.x, dim.y, dim.z), cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
  g.scene.traverse(o => { if (!o.isMesh) return; const geo = o.geometry.clone().applyMatrix4(o.matrixWorld); geo.translate(-cx, -box.min.y, -cz); geo.scale(k, k, k); if (tint) { o.material = o.material.clone(); o.material.color.multiply(new THREE.Color(tint)); } scene.add(instanced(geo, o.material, list, { cast })); });
}
function blossomTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    const r = rng(11); g.clearRect(0, 0, w, h); g.strokeStyle = '#4a2f24'; g.lineWidth = 5; g.lineCap = 'round';
    const tw = [[256, 500, 250, 300], [250, 300, 150, 150], [250, 300, 360, 170], [150, 150, 110, 60], [360, 170, 410, 70], [250, 300, 256, 110]];
    for (const [a, b, c, d] of tw) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    for (let i = 0; i < 84; i++) {
      const s = tw[Math.floor(r() * tw.length)], t = r(), x = s[0] + (s[2] - s[0]) * t + (r() - 0.5) * 150, y = s[1] + (s[3] - s[1]) * t + (r() - 0.5) * 130, R = 15 + r() * 15, rot = r() * 6.28;
      for (let k = 0; k < 5; k++) { const a = rot + k * 1.2566, px = x + Math.cos(a) * R * 0.55, py = y + Math.sin(a) * R * 0.55; const gr = g.createRadialGradient(x, y, 1, px, py, R * 0.7); const light = 196 + r() * 26; gr.addColorStop(0, `rgb(246,${118 + r() * 26},${150 + r() * 20})`); gr.addColorStop(1, `rgb(255,${light},${light + 14})`); g.fillStyle = gr; g.beginPath(); g.ellipse(px, py, R * 0.6, R * 0.42, a, 0, 6.3); g.fill(); }
      g.fillStyle = '#d9a23a'; g.beginPath(); g.arc(x, y, R * 0.13, 0, 6.3); g.fill();
    }
  });
}

export async function createPlants(engine, mask) {
  const { scene, Q } = engine; const r = rng(2030); const variants = {}; const blossom = blossomTexture();
  const V = (k, ...a) => (variants[k] = growTree(...a));
  V('oakL', 'Oak Large', 3); V('oakM', 'Oak Medium', 8); V('ashM', 'Ash Medium', 5); V('aspen', 'Aspen Medium', 4, { leafTint: 0xa9d86a }); V('pineL', 'Pine Large', 2); V('pineM', 'Pine Medium', 6);
  V('farOak', 'Oak Medium', 21, { lod: true }); V('farPine', 'Pine Medium', 22, { lod: true }); V('farAsh', 'Ash Medium', 23, { lod: true });
  V('bush1', 'Bush 1', 31, { tweak: o => { o.leaves.count = Math.round(o.leaves.count / 2.2); o.leaves.size *= 1.45; } }); V('bush2', 'Bush 2', 32); V('bush3', 'Bush 3', 33, { tweak: o => { o.leaves.count = Math.round(o.leaves.count / 2.4); o.leaves.size *= 1.5; } });
  V('cherry', 'Oak Medium', 41, { leafMap: blossom, emissive: 0x3a1420, env: 0.35, tweak: o => { o.leaves.size *= 1.25; o.leaves.count = Math.round(o.leaves.count * 1.2); o.bark.tint = 0x8a6f66; } });
  V('cherryS', 'Ash Medium', 42, { leafMap: blossom, emissive: 0x3a1420, env: 0.35, tweak: o => { o.leaves.size *= 1.5; o.bark.tint = 0x8a6f66; } });

  const lists = Object.fromEntries(Object.keys(variants).map(k => [k, []]));
  const add = (k, x, z, h, ry = r() * 6.28) => lists[k].push({ x, z, h, ry });
  // hero trees
  add('cherry', -36, 6, 9); add('cherryS', -41, 13, 6.2); add('cherryS', -39.5, -2, 5.6); add('cherryS', -7, 33, 5.2); add('cherryS', 7.5, 34, 5); add('cherryS', 19, 12, 5.4);
  add('oakL', 10, 17.6, 12.5); add('oakL', 43.2, 23.2, 16);
  // keep sight lines to each stage clear, then scatter
  const clear = (x, z, pad) => {
    if (pathDist(x, z) < pad || heightAt(x, z) < 0.25 || streamDist(x, z) < 4) return false;
    for (const s of STATIONS) { const dx = x - s.stage[0], dz = z - s.stage[1]; if (Math.hypot(dx, dz) < 7.5) return false; const along = dx * s.camDir[0] + dz * s.camDir[1], lat = Math.abs(dx * s.camDir[1] - dz * s.camDir[0]); if (along > 0 && along < 17 && lat < 5.5) return false; if (Math.hypot(x - s.lm[0], z - s.lm[1]) < 7) return false; }
    if (Math.hypot(x - ISLAND.x, z - ISLAND.z) < ISLAND.pondR + 2 || (Math.abs(x - FALL.x) < 12 && z < -22)) return false;
    return true;
  };
  const placed = []; const far = (x, z, d) => placed.every(p => Math.hypot(p[0] - x, p[1] - z) > d);
  const kinds = ['oakM', 'ashM', 'aspen', 'pineM', 'pineL', 'oakM', 'ashM', 'pineM'];
  for (let i = 0, n = 0; i < 4000 && n < 44 * Q.trees; i++) { const a = r() * 6.28, d = 9 + r() * 50, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!clear(x, z, 3.4) || !far(x, z, 6.5)) continue; placed.push([x, z]); const k = kinds[Math.floor(r() * kinds.length)]; add(k, x, z, (k === 'pineL' ? 13 : k === 'pineM' ? 8.5 : 8) * (0.8 + r() * 0.5)); n++; }
  for (let i = 0, n = 0; i < 6000 && n < 96 * Q.trees; i++) { const a = r() * 6.28, d = 58 + r() * 30, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!far(x, z, 5) || (Math.abs(x) < 9 && z > 40 && z < 62)) continue; placed.push([x, z]); const k = d > 70 ? ['farOak', 'farPine', 'farAsh'][Math.floor(r() * 3)] : ['oakL', 'pineL', 'ashM', 'oakM', 'pineL', 'farOak', 'farPine'][Math.floor(r() * 7)]; add(k, x, z, (k === 'oakL' ? 14 : k === 'pineL' ? 15 : k.startsWith('far') ? 13 : 10) * (0.85 + r() * 0.5)); n++; }
  for (let i = 0; i < 430 * Q.far; i++) { const a = r() * 6.28, d = 86 + r() * r() * 170, x = Math.cos(a) * d, z = Math.sin(a) * d; add(['farOak', 'farAsh', 'farOak', 'farAsh', 'farPine'][i % 5], x, z, 15 + r() * 13); }
  // clipped shrubs along the walks and around plazas
  for (const pts of PATH_PTS) for (let i = 2; i < pts.length - 2; i += 3) { if (r() > 0.6) continue; const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az) || 1, side = r() > 0.5 ? 1 : -1, off = 2.5 + r() * 1.6, x = ax + (-(bz - az) / l) * side * off, z = az + ((bx - ax) / l) * side * off; if (pathDist(x, z) < 1.9 || heightAt(x, z) < 0.3 || !far(x, z, 2.2)) continue; let ok = true; for (const s of STATIONS) { const dx = x - s.stage[0], dz = z - s.stage[1]; const along = dx * s.camDir[0] + dz * s.camDir[1], lat = Math.abs(dx * s.camDir[1] - dz * s.camDir[0]); if (along > -1 && along < 15 && lat < 4.2) ok = false; } if (!ok) continue; placed.push([x, z]); add('bush' + (1 + Math.floor(r() * 3)), x, z, 0.9 + r() * 1.0); }
  let triCount = 0;
  const variantTris = {}; for (const k of Object.keys(lists)) { plantTrees(scene, variants[k], lists[k], !k.startsWith('far')); triCount += variants[k].tris * lists[k].length; variantTris[k] = [Math.round(variants[k].tris), lists[k].length]; }

  // ---- grass: short instanced blades, only where there is lawn
  const blades = 6, gp = [], gu = [], gi = [];
  for (let b = 0; b < blades; b++) { const a = b / blades * Math.PI * 2 + 0.3 * b, ox = Math.cos(a * 1.7) * 0.11, oz = Math.sin(a * 2.3) * 0.11, w = 0.022, lean = 0.05, dx = Math.cos(a), dz = Math.sin(a), hh = 0.8 + 0.2 * Math.sin(b * 2.1), o = gp.length / 3;
    gp.push(ox - dz * w, 0, oz + dx * w, ox + dz * w, 0, oz - dx * w, ox + dx * lean, hh, oz + dz * lean); gu.push(0, 0, 1, 0, 0.5, 1); gi.push(o, o + 1, o + 2); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(gu, 2)); gg.setIndex(gi);
  gg.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(gp.length / 3).fill(0).flatMap(() => [0, 1, 0]), 3));
  const gm = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, envMapIntensity: 0.5 });
  gm.onBeforeCompile = sh => {
    sh.uniforms.uTime = windU.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vH;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vH = uv.y; vec3 gip = instanceMatrix[3].xyz; float gph = gip.x * 0.35 + gip.z * 0.27;
      transformed.xz += (sin(uTime * 1.7 + gph) * 0.07 + sin(uTime * 4.3 + gph * 2.3) * 0.03) * uv.y;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.42, 1.18, vH);');
  };
  const gl = [], col = new THREE.Color(), nG = Math.round(95000 * Q.grass);
  for (let i = 0, tries = 0; i < nG && tries < nG * 6; tries++) {
    const x = (r() * 2 - 1) * 66, z = (r() * 2 - 1) * 66 + 2; if (Math.hypot(x, z) > 68) continue;
    if (mask.sample(x, z) > 0.22) continue; const y = heightAt(x, z); if (y < WATER_Y + 0.35 || y > 9) continue;
    const patch = fbm(x * 0.09, z * 0.09, 2); const hgt = 0.13 + 0.15 * patch + r() * 0.06;
    col.setHSL(0.245 + (patch - 0.5) * 0.06 + (r() - 0.5) * 0.02, 0.5 + r() * 0.12, 0.25 + patch * 0.1 + r() * 0.05);
    gl.push({ x, y: y - 0.01, z, ry: r() * 6.28, sx: 1.25 + r() * 0.8, sy: hgt, sz: 1.25 + r() * 0.8, color: col.clone() }); i++;
  }
  const grass = instanced(gg, gm, gl, { cast: false }); grass.name = 'grass'; scene.add(grass);

  // ---- flowers and boulders (models from the ez-tree demo, MIT)
  const fl = { blue: [], white: [], yellow: [] }, kf = ['blue', 'white', 'yellow'];
  const bed = (cx, cz, rad, n, kind) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * rad, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (mask.sample(x, z) > 0.2 || heightAt(x, z) < 0.3) continue; fl[kind ?? kf[Math.floor(r() * 3)]].push({ x, y: heightAt(x, z), z, ry: r() * 6.28, s: 0.75 + r() * 0.6 }); } };
  for (const s of STATIONS) { const px = -s.camDir[1], pz = s.camDir[0]; bed(s.stage[0] + px * 7.5, s.stage[1] + pz * 7.5, 2.6, 46); bed(s.stage[0] - px * 7.5, s.stage[1] - pz * 7.5, 2.6, 46); }
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = 10 + r() * 46, x = Math.cos(a) * d, z = Math.sin(a) * d; if (pathDist(x, z) > 2.2 && pathDist(x, z) < 6) bed(x, z, 1.6, 22, kf[i % 3]); }
  const rocks = [[], [], []]; const rk = (x, z, s, sink = 0.25, y) => rocks[Math.floor(r() * 3)].push({ x, y: (y ?? heightAt(x, z)) - s * sink, z, ry: r() * 6.28, rx: (r() - 0.5) * 0.4, sx: s * (0.8 + r() * 0.5), sy: s * (0.6 + r() * 0.5), sz: s * (0.8 + r() * 0.5) });
  for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = 6 + r() * 50, x = Math.cos(a) * d, z = Math.sin(a) * d; if (clear(x, z, 2.5)) rk(x, z, 0.7 + r() * 1.0); }
  for (let i = 0; i < 44; i++) { const a = i / 44 * 6.28 + r() * 0.1, d = ISLAND.pondR - 0.4 + r() * 1.3, x = ISLAND.x + Math.cos(a) * d, z = ISLAND.z + Math.sin(a) * d; if (pathDist(x, z) > 1.6) rk(x, z, 0.45 + r() * 0.8); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28, d = ISLAND.r + 0.2 + r() * 0.5; rk(ISLAND.x + Math.cos(a) * d, ISLAND.z + Math.sin(a) * d, 0.4 + r() * 0.5, 0.3, 0.2); }
  for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = 20 + r() * 30, x = Math.cos(a) * d - 6, z = Math.sin(a) * d - 18, ds = streamDist(x, z); if (ds > 2.3 && ds < 3.8 && pathDist(x, z) > 1.8) rk(x, z, 0.35 + r() * 0.7); }
  for (let i = 0; i < 20; i++) { const a = -0.5 + i / 19 * (Math.PI + 1.0), x = FALL.x + Math.cos(a) * (FALL.poolR + 1.2 + r()), z = FALL.poolZ + Math.sin(a) * (FALL.poolR + 0.9 + r()); if (pathDist(x, z) > 1.5) rk(x, z, 0.6 + r() * 0.9); }
  for (let i = 0; i < 46; i++) { const x = FALL.x + (r() - 0.5) * (FALL.w + 9), top = Math.abs(x - FALL.x) < FALL.w / 2; rk(x, FALL.z - 0.4 - r() * 2.2, 1.6 + r() * 2.2, 0.3, top ? FALL.h - 0.2 + r() * 1.2 : heightAt(x, FALL.z - 1) * (0.3 + r() * 0.7)); }
  for (let i = 0; i < 9; i++) { const x = FALL.x - FALL.w / 2 + 0.6 + (i / 8) * (FALL.w - 1.2) + (r() - 0.5) * 0.4; rk(x, FALL.z + 0.7 + r() * 0.6, 0.7 + r() * 0.7, 0, WATER_Y - 0.25); }
  await Promise.all([
    ...kf.map(k => instanceGLB(scene, `env/flower_${k}.glb`, fl[k], { size: 0.5, cast: false })),
    ...rocks.map((l, i) => instanceGLB(scene, `env/rock${i + 1}.glb`, l, { size: 1.6 }))
  ]);

  // ---- falling cherry petals
  const pg = new THREE.PlaneGeometry(0.045, 0.035), pm = new THREE.MeshStandardMaterial({ color: 0xffd9e6, side: THREE.DoubleSide, roughness: 0.6 });
  const NP = 150, petals = new THREE.InstancedMesh(pg, pm, NP), ps = []; petals.frustumCulled = false;
  for (let i = 0; i < NP; i++) ps.push({ x: -36 + (r() - 0.5) * 13, z: 6 + (r() - 0.5) * 13, y: r() * 8, sp: 0.25 + r() * 0.35, ph: r() * 10 });
  scene.add(petals);
  engine.onUpdate((dt, t) => {
    windU.uTime.value = t;
    for (let i = 0; i < NP; i++) { const p = ps[i]; p.y -= p.sp * dt; if (p.y < 0.1) { p.y = 5 + r() * 4; p.x = -36 + (r() - 0.5) * 13; p.z = 6 + (r() - 0.5) * 13; } P3.set(p.x + Math.sin(t * 0.8 + p.ph) * 0.5 + t * 0.03 % 1, heightAt(p.x, p.z) + p.y, p.z + Math.cos(t * 0.6 + p.ph) * 0.4); Q4.setFromEuler(E3.set(t * 1.3 + p.ph, t * 0.9 + p.ph * 2, p.ph)); petals.setMatrixAt(i, M4.compose(P3, Q4, S3.set(1, 1, 1))); }
    petals.instanceMatrix.needsUpdate = true;
  });
  return { variants, triCount, variantTris, grassCount: gl.length };
}
