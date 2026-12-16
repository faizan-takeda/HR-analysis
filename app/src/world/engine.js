// Renderer, post-processing, quality tiers and the frame loop.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const QUALITY = {
  high:   { pr: 1.5, shadow: 4096, post: true,  dof: true,  grass: 1.0,  trees: 1.0, far: 1.0 },
  medium: { pr: 1.0, shadow: 2048, post: true,  dof: false, grass: 0.55, trees: 0.8, far: 0.7 },
  qa:     { pr: 1.0, shadow: 1024, post: false, dof: false, grass: 0.05, trees: 0.3, far: 0.08 }   // software-rendered test runs only
  ,qapost: { pr: 1.0, shadow: 1024, post: true, dof: true, grass: 0.05, trees: 0.3, far: 0.08 }
};

export function webglAvailable() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch { return false; } }

// Balanced is the floor: any unknown tier name (including the retired "low") resolves to it.
export const qualityTier = name => (Object.hasOwn(QUALITY, name) ? name : 'medium');

export function createEngine(canvas, { quality = 'medium', qa = false } = {}) {
  quality = qualityTier(quality);
  const Q = { ...QUALITY[quality], name: quality };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !Q.post, powerPreference: 'high-performance', preserveDrawingBuffer: qa });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.82;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.12, 2400);
  camera.position.set(0, 60, 110);
  let composer = null, bloom = null, bokeh = null, pr = 1, shiftPx = 0, shiftNow = 0;
  const updaters = []; const clock = new THREE.Clock(); let running = false, raf = 0, frame = 0;
  const stats = { fps: 60, ms: 16, samples: [] };

  function buildPost() {
    composer = null; if (!Q.post) return;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { samples: 4, type: THREE.HalfFloatType });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    if (Q.dof) { bokeh = new BokehPass(scene, camera, { focus: 6, aperture: 0.00012, maxblur: 0.006 }); bokeh.enabled = false; composer.addPass(bokeh); } else bokeh = null;
    bloom = new UnrealBloomPass(size, 0.16, 0.7, 0.92); composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  function resize() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    pr = Math.min(window.devicePixelRatio || 1, Q.pr); if (qa) pr = Math.min(pr, 1);
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
    camera.aspect = w / h; applyShift(w, h);
    if (composer) { composer.setPixelRatio(pr); composer.setSize(w, h); }
  }
  function applyShift(w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight) { if (Math.abs(shiftNow) < 0.5) camera.clearViewOffset(); else camera.setViewOffset(w, h, shiftNow, 0, w, h); camera.updateProjectionMatrix(); }
  buildPost(); resize(); window.addEventListener('resize', resize);

  function renderFrame(dt) {
    const t = clock.elapsedTime;
    if (Math.abs(shiftPx - shiftNow) > 0.5) { shiftNow += (shiftPx - shiftNow) * Math.min(1, dt * 4); applyShift(); }
    for (const u of updaters) u(dt, t);
    if (composer) composer.render(dt); else renderer.render(scene, camera);
    frame++;
  }
  function loop() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.1);
    renderFrame(dt);
    stats.samples.push(dt); if (stats.samples.length > 90) stats.samples.shift();
    stats.ms = stats.samples.reduce((a, b) => a + b, 0) / stats.samples.length * 1000; stats.fps = 1000 / stats.ms;
    raf = qa ? setTimeout(loop, 120) : requestAnimationFrame(loop);
  }
  return {
    renderer, scene, camera, Q, stats, qa,
    onUpdate: f => updaters.push(f),
    start() { if (running) return; running = true; clock.start(); loop(); },
    stop() { running = false; qa ? clearTimeout(raf) : cancelAnimationFrame(raf); },
    get frame() { return frame; },
    // shift the optical centre sideways (pixels) so the subject sits in the part of the screen not covered by panels
    setCenterShift(px) { shiftPx = px; },
    setFocus(dist, on) { if (bokeh) { bokeh.enabled = !!on; bokeh.uniforms.focus.value = dist; } },
    // step the simulation by a fixed dt (used by automated visual tests so results are repeatable)
    step(dt = 1 / 30, n = 1) { for (let i = 0; i < n; i++) { clock.elapsedTime += dt; renderFrame(dt); } },
    setQuality(name) { name = qualityTier(name); Object.assign(Q, QUALITY[name], { name }); renderer.shadowMap.needsUpdate = true; buildPost(); resize(); },
    resize
  };
}
