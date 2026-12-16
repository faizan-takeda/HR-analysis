// The guide: a butterfly that leads the visitor between places. Wing art is drawn procedurally (no third-party image).
import * as THREE from 'three';
import { canvasTex } from './assets.js';
import { groundY } from './layout.js';

function wingTexture() {
  return canvasTex(512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    const shape = () => { g.beginPath(); g.moveTo(20, 250); g.bezierCurveTo(60, 120, 250, 10, 470, 30); g.bezierCurveTo(505, 60, 470, 190, 330, 262); g.bezierCurveTo(430, 300, 430, 440, 300, 492); g.bezierCurveTo(180, 510, 60, 420, 20, 250); g.closePath(); };
    shape(); g.save(); g.clip();
    const gr = g.createRadialGradient(40, 250, 10, 180, 250, 420); gr.addColorStop(0, '#ffb23c'); gr.addColorStop(0.5, '#f28a1b'); gr.addColorStop(1, '#d9560d'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#1b1310'; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const a = -0.95 + i * 0.16; g.lineWidth = 7 - i * 0.2; g.beginPath(); g.moveTo(24, 250); g.quadraticCurveTo(200, 250 + Math.sin(a) * 120, 24 + Math.cos(a) * 520, 250 + Math.sin(a) * 520); g.stroke(); }
    for (let i = 0; i < 7; i++) { const a = 0.45 + i * 0.17; g.lineWidth = 6; g.beginPath(); g.moveTo(24, 250); g.quadraticCurveTo(170, 300 + i * 12, 24 + Math.cos(a) * 520, 250 + Math.sin(a) * 520); g.stroke(); }
    g.lineWidth = 9; g.beginPath(); g.moveTo(120, 190); g.quadraticCurveTo(260, 150, 400, 120); g.stroke(); g.beginPath(); g.moveTo(110, 320); g.quadraticCurveTo(230, 380, 350, 420); g.stroke();
    g.restore(); shape(); g.lineWidth = 46; g.strokeStyle = '#17110f'; g.save(); g.clip(); g.stroke();
    g.fillStyle = '#fff8ea'; const dots = [[250, 42], [300, 34], [350, 32], [400, 36], [445, 50], [470, 90], [462, 130], [430, 170], [390, 212], [352, 240], [400, 300], [412, 350], [396, 400], [356, 444], [306, 472], [250, 484], [196, 476], [150, 452], [108, 410], [320, 70], [380, 74], [430, 92]];
    for (const [x, y] of dots) { g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill(); } g.restore();
  });
}
function makeButterfly(tx, span = 0.17) {
  const G = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, alphaTest: 0.5, roughness: 0.55, emissive: 0x331400, emissiveIntensity: 0.25 });
  const wg = new THREE.PlaneGeometry(1, 1, 4, 4); wg.translate(0.5, 0, 0); wg.rotateX(-Math.PI / 2);
  const L = new THREE.Mesh(wg, mat), R = new THREE.Mesh(wg, mat); R.scale.x = -1; L.castShadow = R.castShadow = true;
  const wings = new THREE.Group(); wings.add(L, R); wings.scale.setScalar(span / 2); G.add(wings);
  const bm = new THREE.MeshStandardMaterial({ color: 0x15100e, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055 * span / 0.17, 0.05 * span / 0.17, 4, 8), bm); body.rotation.x = Math.PI / 2; G.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.008 * span / 0.17, 8, 6), bm); head.position.z = 0.036 * span / 0.17; G.add(head);
  for (const s of [-1, 1]) { const an = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.04, 4), bm); an.position.set(s * 0.008, 0.012, 0.05 * span / 0.17); an.rotation.set(0.9, 0, -s * 0.35); G.add(an); }
  return { G, L, R, flap(t, speed, amp) { const a = 0.25 + amp * (0.5 + 0.5 * Math.sin(t * speed)); L.rotation.z = a; R.rotation.z = -a; } };
}
export function createButterflies(engine) {
  const tx = wingTexture(), guide = makeButterfly(tx, 0.2); engine.scene.add(guide.G);
  const g = { pos: new THREE.Vector3(0, 6, 44), vel: new THREE.Vector3(), target: new THREE.Vector3(0, 4, 40), mode: 'hover', curve: null, u: 0 };
  const others = [[-33, 9, 2.2], [3, -2, 1.4], [25, -4, 2.6], [11, 21, 1.2], [-15, 15, 1.5], [-26, -19, 1.3]].map(([x, z, h], i) => { const b = makeButterfly(tx, 0.11 + (i % 3) * 0.02); engine.scene.add(b.G); return { b, x, z, h, ph: i * 2.1 }; });
  const tmp = new THREE.Vector3(), look = new THREE.Vector3();
  engine.onUpdate((dt, t) => {
    let want = tmp;
    if (g.mode === 'lead' && g.curve) want = g.curve.getPointAt(Math.min(1, g.u + 0.035), tmp); else want.copy(g.target);
    want.x += Math.sin(t * 1.7) * 0.22 + Math.sin(t * 3.9) * 0.08; want.y += Math.sin(t * 2.3) * 0.14 + Math.sin(t * 5.1) * 0.05; want.z += Math.cos(t * 1.3) * 0.22;
    want.y = Math.max(want.y, groundY(want.x, want.z) + 0.5);
    g.vel.add(look.copy(want).sub(g.pos).multiplyScalar(dt * 9)).multiplyScalar(Math.exp(-dt * 3.2)); g.pos.addScaledVector(g.vel, dt * 3.4);
    guide.G.position.copy(g.pos); const sp = g.vel.length();
    if (sp > 0.05) { look.copy(g.pos).add(g.vel); guide.G.lookAt(look); guide.G.rotateX(-0.25); }
    guide.flap(t, 17 + sp * 4, 1.05);
    for (const o of others) { const a = t * 0.35 + o.ph, x = o.x + Math.cos(a) * 2.4 + Math.sin(a * 2.7) * 0.7, z = o.z + Math.sin(a * 1.3) * 2.4, y = groundY(x, z) + o.h + Math.sin(t * 2.2 + o.ph) * 0.35; look.set(x, y, z); o.b.G.lookAt(look); o.b.G.position.set(x, y, z); o.b.flap(t + o.ph, 19, 1.1); }
  });
  return { guide: g, lead(curve) { g.curve = curve; g.u = 0; g.mode = 'lead'; }, progress(u) { g.u = u; }, hoverAt(v) { g.mode = 'hover'; g.target.copy(v); } };
}
