// People: rigged Microsoft Rocketbox avatars (MIT) with shared motion-captured clips, gaze, blinking and audio-driven mouth shapes.
import * as THREE from 'three';
import { loadGLB, BASE } from './assets.js';
import { heightAt } from './layout.js';

const sane = n => THREE.PropertyBinding.sanitizeNodeName(n);
const LOWER = /(Bip01$|Pelvis|Thigh|Calf|Foot|Toe|Bip01 Spine$)/;
const packs = {};
async function loadPack(sex) {
  if (packs[sex]) return packs[sex];
  return (packs[sex] = (async () => {
    const [meta, bin] = await Promise.all([fetch(`${BASE}anim/anim_${sex}.json`).then(r => r.json()), fetch(`${BASE}anim/anim_${sex}.bin`).then(r => r.arrayBuffer())]);
    const byName = Object.fromEntries(meta.clips.map(c => [c.name, c])), built = {}, roots = {};
    const tracksOf = (c, filter) => { const q = new Int16Array(bin, c.qoffset, c.frames * meta.bones.length * 4), times = new Float32Array(c.frames); for (let f = 0; f < c.frames; f++) times[f] = f / meta.fps;
      const out = []; meta.bones.forEach((b, bi) => { if (b === 'Bip01' || b.includes('Footsteps') || (filter && !filter(b))) return; const v = new Float32Array(c.frames * 4); for (let f = 0; f < c.frames; f++) for (let k = 0; k < 4; k++) v[f * 4 + k] = q[(f * meta.bones.length + bi) * 4 + k] / 32767; out.push(new THREE.QuaternionKeyframeTrack(sane(b) + '.quaternion', times, v)); }); return out; };
    const root = name => roots[name] || (roots[name] = new Float32Array(bin, byName[name].poffset, byName[name].frames * 3));
    const clip = name => {
      if (built[name]) return built[name];
      if (name.includes('+')) { const [lo, up] = name.split('+'), a = byName[lo], b = byName[up], d = Math.min(a.duration, b.duration); const tr = [...tracksOf(a, x => LOWER.test(x)), ...tracksOf(b, x => !LOWER.test(x))]; const c = new THREE.AnimationClip(name, d, tr); c.userData = { root: lo }; return (built[name] = c); }
      const c = new THREE.AnimationClip(name, byName[name].duration, tracksOf(byName[name])); c.userData = { root: name }; return (built[name] = c);
    };
    const ref = root('idle1'); return { meta, clip, root, refY: ref[1], fps: meta.fps };
  })());
}
const SETS = {
  stand: { idle: ['idle1', 'idle2', 'idle3'], listen: ['listen1', 'listen2'], talk: ['talk1', 'talk2', 'talk3', 'talk4'], think: ['think'], nod: ['nod'], deny: ['deny'], shrug: ['shrug'], present: ['present'] },
  sit: { idle: ['sit_idle1', 'sit_idle2'], listen: ['sit_idle2', 'sit_idle1'], talk: ['sit_idle1+talk1', 'sit_idle1+talk3', 'sit_idle1+talk2'], think: ['sit_think'], nod: ['sit_idle1+nod'], deny: ['sit_idle1+deny'], shrug: ['sit_shrug'], present: ['sit_idle1+talk4'] }
};
const VIS = ['v_aa', 'v_E', 'v_O', 'v_I', 'v_U', 'v_SS', 'v_nn', 'v_RR', 'v_DD', 'v_kk', 'v_FF', 'v_TH', 'v_CH', 'v_PP'];
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), ID = new THREE.Quaternion();

