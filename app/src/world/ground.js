// Terrain, gravel walks, pond, stream and waterfall.
import * as THREE from 'three';
import { tex } from './assets.js';
import { heightAt, buildMask, MASK_WORLD, WATER_Y, FALL, ISLAND } from './layout.js';
import { SUN_DIR } from './sky.js';

export function createGround(engine) {
  const { scene } = engine; const mask = buildMask(1024);
  const maskTex = new THREE.CanvasTexture(mask.canvas); maskTex.flipY = false; maskTex.minFilter = THREE.LinearFilter; maskTex.generateMipmaps = false;

  // ---- terrain: one grid, dense in the garden and coarse on the hills
  const N = 340, warp = u => 0.14 * u + 0.86 * u ** 5, EXT = 760;
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array((N + 1) * (N + 1) * 3); const idx = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = EXT * warp(i / N * 2 - 1), z = EXT * warp(j / N * 2 - 1), k = (j * (N + 1) + i) * 3; pos[k] = x; pos[k + 1] = heightAt(x, z); pos[k + 2] = z; }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, metalness: 0 });
  const U = { tGrass: { value: tex('env/grass.jpg') }, tGrassN: { value: tex('env/grass_n.jpg', { srgb: false }) }, tGravel: { value: tex('env/gravel.jpg') }, tGravelN: { value: tex('env/gravel_n.jpg', { srgb: false }) }, tRock: { value: tex('env/rock.jpg') }, tPebble: { value: tex('env/pebble.jpg') }, tMask: { value: maskTex } };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNormal;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vWNormal = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tGrass, tGrassN, tGravel, tGravelN, tRock, tPebble, tMask; varying vec3 vWPos; varying vec3 vWNormal; float gMask;`)
      .replace('#include <map_fragment>', `
        vec2 wuv = vWPos.xz;
        float m = texture2D(tMask, wuv / ${MASK_WORLD.toFixed(1)} + 0.5).r;
        m = smoothstep(0.34, 0.6, m + (texture2D(tGravel, wuv * 0.09).r - 0.75) * 0.5); gMask = m;
        float macro = texture2D(tGrass, wuv * 0.013).g;
        vec3 gcol = texture2D(tGrass, wuv * 0.21).rgb * (0.62 + 1.25 * macro);
        gcol = mix(gcol, texture2D(tGrass, wuv * 0.047).rgb * 0.95, 0.35);
        vec3 pcol = texture2D(tGravel, wuv * 0.45).rgb * vec3(0.62, 0.60, 0.55) * (0.82 + 0.3 * texture2D(tGravel, wuv * 0.05).g);
        float slope = 1.0 - vWNormal.y;
        vec3 rcol = mix(texture2D(tRock, vWPos.xy * 0.17).rgb, texture2D(tRock, vWPos.zy * 0.17).rgb, step(0.5, abs(vWNormal.x)));
        vec3 col = mix(gcol, pcol, m);
        col = mix(col, rcol * 0.85, smoothstep(0.30, 0.5, slope) * step(vWPos.y, 16.0) * (1.0 - smoothstep(64.0, 90.0, length(wuv))));
        float wet = smoothstep(${(WATER_Y + 0.12).toFixed(2)}, ${(WATER_Y - 0.25).toFixed(2)}, vWPos.y);
        col = mix(col, texture2D(tPebble, wuv * 0.33).rgb * vec3(0.5, 0.5, 0.44), wet);
        float hillm = smoothstep(3.0, 11.0, vWPos.y) * smoothstep(58.0, 84.0, length(wuv));
        float canopy = texture2D(tRock, wuv * 0.035).r * texture2D(tRock, wuv * 0.011 + 0.37).r;
        col = mix(col, vec3(0.030, 0.060, 0.024) * (0.25 + 5.5 * canopy), hillm * 0.92);
        float far = smoothstep(95.0, 380.0, length(wuv)); col = mix(col, vec3(0.045, 0.085, 0.035), far * 0.8);
        diffuseColor.rgb = col;`)
      .replace('#include <normal_fragment_maps>', `
        vec3 tn = mix(texture2D(tGrassN, vWPos.xz * 0.21).xyz, texture2D(tGravelN, vWPos.xz * 0.45).xyz, gMask) * 2.0 - 1.0;
        normal = normalize(normal + (viewMatrix * vec4(tn.x, 0.0, tn.y, 0.0)).xyz * 0.6);`);
  };
  const terrain = new THREE.Mesh(geo, mat); terrain.receiveShadow = true; terrain.name = 'terrain'; scene.add(terrain);

  // ---- water: pond, stream and pool share one level
  const X0 = -40, X1 = 43, Z0 = -34.5, Z1 = 11, sx = 166, sz = 91;
  const wg = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, sx, sz); wg.rotateX(-Math.PI / 2); wg.translate((X0 + X1) / 2, WATER_Y, (Z0 + Z1) / 2);
  const wp = wg.attributes.position, depth = new Float32Array(wp.count);
  for (let i = 0; i < wp.count; i++) depth[i] = WATER_Y - heightAt(wp.getX(i), wp.getZ(i));
  wg.setAttribute('depth', new THREE.BufferAttribute(depth, 1));
  const WU = { uTime: { value: 0 }, tWN: { value: tex('env/waternormals.jpg', { srgb: false }) }, uFall: { value: new THREE.Vector3(FALL.x, 0, FALL.z + 1.2) } };
  const wm = new THREE.MeshPhysicalMaterial({ color: 0x14302e, roughness: 0.05, metalness: 0, transparent: true, opacity: 1, envMapIntensity: 1.25, specularIntensity: 1, ior: 1.33 });
  wm.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, WU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float depth; varying float vDepth; varying vec3 vWPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvDepth = depth; vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform sampler2D tWN; uniform vec3 uFall; varying float vDepth; varying vec3 vWPos;')
      .replace('#include <map_fragment>', `
        if (vDepth < 0.0) discard;
        float shallow = 1.0 - smoothstep(0.0, 0.9, vDepth);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.30, 0.24), shallow * 0.7);
        diffuseColor.a = mix(0.93, 0.42, shallow * shallow);
        float fd = length(vWPos.xz - uFall.xz);                         // churned water under the fall
        float foam = smoothstep(7.5, 1.0, fd) * smoothstep(0.35, 0.75, texture2D(tWN, vWPos.xz * 0.2 + vec2(0.0, uTime * 0.25)).r + texture2D(tWN, vWPos.xz * 0.47 - vec2(uTime * 0.11, 0.0)).g - 0.55);
        float edge = smoothstep(0.10, 0.0, vDepth) * 0.35;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 0.97), clamp(foam + edge, 0.0, 1.0)); diffuseColor.a = max(diffuseColor.a, foam);`)
      .replace('#include <normal_fragment_maps>', `
        vec3 wn = texture2D(tWN, vWPos.xz * 0.10 + vec2(uTime * 0.013, uTime * 0.021)).xyz + texture2D(tWN, vWPos.xz * 0.29 + vec2(-uTime * 0.027, uTime * 0.012)).xyz - 1.0;
        float chop = 0.10 + 0.5 * smoothstep(9.0, 1.0, length(vWPos.xz - uFall.xz));
        normal = normalize(normal + (viewMatrix * vec4(wn.x, 0.0, wn.y, 0.0)).xyz * chop);`);
  };
  const water = new THREE.Mesh(wg, wm); water.receiveShadow = true; water.renderOrder = 2; water.name = 'water'; scene.add(water);

  // ---- waterfall: translucent falling sheets, mist and a low stone lip
  const fallMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: { value: 0 }, uSun: { value: SUN_DIR } },
    vertexShader: 'varying vec2 vUv; varying float vSeed; attribute float seed; void main(){ vUv = uv; vSeed = seed; vec3 p = position; p.z += (1.0 - uv.y) * (1.0 - uv.y) * 1.15; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: `uniform float uTime; varying vec2 vUv; varying float vSeed;
      float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
      void main(){
        float fallT = uTime * (1.5 + vUv.y * 0.2);
        float n = vn(vec2(vUv.x * 26.0 + vSeed * 7.0, vUv.y * 2.4 + fallT)) * 0.6 + vn(vec2(vUv.x * 70.0, vUv.y * 5.0 + fallT * 1.6 + vSeed)) * 0.4;
        float streak = smoothstep(0.28, 0.85, n);
        float edge = smoothstep(0.0, 0.10, vUv.x) * smoothstep(1.0, 0.90, vUv.x);
        float a = (0.50 + 0.5 * streak) * edge * smoothstep(1.0, 0.94, vUv.y) * (0.75 + 0.25 * smoothstep(0.0, 0.2, vUv.y));
        vec3 col = mix(vec3(0.70, 0.80, 0.86), vec3(1.0), streak) * 1.05;
        gl_FragColor = vec4(col, a * 0.94);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const sheets = new THREE.Group(); const nS = 4, gap = 0.55, sw = (FALL.w - 2.2 - gap * (nS - 1)) / nS;
  for (let i = 0; i < nS; i++) {
    const g = new THREE.PlaneGeometry(sw, FALL.h + 0.5, 10, 14); g.setAttribute('seed', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(i * 1.37 + 0.3), 1));
    const m = new THREE.Mesh(g, fallMat); m.position.set(FALL.x - (FALL.w - 2.2) / 2 + sw / 2 + i * (sw + gap), WATER_Y + (FALL.h + 0.5) / 2 - 0.1, FALL.z + 0.55); sheets.add(m);
  }
  sheets.renderOrder = 3; scene.add(sheets);
  // mist
  const mc = document.createElement('canvas'); mc.width = mc.height = 128; const mg = mc.getContext('2d'); const rg = mg.createRadialGradient(64, 64, 4, 64, 64, 64); rg.addColorStop(0, 'rgba(255,255,255,.5)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); mg.fillStyle = rg; mg.fillRect(0, 0, 128, 128);
  const mistMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(mc), transparent: true, depthWrite: false, opacity: 0.5 });
  const mist = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(mistMat.clone()); s.userData = { ph: Math.random() * 10, x: FALL.x + (Math.random() - 0.5) * (FALL.w - 2), sp: 0.12 + Math.random() * 0.1 }; mist.push(s); scene.add(s); }

  engine.onUpdate((dt, t) => {
    WU.uTime.value = t; fallMat.uniforms.uTime.value = t;
    for (const s of mist) { const u = (t * s.userData.sp + s.userData.ph) % 1; s.position.set(s.userData.x + Math.sin(u * 6 + s.userData.ph) * 0.5, WATER_Y + 0.2 + u * 3.2, FALL.z + 1.6 + u * 2.6); s.scale.setScalar(2.2 + u * 4.5); s.material.opacity = 0.34 * Math.sin(u * Math.PI); }
  });
  return { terrain, water, mask };
}
