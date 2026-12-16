// The garden's landmarks, rebuilt from the reference film: Compass, Digital Data Tree, Innovation Island, Treehouse,
// Vision Dome, Waterfall terrace, Cherry Blossom court, Conversation Garden and the Purpose Star terrace.
import * as THREE from 'three';
import { tex, canvasTex, rng, BASE } from './assets.js';
import { heightAt, stationById, ISLAND, BRIDGE, FOOTBRIDGE, WATER_Y, inSightLine } from './layout.js';
import { growTree, instanced } from './plants.js';

export function createLandmarks(engine, plants) {
  const { scene } = engine; const r = rng(77); const anim = [];
  const wood = new THREE.MeshStandardMaterial({ map: tex('env/wood.jpg'), normalMap: tex('env/wood_n.jpg', { srgb: false }), roughnessMap: tex('env/wood_r.jpg', { srgb: false }), roughness: 1, color: 0xc9a27a });
  const woodDark = wood.clone(); woodDark.color.set(0x8a6a4c);
  const stone = new THREE.MeshStandardMaterial({ map: tex('env/rock.jpg'), normalMap: tex('env/rock_n.jpg', { srgb: false }), color: 0xd9d6cf, roughness: 0.82 });
  const stoneLight = stone.clone(); stoneLight.color.set(0xf1eee8); stoneLight.normalScale = new THREE.Vector2(0.35, 0.35);
  const white = new THREE.MeshStandardMaterial({ color: 0xf3f2ee, roughness: 0.42, metalness: 0.0 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x2a2d31, roughness: 0.4, metalness: 0.85 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfe0f2, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.3, envMapIntensity: 1.8, side: THREE.DoubleSide, depthWrite: false });
  const mk = (geo, mat, x = 0, y = 0, z = 0, parent = scene, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, parent, ry = 0) => { const m = mk(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent); m.rotation.y = ry; return m; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 24) => mk(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent);
  const group = (x, z, ry = 0, y = heightAt(x, z)) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; };
  const facing = s => Math.atan2(s.camDir[0], s.camDir[1]);                       // rotation that makes local +z point at the visitor
  const engraved = (w, h, draw, tint = '#e9e6df') => canvasTex(w, h, (g) => {
    g.fillStyle = tint; g.fillRect(0, 0, w, h); const rr = rng(w + h);
    const dk = tint === '#e9e6df' ? 0 : 60; for (let i = 0; i < 2600; i++) { const v = 205 - dk + rr() * 45; g.fillStyle = `rgba(${v},${v - 3},${v - 9},.35)`; g.fillRect(rr() * w, rr() * h, 1 + rr() * 2.5, 1 + rr() * 2.5); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, (text, x, y, font, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = font; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(text, 1.5, 2); g.fillStyle = 'rgba(52,50,46,.86)'; g.fillText(text, 0, 0); g.restore(); });
  });
  const ringText = (g, put, text, cx, cy, rad, font, start = -Math.PI / 2, spacing = 1) => { g.font = font; const total = [...text].reduce((a, c) => a + g.measureText(c).width * spacing, 0); let a = start - total / rad / 2; for (const ch of text) { const wdt = g.measureText(ch).width * spacing; a += wdt / rad / 2; put(ch, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, font, a + Math.PI / 2); a += wdt / rad / 2; } };

  // ---------- Compass (Lead): granite dial engraved with Takeda-ism
  { const s = stationById.lead, G = group(s.stage[0], s.stage[1], facing(s));
    const paving = canvasTex(1024, 1024, (g) => { g.fillStyle = '#dedad2'; g.fillRect(0, 0, 1024, 1024); const rr = rng(5); for (let i = 0; i < 9000; i++) { const v = 190 + rr() * 50; g.fillStyle = `rgba(${v},${v - 4},${v - 10},.3)`; g.fillRect(rr() * 1024, rr() * 1024, 2, 2); } g.strokeStyle = 'rgba(90,86,78,.55)'; g.lineWidth = 3; for (const rad of [150, 260, 380, 500]) { g.beginPath(); g.arc(512, 512, rad, 0, 7); g.stroke(); } for (let k = 0; k < 4; k++) { const n = [8, 14, 20, 28][k], r0 = [150, 260, 380, 150][k], r1 = [260, 380, 500, 150][k]; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k * 0.2; g.beginPath(); g.moveTo(512 + Math.cos(a) * r0, 512 + Math.sin(a) * r0); g.lineTo(512 + Math.cos(a) * r1, 512 + Math.sin(a) * r1); g.stroke(); } } });
    const pv = mk(new THREE.CircleGeometry(5.6, 72), new THREE.MeshStandardMaterial({ map: paving, roughness: 0.78 }), 0, 0.03, 0, G, false); pv.rotation.x = -Math.PI / 2;
    cyl(1.62, 1.82, 0.74, stoneLight, 0, 0.37, 0, G, 64);
    const dial = engraved(1024, 1024, (g, put) => { g.strokeStyle = 'rgba(60,58,52,.7)'; g.lineWidth = 5; for (const rad of [490, 372, 250]) { g.beginPath(); g.arc(512, 512, rad, 0, 7); g.stroke(); }
      ringText(g, put, 'TAKEDA-ISM', 512, 512, 432, '700 74px Georgia', -Math.PI / 2, 1.5);
      ['INTEGRITY', 'FAIRNESS', 'HONESTY', 'PERSEVERANCE'].forEach((t, i) => ringText(g, put, t, 512, 512, 312, '600 44px Georgia', i * Math.PI / 2 + Math.PI / 4, 1.25));
      ['PATIENT', 'TRUST', 'REPUTATION', 'BUSINESS'].forEach((t, i) => ringText(g, put, t, 512, 512, 196, '600 30px Georgia', i * Math.PI / 2 - Math.PI / 4 + Math.PI / 2, 1.2));
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, L = i % 4 === 0 ? 150 : i % 2 === 0 ? 110 : 70; g.fillStyle = i % 4 === 0 ? 'rgba(190,30,45,.85)' : 'rgba(70,68,62,.75)'; g.beginPath(); g.moveTo(512 + Math.cos(a) * L, 512 + Math.sin(a) * L); g.lineTo(512 + Math.cos(a + 1.5708) * 14, 512 + Math.sin(a + 1.5708) * 14); g.lineTo(512 + Math.cos(a - 1.5708) * 14, 512 + Math.sin(a - 1.5708) * 14); g.fill(); } });
    const top = mk(new THREE.CircleGeometry(1.62, 72), new THREE.MeshStandardMaterial({ map: dial, roughness: 0.55 }), 0, 0.745, 0, G, false); top.rotation.x = -Math.PI / 2;
    const needle = new THREE.Group(); needle.position.y = 0.8; G.add(needle);
    const nm = new THREE.MeshStandardMaterial({ color: 0xb8232f, roughness: 0.3, metalness: 0.6 }); const ng = new THREE.ConeGeometry(0.07, 1.1, 4); ng.rotateX(Math.PI / 2); ng.translate(0, 0, 0.55);
    mk(ng, nm, 0, 0, 0, needle); const n2 = mk(ng.clone(), steel, 0, 0, 0, needle); n2.rotation.y = Math.PI; cyl(0.06, 0.06, 0.07, steel, 0, 0, 0, needle, 16);
    anim.push((dt, t) => { needle.rotation.y = 0.5 + Math.sin(t * 0.35) * 0.35 + Math.sin(t * 1.3) * 0.04; });
  }
  // ---------- Digital Data Tree (Discover)
  { const s = stationById.discover, [x, z] = s.lm, y = heightAt(x, z);
    const v = growTree('Ash Large', 77, { tweak: o => { o.leaves.count = Math.round(o.leaves.count * 0.8); o.leaves.size *= 0.9; } });
    const leafTex = canvasTex(256, 256, (g) => { const rr = rng(9); g.clearRect(0, 0, 256, 256); for (let i = 0; i < 46; i++) { const px = rr() * 236, py = rr() * 236, sz = 8 + rr() * 16; g.fillStyle = `rgba(${200 + rr() * 55},${240},255,${0.75 + rr() * 0.25})`; g.fillRect(px, py, sz, sz); g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeRect(px, py, sz, sz); } });
    const k = 10.5 / v.height, G = new THREE.Group(); G.position.set(x, y - 0.05, z); G.scale.setScalar(k); scene.add(G);
    const trunkM = new THREE.MeshStandardMaterial({ color: 0x9fd8ff, emissive: 0x4fb4ff, emissiveIntensity: 1.5, roughness: 0.35 });
    const leafM = new THREE.MeshStandardMaterial({ map: leafTex, emissiveMap: leafTex, emissive: 0xbfeaff, emissiveIntensity: 1.55, color: 0xe6f7ff, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.5 });
    const tm = new THREE.Mesh(v.bg, trunkM), lmm = new THREE.Mesh(v.lg, leafM); tm.castShadow = true; G.add(tm, lmm);
    const light = new THREE.PointLight(0x7fd0ff, 30, 26, 1.8); light.position.set(x, y + 5, z); scene.add(light);
    // streams of data running out through the lawn
    const lineM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform float uTime; varying vec2 vUv; void main(){ float p = fract(vUv.x * 5.0 - uTime * 0.35); float a = smoothstep(0.0, 0.5, p) * smoothstep(1.0, 0.86, p) * (1.0 - vUv.x); gl_FragColor = vec4(vec3(0.45, 0.85, 1.0) * (0.35 + a * 2.2), (0.25 + a) * (1.0 - vUv.x * 0.8)); }' });
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.3, pts = []; for (let j = 0; j <= 10; j++) { const d = 0.5 + j * 0.62, aa = a + Math.sin(j * 0.6 + i) * 0.14, px = x + Math.cos(aa) * d, pz = z + Math.sin(aa) * d; pts.push(new THREE.Vector3(px, heightAt(px, pz) + 0.05, pz)); } const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.035, 5), lineM); scene.add(tube); }
    anim.push((dt, t) => { lineM.uniforms.uTime.value = t; leafM.emissiveIntensity = 1.5 + Math.sin(t * 1.4) * 0.12; G.rotation.y = Math.sin(t * 0.2) * 0.01; });
  }
  // ---------- Innovation Island (Deploy): flowering columns with red emblems, arched bridge
  { const icons = [g => { g.beginPath(); g.moveTo(64, 14); g.bezierCurveTo(102, 62, 104, 86, 64, 114); g.bezierCurveTo(24, 86, 26, 62, 64, 14); g.fill(); },
      g => { g.lineWidth = 9; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40; g.lineTo(64 + Math.sin(t * 9) * 24, 14 + t * 100); } g.stroke(); g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40; g.lineTo(64 - Math.sin(t * 9) * 24, 14 + t * 100); } g.stroke(); },
      g => { g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(4, 62, 30, 18, 64, 44); g.bezierCurveTo(98, 18, 124, 62, 64, 108); g.fill(); },
      g => { g.fillRect(52, 18, 24, 92); g.fillRect(18, 52, 92, 24); },
      g => { g.lineWidth = 10; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.stroke(); g.beginPath(); g.arc(64, 64, 12, 0, 7); g.fill(); }];
    const cols = [[-3.6, -2.4], [3.4, -3.2], [-0.4, -4.6], [4.4, 1.2], [1.9, 4.5]], green = [], pink = [];
    // scale a crown of leaves to a given width and height, standing on y0
    const fit = (v, x, y0, z, W, H) => { const bb = v.lg.boundingBox, sx = W / (bb.max.x - bb.min.x), sy = H / (bb.max.y - bb.min.y), sz = W / (bb.max.z - bb.min.z); return { x: x - (bb.max.x + bb.min.x) / 2 * sx, y: y0 - bb.min.y * sy, z: z - (bb.max.z + bb.min.z) / 2 * sz, sx, sy, sz }; };
    cols.forEach(([dx, dz], i) => { const x = ISLAND.x + dx, z = ISLAND.z + dz, y = heightAt(x, z), h = 2.7 + r() * 0.9;
      cyl(0.78, 0.86, 0.36, stoneLight, x, y + 0.18, z); cyl(0.07, 0.09, h, steel, x, y + h / 2, z, scene, 8);
      green.push(fit(plants.variants.bush1, x, y + 0.3, z, 1.25, h - 0.3)); pink.push(fit(plants.variants.cherry, x, y + 0.45, z, 1.5, h - 0.5));
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.shadowColor = '#ff2a3a'; g.shadowBlur = 14; g.fillStyle = g.strokeStyle = '#ff3848'; icons[i](g); }), transparent: true, depthWrite: false, toneMapped: false })); sp.position.set(x, y + h + 0.75, z); sp.scale.setScalar(0.95); scene.add(sp); anim.push((dt, t) => { sp.position.y = y + h + 0.75 + Math.sin(t * 1.1 + i) * 0.07; });
    });
    const bv = plants.variants.bush1, cv = plants.variants.cherry;
    scene.add(instanced(bv.lg, bv.leaf, green, { depthMat: bv.depthMat }), instanced(cv.lg, cv.leaf, pink, { depthMat: cv.depthMat }));
    // arched timber bridge
    const [ax, az] = BRIDGE.a, [bx, bz] = BRIDGE.b, L = Math.hypot(bx - ax, bz - az) + 2.4, B = group((ax + bx) / 2, (az + bz) / 2, Math.atan2(bx - ax, bz - az), 0);
    const arch = t => 0.62 + 0.75 * Math.sin(t * Math.PI);
    for (let i = 0; i < 26; i++) { const t = (i + 0.5) / 26, zz = (t - 0.5) * L, p = box(2.3, 0.07, L / 26 - 0.015, wood, 0, arch(t), zz, B); p.rotation.x = -Math.atan(0.75 * Math.PI * Math.cos(t * Math.PI) / L); }
    for (const sx of [-1.12, 1.12]) { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector3(sx, arch(t) + 0.95, (t - 0.5) * L)); if (i % 2 === 0) box(0.08, 0.95, 0.08, woodDark, sx, arch(t) + 0.47, (t - 0.5) * L, B); }
      mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.045, 8), woodDark, 0, 0, 0, B); mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.clone().setY(p.y - 0.45))), 24, 0.025, 6), woodDark, 0, 0, 0, B);
      const beam = pts.map(p => p.clone().setY(p.y - 1.06)); mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(beam), 24, 0.09, 6), woodDark, 0, 0, 0, B); }
    const F = group(FOOTBRIDGE.x, FOOTBRIDGE.z, FOOTBRIDGE.rot, 0); box(2.6, 0.22, 5.6, stoneLight, 0, 0.42, 0, F); box(2.2, 0.5, 0.5, stone, 0, 0.1, -2.2, F); box(2.2, 0.5, 0.5, stone, 0, 0.1, 2.2, F);
  }
  // ---------- Treehouse (Grow)
  { const s = stationById.grow, [x, z] = s.lm, y = heightAt(x, z), G = group(x, z, Math.atan2(s.stage[0] - x, s.stage[1] - z), y), H = 4.3;
    box(5.2, 0.16, 5.2, wood, 0, H, 0, G); for (let i = 0; i < 13; i++) box(0.36, 0.05, 5.2, woodDark, -2.4 + i * 0.4, H + 0.1, 0, G);
    for (const [px, pz] of [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]]) { const b = box(0.2, H + 0.2, 0.2, woodDark, px, H / 2, pz, G); b.rotation.z = -px * 0.03; }
    const cab = new THREE.Group(); cab.position.set(0.2, H + 0.08, -0.7); G.add(cab);
    box(3.5, 2.3, 2.9, wood, 0, 1.15, 0, cab); for (let i = 0; i < 9; i++) box(3.54, 0.03, 0.03, woodDark, 0, 0.25 + i * 0.25, 1.46, cab);
    const roofL = box(2.3, 0.1, 3.4, woodDark, -0.95, 2.72, 0, cab), roofR = box(2.3, 0.1, 3.4, woodDark, 0.95, 2.72, 0, cab); roofL.rotation.z = 0.5; roofR.rotation.z = -0.5;
    const tri = new THREE.Shape(); tri.moveTo(-1.75, 0); tri.lineTo(1.75, 0); tri.lineTo(0, 0.96); for (const zz of [-1.45, 1.4]) { const m = mk(new THREE.ExtrudeGeometry(tri, { depth: 0.05, bevelEnabled: false }), wood, 0, 2.3, zz, cab); }
    const win = new THREE.MeshStandardMaterial({ color: 0x1b2a33, roughness: 0.08, metalness: 0.4, envMapIntensity: 1.6 });
    box(0.9, 0.8, 0.05, win, -0.9, 1.35, 1.47, cab); box(0.8, 1.7, 0.05, woodDark, 0.85, 0.87, 1.47, cab); box(1.0, 0.9, 0.05, win, 1.76, 1.3, 0, cab, Math.PI / 2);
    for (const [ax2, az2, w2, rot] of [[0, 2.5, 5.2, 0], [-2.5, 0, 5.2, Math.PI / 2], [2.5, 0.9, 3.3, Math.PI / 2]]) { box(w2, 0.06, 0.07, woodDark, ax2, H + 1.05, az2, G, rot); box(w2, 0.04, 0.05, woodDark, ax2, H + 0.58, az2, G, rot); for (let i = 0; i <= w2 / 0.65; i++) { const o = -w2 / 2 + i * 0.65; box(0.06, 1.0, 0.06, woodDark, ax2 + (rot ? 0 : o), H + 0.58, az2 + (rot ? o : 0), G); } }
    // stair toward the stage
    const steps = 15, run = 0.3; for (let i = 0; i < steps; i++) { const t = (i + 1) / steps; box(1.1, 0.06, 0.3, wood, 2.5 + 0.55, t * H, -2.0 + (steps - i) * run - 0.6, G); }
    for (const sx of [2.52, 3.58]) { const st = box(0.07, 0.24, Math.hypot(steps * run, H), woodDark, sx, H / 2 - 0.1, -2.0 + steps * run / 2 - 0.45, G); st.rotation.x = Math.atan2(H, steps * run); const hr = box(0.05, 0.05, Math.hypot(steps * run, H), woodDark, sx, H / 2 + 0.95, -2.0 + steps * run / 2 - 0.45, G); hr.rotation.x = Math.atan2(H, steps * run); }
    // work area on the ground: bench, drawings, stacked timber
    const wx = s.stage[0], wz = s.stage[1], W = group(wx, wz, facing(s));
    box(2.2, 0.08, 0.95, wood, 0, 0.92, -0.2, W); for (const [px, pz] of [[-1, -0.6], [1, -0.6], [-1, 0.2], [1, 0.2]]) box(0.09, 0.9, 0.09, woodDark, px, 0.45, pz, W);
    const plan = mk(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshStandardMaterial({ map: canvasTex(512, 340, g => { g.fillStyle = '#f7f5ee'; g.fillRect(0, 0, 512, 340); g.strokeStyle = '#2c5d8a'; g.lineWidth = 2; for (let i = 0; i < 7; i++) g.strokeRect(30 + i * 62, 60, 50, 36); g.fillStyle = '#b8232f'; g.fillRect(30, 130, 300, 8); g.fillStyle = '#2c5d8a'; g.font = '600 22px sans-serif'; g.fillText('One Day Batch Release · next site', 30, 36); for (let i = 0; i < 5; i++) g.fillRect(30, 170 + i * 30, 200 + (i * 53) % 220, 6); }), roughness: 0.7 }), -0.3, 0.965, -0.2, W, false); plan.rotation.x = -Math.PI / 2; plan.rotation.z = 0.12;
    const T = group(wx - s.camDir[1] * 5.2 - s.camDir[0] * 1.5, wz + s.camDir[0] * 5.2 - s.camDir[1] * 1.5, facing(s) + 0.5);
    for (let l = 0; l < 4; l++) for (let i = 0; i < 6; i++) box(0.24, 0.1, 3.2, l % 2 ? wood : woodDark, -0.65 + i * 0.26, 0.08 + l * 0.11, 0, T, l % 2 ? 0.02 : -0.02);
  }
  // ---------- Vision Dome (Stronger): white swept arch with rotor rings and a glazed canopy
  { const s = stationById.stronger, [x, z] = s.lm, y = heightAt(x, z), G = group(x, z, facing(s) - 0.12, y - 0.1);
    const RX = 14, RY = 9.6, th = 2.3, a0 = Math.PI * 1.0, a1 = Math.PI * 0.1, sh = new THREE.Shape(), N = 48;
    for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N, px = Math.cos(a) * RX, py = Math.sin(a) * RY; i ? sh.lineTo(px, py) : sh.moveTo(px, py); }
    for (let i = N; i >= 0; i--) { const a = a0 + (a1 - a0) * i / N, tt = i / N, k = th * (0.55 + 0.45 * Math.sin(tt * Math.PI)) * (1 - 0.35 * tt); sh.lineTo(Math.cos(a) * (RX - k), Math.sin(a) * (RY - k * 0.92)); }
    const band = mk(new THREE.ExtrudeGeometry(sh, { depth: 4.6, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3, curveSegments: 24 }), white, 0, 0, -2.3, G);
    const ringG = new THREE.TorusGeometry(0.56, 0.09, 10, 28), hubG = new THREE.CircleGeometry(0.56, 24), dark = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.5, metalness: 0.3 });
    const bladeG = new THREE.BoxGeometry(0.1, 0.5, 0.02); bladeG.translate(0, 0.27, 0);
    for (let i = 1; i < 10; i++) { const tt = i / 10.4, a = a0 + (a1 - a0) * tt, k = th * (0.55 + 0.45 * Math.sin(tt * Math.PI)) * (1 - 0.35 * tt) * 0.5, px = Math.cos(a) * (RX - k), py = Math.sin(a) * (RY - k * 0.92);
      mk(ringG, steel, px, py, 2.44, G); mk(hubG, dark, px, py, 2.43, G, false); const rot = new THREE.Group(); rot.position.set(px, py, 2.47); G.add(rot); for (let b = 0; b < 3; b++) { const bl = mk(bladeG, white, 0, 0, 0, rot, false); bl.rotation.z = b * 2.094; } anim.push((dt) => { rot.rotation.z -= dt * (0.5 + (i % 3) * 0.15); }); }
    const dome = mk(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), glass, 2.2, 0, -1.2, G, false); dome.scale.set(10.6, 7.2, 7.8); dome.renderOrder = 4;
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 1), new THREE.LineBasicMaterial({ color: 0xf2f2f2 })); frame.scale.copy(dome.scale).multiplyScalar(1.002); frame.position.copy(dome.position); G.add(frame);
    const floor = mk(new THREE.CircleGeometry(10.2, 48), stoneLight, 2.2, 0.14, -1.2, G, false); floor.rotation.x = -Math.PI / 2; floor.scale.set(1, 0.74, 1);
    for (const [cx, cz, h] of [[-2.5, -2.2, 5.2], [2.4, -3.4, 6.2], [6.4, -1.8, 5.0]]) { cyl(0.2, 0.26, h, wood, cx, h / 2, cz, G, 12); for (let b = 0; b < 4; b++) { const br = cyl(0.07, 0.11, 2.2, wood, cx, h - 0.6, cz, G, 8); br.rotation.set(0.55 * Math.cos(b * 1.57), 0, 0.55 * Math.sin(b * 1.57)); br.position.x += Math.sin(b * 1.57) * -0.55; br.position.z += Math.cos(b * 1.57) * 0.55; br.position.y += 0.8; } }
    for (let i = 0; i < 3; i++) box(8.5 - i * 0.8, 0.16, 0.9, stoneLight, 1.0, 0.1 - i * 0.02, 5.4 + i * 0.9, G);
    // flag
    const fp = cyl(0.05, 0.06, 9, steel, -11.6, 4.5, 3.4, G, 10); const fg = new THREE.PlaneGeometry(2.6, 1.5, 16, 6); const flagM = new THREE.MeshStandardMaterial({ map: tex('img/logo.png', { repeat: false }), side: THREE.DoubleSide, roughness: 0.8, color: 0xffffff });
    const flag = mk(fg, flagM, -10.25, 8.1, 3.4, G); const base = fg.attributes.position.array.slice();
    anim.push((dt, t) => { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const u = (base[i * 3] + 1.3) / 2.6; p.setZ(i, Math.sin(u * 5 - t * 3.2) * 0.16 * u); } p.needsUpdate = true; fg.computeVertexNormals(); });
  }
  // ---------- Waterfall terrace (Plan): four standing stones for Patient · Trust · Reputation · Business
  { const s = stationById.plan, G = group(s.stage[0], s.stage[1], facing(s));
    ['PATIENT', 'TRUST', 'REPUTATION', 'BUSINESS'].forEach((w, i) => { const tx = engraved(256, 512, (g, put) => { put(String(i + 1), 128, 92, '700 96px Georgia'); g.fillStyle = 'rgba(184,35,47,.9)'; g.fillRect(78, 162, 100, 7); put(w, 128, 338, '700 50px Georgia', -Math.PI / 2); }, '#b4b0a7');
      const m = [stone, stone, stone, stone, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 }), stone]; const st = mk(new THREE.BoxGeometry(0.72, 1.55 + (i % 2) * 0.12, 0.2), m, -3.0 + i * 2.0, 0.78, -2.3 + Math.abs(i - 1.5) * 0.3, G); st.rotation.y = (1.5 - i) * 0.16; });
  }
  // ---------- Purpose Star terrace (People)
  { const s = stationById.people, G = group(s.stage[0], s.stage[1], 0);
    for (let i = 0; i < 15; i++) { const a = Math.PI + (i / 14) * Math.PI, px = Math.cos(a) * 6.0, pz = Math.sin(a) * 6.0; const b = box(1.32, 0.5, 0.36, stoneLight, px, 0.25, pz, G); b.rotation.y = -a + Math.PI / 2; }
    const tx = engraved(1024, 256, (g, put) => { put('Better health for people,', 512, 92, 'italic 600 54px Georgia'); put('brighter future for the world.', 512, 168, 'italic 600 54px Georgia'); });
    const pl = mk(new THREE.BoxGeometry(2.6, 0.66, 0.16), [stone, stone, stone, stone, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 }), stone], 0, 0.6, -5.2, G); pl.rotation.x = -0.5;
  }
  // ---------- benches: Conversation Garden (Recognize) and resting places
  const seats = {};
  const bench = (x, z, ry, len = 1.9) => { const G = group(x, z, ry); for (let i = 0; i < 5; i++) box(len, 0.035, 0.085, wood, 0, 0.45, -0.2 + i * 0.1, G); for (let i = 0; i < 4; i++) { const b = box(len, 0.085, 0.03, wood, 0, 0.62 + i * 0.11, -0.3 - i * 0.02, G); b.rotation.x = -0.14; } for (const sx of [-len / 2 + 0.12, len / 2 - 0.12]) { box(0.05, 0.45, 0.5, steel, sx, 0.225, 0, G); box(0.05, 0.6, 0.05, steel, sx, 0.72, -0.31, G); } return G; };
  { const s = stationById.recognize, f = facing(s), [cx, cz] = s.stage, px = -s.camDir[1], pz = s.camDir[0];
    const place = (lat, back, turn) => { const x = cx + px * lat - s.camDir[0] * back, z = cz + pz * lat - s.camDir[1] * back; bench(x, z, f + turn, 1.5); return { x, z, ry: f + turn }; };
    seats.recognize = [place(0, 1.9, 0), place(-1.8, 1.35, 0.5), place(1.8, 1.35, -0.5)];
    const T = group(cx - s.camDir[0] * 0.3, cz - s.camDir[1] * 0.3, f); cyl(0.46, 0.46, 0.05, stoneLight, 0, 0.36, 0, T, 32); cyl(0.1, 0.16, 0.34, stone, 0, 0.17, 0, T, 12);
  }
  for (const [bx, bz, br] of [[-35.5, 14.5, 2.4], [5.2, -0.6, -2.2], [-21.5, -15.2, 0.6], [22, 24.3, Math.PI], [-5, 36.2, 1.3], [5, 36.2, -1.3], [-9.5, 21.5, 0.5]]) if (!inSightLine(bx, bz, -2.5)) bench(bx, bz, br);
  // stone lanterns
  for (const [lx, lz] of [[-34.5, 3.5], [-22, 20.5], [-4.2, 30.5], [14.2, 8.6], [-31.5, -15.5], [20.5, -29.5], [31, 29.5], [-6, -12.5]]) { if (inSightLine(lx, lz)) continue; const G = group(lx, lz, r() * 3); cyl(0.2, 0.26, 0.2, stone, 0, 0.1, 0, G, 8); cyl(0.09, 0.11, 0.7, stone, 0, 0.55, 0, G, 8); cyl(0.26, 0.2, 0.1, stone, 0, 0.95, 0, G, 6); box(0.3, 0.26, 0.3, stoneLight, 0, 1.13, 0, G); const cap = cyl(0.03, 0.36, 0.2, stone, 0, 1.36, 0, G, 6); const glow = mk(new THREE.BoxGeometry(0.18, 0.16, 0.18), new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc56b, emissiveIntensity: 0.9 }), 0, 1.13, 0, G, false); glow.scale.setScalar(1.02); }

  engine.onUpdate((dt, t) => { for (const f of anim) f(dt, t); });
  return { seats };
}