export class Character {
  constructor(key, info, gltf, pack, spot) {
    this.key = key; this.info = info; this.pack = pack; this.pose = spot.seat ? 'sit' : 'stand';
    this.group = new THREE.Group(); this.group.add(gltf.scene); this.group.position.set(spot.x, spot.y ?? heightAt(spot.x, spot.z), spot.z); this.group.rotation.y = spot.ry;
    this.morphs = []; this.bones = {};
    gltf.scene.traverse(o => {
      if (o.isBone || o.type === 'Object3D') this.bones[o.name] = o;
      if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      const m = o.material, n = (m.name || '').toLowerCase(); m.envMapIntensity = 0.75;
      if (n.includes('stetoskop')) o.visible = false;
      else if (n.includes('glasses')) { m.transparent = true; m.opacity = 0.22; m.roughness = 0.05; m.color.set(0x99aabb); o.castShadow = false; }
      else if (n === 'opacity') { m.transparent = false; m.alphaTest = 0.38; m.alphaToCoverage = true; m.side = THREE.DoubleSide; m.depthWrite = true; }
      if (o.morphTargetDictionary) this.morphs.push(o);
    });
    this.root = this.bones.Bip01; this.head = this.bones.Bip01_Head; this.neck = this.bones.Bip01_Neck; this.restRoot = this.root.position.clone(); this.rootScale = this.restRoot.y / pack.refY;
    this.group.updateMatrixWorld(true);
    // which way the head bone "looks" in its own space (avatars face +z)
    this.head.getWorldQuaternion(_q); this.headFwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.group.getWorldQuaternion(_q2)).applyQuaternion(_q.invert());
    this.height = this.head.getWorldPosition(_v).y - this.group.position.y + 0.12;
    this.mixer = new THREE.AnimationMixer(gltf.scene); this.current = null; this.state = ''; this.gazeTarget = null; this.gaze = new THREE.Vector3(0, 0, 1).applyQuaternion(this.group.quaternion); this.gazeW = 0;
    this.mouth = 0; this.speaking = false; this.blinkT = 1 + Math.random() * 3; this.blink = 0; this.visT = 0; this.visA = 0; this.visB = 1; this.mood = { smile: 0.06, brow: 0, frown: 0 }; this.moodNow = { smile: 0, brow: 0, frown: 0 }; this.seed = Math.random() * 100; this.nextIdle = 6 + Math.random() * 8;
    this.mixer.addEventListener('finished', () => this.setState(this.speaking ? 'talk' : this.base || 'idle', true));
    this.setState('idle'); this.mixer.update(Math.random() * 3);
  }
  play(name, { fade = 0.5, once = false } = {}) {
    const clip = this.pack.clip(name), a = this.mixer.clipAction(clip);
    a.reset(); a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = once; if (!once) a.time = Math.random() * clip.duration * 0.6;
    a.fadeIn(fade).play(); if (this.current && this.current !== a) this.current.fadeOut(fade); this.current = a; this.rootClip = clip.userData.root;
  }
  setState(s, force) {
    if (s === this.state && !force) return; const set = SETS[this.pose]; const list = set[s] || set.idle; const once = ['nod', 'deny', 'shrug', 'think'].includes(s);
    if (!once) this.base = s; this.state = s; this.variant = ((this.variant ?? Math.floor(Math.random() * 4)) + 1) % list.length; this.play(list[this.variant], { once, fade: once ? 0.35 : 0.55 });
  }
  react(kind) { this.setState(kind, true); }
  lookAt(v) { this.gazeTarget = v; }
  setMood(m) { this.mood = m === 'pleased' ? { smile: 0.5, brow: 0.15, frown: 0 } : m === 'concerned' ? { smile: 0, brow: 0.45, frown: 0.35 } : { smile: 0.08, brow: 0, frown: 0 }; }
  headPos(out = new THREE.Vector3()) { return this.head.getWorldPosition(out); }
  update(dt, t) {
    this.mixer.update(dt);
    // root motion (vertical for sitting, small sways), blended manually so clips can be shared between bodies
    const rp = this.pack.root(this.rootClip), a = this.current, f = Math.min(rp.length / 3 - 1, Math.floor((a ? a.time : 0) * this.pack.fps)) * 3;
    _v.set(this.restRoot.x + (rp[f] - rp[0]) * this.rootScale, this.restRoot.y + (rp[f + 1] - this.pack.refY) * this.rootScale, this.restRoot.z + (rp[f + 2] - rp[2]) * this.rootScale);
    this.root.position.lerp(_v, 1 - Math.exp(-dt * 6));
    // gaze: turn the head (and a little of the neck) toward the current target, within human limits
    const fwd = _v2.set(0, 0, 1).applyQuaternion(this.group.quaternion); let want = fwd, w = 0;
    if (this.gazeTarget) { this.head.getWorldPosition(_v); want = _v3.copy(this.gazeTarget).sub(_v).normalize(); const yaw = Math.atan2(want.x, want.z) - Math.atan2(fwd.x, fwd.z); const y = Math.atan2(Math.sin(yaw), Math.cos(yaw)); if (Math.abs(y) > 1.25) { const c = Math.sign(y) * 1.25 + Math.atan2(fwd.x, fwd.z), l = Math.hypot(want.x, want.z); want.set(Math.sin(c) * l, want.y, Math.cos(c) * l); } want.y = THREE.MathUtils.clamp(want.y, -0.35, 0.4); want.normalize(); w = 0.8; }
    this.gaze.lerp(want, 1 - Math.exp(-dt * 3.2)).normalize(); this.gazeW += (w - this.gazeW) * (1 - Math.exp(-dt * 3));
    if (this.gazeW > 0.01) for (const [bone, share] of [[this.neck, 0.3], [this.head, 0.7]]) { if (!bone) continue; bone.updateWorldMatrix(true, false); bone.getWorldQuaternion(_q); const cur = _v.copy(this.headFwd).applyQuaternion(this.head.getWorldQuaternion(_q2)); const d = _q2.setFromUnitVectors(cur, this.gaze); ID.identity().slerp(d, this.gazeW * share * (bone === this.head ? 1.25 : 1)); _q.premultiply(ID); bone.parent.getWorldQuaternion(_q2); bone.quaternion.copy(_q2.invert().multiply(_q)); ID.identity(); }
    // face
    this.blinkT -= dt; if (this.blinkT < 0) { this.blink = 1; this.blinkT = 2.2 + Math.random() * 4; } this.blink = Math.max(0, this.blink - dt * 7);
    for (const k of ['smile', 'brow', 'frown']) this.moodNow[k] += (this.mood[k] - this.moodNow[k]) * (1 - Math.exp(-dt * 2.5));
    const m = this.speaking ? this.mouth : 0; this.mouthS = (this.mouthS || 0) + (m - (this.mouthS || 0)) * (1 - Math.exp(-dt * 22));
    this.visT -= dt; if (this.visT < 0) { this.visT = 0.085 + Math.random() * 0.07; this.visA = this.visB; this.visB = Math.floor(Math.random() * (this.mouthS > 0.25 ? 5 : VIS.length)); }
    const talkBrow = this.speaking ? Math.max(0, Math.sin(t * 2.1 + this.seed)) * 0.25 * this.mouthS : 0;
    for (const o of this.morphs) { const D = o.morphTargetDictionary, I = o.morphTargetInfluences; const set = (n, v) => { if (D[n] !== undefined) I[D[n]] = v; };
      for (const v of VIS) set(v, 0); const open = Math.min(1, this.mouthS * 1.3); set(VIS[this.visA], open * 0.32); set(VIS[this.visB], open * 0.48); set('jawOpen', open * 0.14);
      const bl = Math.sin(Math.min(1, this.blink) * Math.PI); set('blinkL', bl); set('blinkR', bl);
      set('smileL', this.moodNow.smile); set('smileR', this.moodNow.smile); set('browInnerUp', this.moodNow.brow + talkBrow); set('browUpL', talkBrow * 0.6); set('browUpR', talkBrow * 0.6); set('frownL', this.moodNow.frown); set('frownR', this.moodNow.frown); set('browDownL', this.moodNow.frown * 0.6); set('browDownR', this.moodNow.frown * 0.6); }
    // quiet variety while idle
    if (this.state === 'idle') { this.nextIdle -= dt; if (this.nextIdle < 0) { this.nextIdle = 9 + Math.random() * 10; this.setState('idle', true); } }
  }
  dispose(scene) { scene.remove(this.group); this.mixer.stopAllAction(); this.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const k of ['map', 'normalMap', 'roughnessMap']) o.material[k]?.dispose(); o.material.dispose(); } }); }
}

export function createCast(engine, castInfo) {
  const { scene } = engine; let live = [], token = 0;
  engine.onUpdate((dt, t) => { for (const c of live) c.update(dt, t); });
  return {
    get people() { return live; },
    byId: id => live.find(c => c.id === id),
    clear() { token++; for (const c of live) c.dispose(scene); live = []; },
    // spots: [{ id, key, x, z, ry, seat }]
    async assemble(spots) {
      this.clear(); const mine = token;
      const made = await Promise.all(spots.map(async sp => { const info = castInfo[sp.key]; const [g, pack] = await Promise.all([loadGLB(`avatars/${sp.key}.glb`), loadPack(info.sex)]); const c = new Character(sp.key, info, g, pack, sp); c.id = sp.id; return c; }));
      if (mine !== token) { made.forEach(c => c.dispose(scene)); return []; }
      live = made; for (const c of live) scene.add(c.group); return live;
    }
  };
}
