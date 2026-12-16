// Camera direction: butterfly-led flights between places, framed shots at each place, a gentle user orbit, and an optional stroll mode.
import * as THREE from 'three';
import { STATIONS, stationById, heightAt, groundY, isWater } from './layout.js';

const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function createDirector(engine, sky, butterflies, audio) {
  const cam = engine.camera, canvas = engine.renderer.domElement;
  const base = { pos: V(0, 30, 90), look: V(2, 5, -4), fov: 44 }, user = { yaw: 0, pitch: 0, zoom: 1 };
  let mode = 'overview', tween = null, orbitA = Math.PI / 2 - 0.35, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, focusDist = 0;
  const roam = { yaw: Math.PI, pitch: -0.05, pos: V(0, 0, 44), walkTo: null, keys: {} };
  const listeners = { click: [], change: [] };
  const tmp = V(), tmp2 = V();

  // ---- poses
  const sGround = s => heightAt(s.stage[0], s.stage[1]);
  const off = (s, along, lat, y) => V(s.stage[0] + s.camDir[0] * along - s.camDir[1] * lat, sGround(s) + y, s.stage[1] + s.camDir[1] * along + s.camDir[0] * lat);
  const poses = {
    wide(s) { if (s.vista) return { pos: off(s, 7.5, 0.6, 3.1), look: V(0, 13, -34), fov: 46 }; const l = off(s, -1.2, 0, 1.7); l.lerp(V(s.lm[0], heightAt(s.lm[0], s.lm[1]) + 3.2, s.lm[1]), 0.42); return { pos: off(s, 11.5, 2.2, 2.7), look: l, fov: 42 }; },
    group(s) { if (s.vista) return poses.wide(s); if (s.cast === 'none') { const l = V(s.lm[0], heightAt(s.lm[0], s.lm[1]) + 3, s.lm[1]); return { pos: off(s, 6.5, -1.2, 2.0), look: l, fov: 44 }; } const sit = s.cast === 'sit'; return { pos: off(s, sit ? 5.2 : 5.6, 0.4, sit ? 1.4 : 1.66), look: off(s, sit ? -1.3 : -1.0, 0, sit ? 0.92 : 1.32), fov: sit ? 47 : 37 }; },
    speaker(s, p, h, side = 1) { const look = V(p.x, p.y - 0.1, p.z); const pos = V(p.x + s.camDir[0] * 2.5 - s.camDir[1] * 0.6 * side, p.y + 0.02, p.z + s.camDir[1] * 2.5 + s.camDir[0] * 0.6 * side); return { pos, look, fov: 29, focus: true }; },
    orbit() { return { pos: V(Math.cos(orbitA) * 88, 30, Math.sin(orbitA) * 88 + 2), look: V(2, 5, -4), fov: 44 }; }
  };
  function shot(p, dur = 1.6) { user.yaw = user.pitch = 0; user.zoom = 1; mode = 'shot'; focusDist = p.focus ? p.pos.distanceTo(p.look) : 0;
    if (reduced || dur <= 0) { tween = null; base.pos.copy(p.pos); base.look.copy(p.look); base.fov = p.fov; return Promise.resolve(); }
    return new Promise(done => { tween = { t: 0, dur, fromPos: base.pos.clone(), fromLook: base.look.clone(), fromFov: base.fov, to: p, done }; }); }
  // a flight: rise, travel along a soft arc that stays above the ground, settle into the wide shot. The butterfly flies it just ahead.
  function flyTo(id, { instant = false } = {}) {
    const s = stationById[id], p = poses.wide(s); user.yaw = user.pitch = 0; user.zoom = 1; mode = 'shot'; focusDist = 0;
    butterflies.hoverAt(off(s, 1.6, -1.5, s.vista ? 2.2 : 1.9));
    const dist = base.pos.distanceTo(p.pos);
    if (instant || reduced || dist < 1) { tween = null; base.pos.copy(p.pos); base.look.copy(p.look); base.fov = p.fov; emit('change'); return Promise.resolve(); }
    const a = base.pos.clone(), b = p.pos.clone(), lift = Math.min(16, 3.5 + dist * 0.12), pts = [a];
    for (const u of [0.3, 0.62]) { const q = a.clone().lerp(b, u); q.y = Math.max(q.y, groundY(q.x, q.z) + 3) + lift * Math.sin(u * Math.PI) * (a.y > 30 ? 0.2 : 1); pts.push(q); } pts.push(b);
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); butterflies.lead(curve);
    return new Promise(done => { tween = { t: 0, dur: THREE.MathUtils.clamp(dist / 13, 3.4, 6.8), curve, fromLook: base.look.clone(), fromFov: base.fov, to: p, fly: true, done: () => { butterflies.hoverAt(off(s, 1.6, -1.5, s.vista ? 2.2 : 1.9)); done(); } }; });
  }
  function skip() { if (!tween) return; const tw = tween; tween = null; base.pos.copy(tw.to.pos); base.look.copy(tw.to.look); base.fov = tw.to.fov; tw.done?.(); }
  function overview() { const p = poses.orbit(); mode = 'shot'; return shot(p, 3).then(() => { mode = 'overview'; user.yaw = user.pitch = 0; }); }
  function setRoam(on) { if (on) { const y = Math.atan2(base.look.x - base.pos.x, base.look.z - base.pos.z); roam.yaw = y; roam.pitch = -0.04; roam.pos.set(base.pos.x, 0, base.pos.z); if (isWater(roam.pos.x, roam.pos.z) || base.pos.y > 12) roam.pos.set(0, 0, 33); roam.walkTo = null; tween = null; mode = 'roam'; } else if (mode === 'roam') { base.pos.copy(cam.position); base.look.copy(cam.position).add(cam.getWorldDirection(tmp).multiplyScalar(8)); mode = 'shot'; } emit('change'); }

  // ---- input: drag to look, wheel to zoom, click to walk / select
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (mode === 'roam') { roam.yaw -= dx * 0.004; roam.pitch = THREE.MathUtils.clamp(roam.pitch - dy * 0.003, -0.6, 0.6); }
    else if (mode === 'overview') { orbitA += dx * 0.004; user.pitch = THREE.MathUtils.clamp(user.pitch + dy * 0.002, -0.25, 0.35); }
    else { user.yaw = THREE.MathUtils.clamp(user.yaw - dx * 0.004, -1.5, 1.5); user.pitch = THREE.MathUtils.clamp(user.pitch + dy * 0.003, -0.3, 0.5); } });
  canvas.addEventListener('pointerup', e => { if (drag && drag.moved < 6) { const hit = groundHit(e.clientX, e.clientY); emit('click', { x: e.clientX, y: e.clientY, point: hit }); if (mode === 'roam' && hit && !isWater(hit.x, hit.z) && hit.distanceTo(cam.position) < 90) roam.walkTo = hit; } drag = null; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (mode === 'roam') return; user.zoom = THREE.MathUtils.clamp(user.zoom * (1 + Math.sign(e.deltaY) * 0.08), 0.45, 1.9); }, { passive: false });
  const onKey = (e, down) => { if (/input|textarea/i.test(e.target?.tagName || '')) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k) && mode === 'roam') { roam.keys[k] = down; roam.walkTo = null; e.preventDefault(); } };
  window.addEventListener('keydown', e => onKey(e, true)); window.addEventListener('keyup', e => onKey(e, false));
  const ray = new THREE.Raycaster();
  function groundHit(cx, cy) { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), cam); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -0.02) return null; let t = 0; for (let i = 0; i < 260; i++) { t += Math.max(0.25, t * 0.03); tmp.copy(o).addScaledVector(d, t); if (tmp.y <= groundY(tmp.x, tmp.z)) return tmp.clone(); if (t > 260) break; } return null; }
  function emit(k, v) { for (const f of listeners[k]) f(v); }

  engine.onUpdate((dt, t) => {
    if (tween) { tween.t += dt / tween.dur; const u = Math.min(1, tween.t), e = ease(u);
      if (tween.curve) { tween.curve.getPointAt(e, base.pos); butterflies.progress(e); const ahead = tween.curve.getPointAt(Math.min(1, e + 0.08), tmp); const w = Math.sin(Math.PI * u) * 0.55; base.look.copy(tween.fromLook).lerp(tween.to.look, ease(Math.min(1, u * 1.25))).lerp(ahead.addScaledVector(tween.curve.getTangentAt(e, tmp2), 8), w); }
      else { base.pos.copy(tween.fromPos).lerp(tween.to.pos, e); base.look.copy(tween.fromLook).lerp(tween.to.look, e); }
      base.fov = tween.fromFov + (tween.to.fov - tween.fromFov) * e; if (u >= 1) { const d = tween.done; tween = null; d?.(); emit('change'); } }
    if (mode === 'overview') { orbitA += dt * 0.018; const p = poses.orbit(); base.pos.copy(p.pos); base.look.copy(p.look); base.fov = p.fov; }
    if (mode === 'roam') {
      const k = roam.keys, f = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0), st = (k.d ? 1 : 0) - (k.a ? 1 : 0); if (k.arrowleft) roam.yaw += dt * 1.6; if (k.arrowright) roam.yaw -= dt * 1.6;
      let mx = Math.sin(roam.yaw) * f - Math.cos(roam.yaw) * st, mz = Math.cos(roam.yaw) * f + Math.sin(roam.yaw) * st, sp = 3.6;
      if (roam.walkTo) { const dx = roam.walkTo.x - roam.pos.x, dz = roam.walkTo.z - roam.pos.z, d = Math.hypot(dx, dz); if (d < 0.4) roam.walkTo = null; else { mx = dx / d; mz = dz / d; sp = Math.min(5.5, 1.5 + d * 1.2); const want = Math.atan2(mx, mz); let dy = want - roam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); if (d > 3) roam.yaw += dy * Math.min(1, dt * 1.6); } }
      const nx = roam.pos.x + mx * sp * dt, nz = roam.pos.z + mz * sp * dt; if ((mx || mz) && !isWater(nx, nz) && Math.hypot(nx, nz) < 74 && heightAt(nx, nz) < 9) { roam.pos.x = nx; roam.pos.z = nz; } else if (roam.walkTo) roam.walkTo = null;
      const bob = (mx || mz) ? Math.sin(t * 9) * 0.025 : 0; tmp.set(roam.pos.x, heightAt(roam.pos.x, roam.pos.z) + 1.66 + bob, roam.pos.z); cam.position.lerp(tmp, 1 - Math.exp(-dt * 10));
      cam.fov += (52 - cam.fov) * 0.1; cam.updateProjectionMatrix(); tmp2.set(Math.sin(roam.yaw) * Math.cos(roam.pitch), Math.sin(roam.pitch), Math.cos(roam.yaw) * Math.cos(roam.pitch)); cam.lookAt(tmp.copy(cam.position).add(tmp2)); sky.follow(tmp.copy(cam.position).addScaledVector(tmp2, 14)); engine.setFocus(0, false);
    } else {
      // user orbit on top of the directed pose
      const rel = tmp.copy(base.pos).sub(base.look), dist = rel.length() * user.zoom; const yaw = Math.atan2(rel.x, rel.z) + user.yaw, pitch = THREE.MathUtils.clamp(Math.asin(rel.y / rel.length()) + user.pitch, -0.05, 1.3);
      tmp2.set(base.look.x + Math.sin(yaw) * Math.cos(pitch) * dist, base.look.y + Math.sin(pitch) * dist, base.look.z + Math.cos(yaw) * Math.cos(pitch) * dist);
      if (!tween) { tmp2.x += Math.sin(t * 0.21) * 0.05 * dist * 0.1; tmp2.y += Math.sin(t * 0.17 + 1) * 0.03 * dist * 0.1; }
      tmp2.y = Math.max(tmp2.y, groundY(tmp2.x, tmp2.z) + 0.5);
      cam.position.copy(tmp2); if (Math.abs(cam.fov - base.fov) > 0.01) { cam.fov = base.fov; cam.updateProjectionMatrix(); } cam.lookAt(base.look); sky.follow(base.look);
      engine.setFocus(focusDist * user.zoom, focusDist > 0 && !tween);
    }
    audio?.update(dt, cam.position, Math.atan2(-cam.getWorldDirection(tmp).x, -tmp.z));
  });
  return {
    poses, shot, flyTo, skip, overview, setRoam, on: (k, f) => listeners[k].push(f), setReduced: v => { reduced = v; }, get reduced() { return reduced; },
    get mode() { return mode; }, get flying() { return !!tween; }, get userMoved() { return Math.abs(user.yaw) + Math.abs(user.pitch) > 0.01 || user.zoom !== 1; },
    resetView() { user.yaw = user.pitch = 0; user.zoom = 1; },
    project(v, out = {}) { tmp.copy(v).project(cam); const r = canvas.getBoundingClientRect(); out.x = (tmp.x * 0.5 + 0.5) * r.width; out.y = (-tmp.y * 0.5 + 0.5) * r.height; out.visible = tmp.z < 1 && tmp.z > -1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1; out.dist = v.distanceTo(cam.position); return out; },
    nearestStation() { let best = null, bd = 1e9; for (const s of STATIONS) { const d = Math.hypot(cam.position.x - s.stage[0], cam.position.z - s.stage[1]); if (d < bd) { bd = d; best = s; } } return { station: best, dist: bd }; }
  };
}
