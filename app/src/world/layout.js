// Garden layout: one source of truth for where everything is. x = east, z = south, y = up, metres.
// Positions are inferred from the aerial frames of the supplied reference film (01:47–01:54); they are a reconstruction, not surveyed geometry.
import * as THREE from 'three';

export const WATER_Y = -0.35;
export const ISLAND = { x: 27, z: -4, r: 6.6, pondR: 13.2 };
export const FALL = { x: -30, z: -33.2, w: 13, h: 7.2, poolR: 5.2, poolZ: -27.5 };
const norm = (x, z) => { const l = Math.hypot(x, z); return [x / l, z / l]; };

// Each chapter of the strategy has one destination. `stage` is where people stand; `camDir` points from the stage to the visitor.
export const STATIONS = [
  { id: 'people',    n: 1, landmark: 'Purpose Star',         stage: [0, 39],      lm: [0, 39],      camDir: norm(0, 1),      cast: 'none',  vista: true },
  { id: 'choose',    n: 2, landmark: 'Cherry Blossom Tree',  stage: [-30.5, 9.5], lm: [-36, 6],     camDir: norm(1, 0.55),   cast: 'stand' },
  { id: 'discover',  n: 3, landmark: 'Digital Data Tree',    stage: [0, -3.2],    lm: [0, -10.5],   camDir: norm(0.15, 1),   cast: 'stand' },
  { id: 'deploy',    n: 4, landmark: 'Innovation Island',    stage: [26.2, -2.6], lm: [27, -4],     camDir: norm(-0.75, 0.66), cast: 'stand' },
  { id: 'grow',      n: 5, landmark: 'Treehouse',            stage: [35.2, 25.2], lm: [42.5, 23.5], camDir: norm(-1, 0.3),   cast: 'stand' },
  { id: 'lead',      n: 6, landmark: 'Compass',              stage: [-16, 14],    lm: [-16, 14],    camDir: norm(0.25, 1),   cast: 'stand', ring: 3.1 },
  { id: 'recognize', n: 7, landmark: 'Conversation Garden',  stage: [10, 22.6],   lm: [10, 18.2],   camDir: norm(0.1, 1),    cast: 'sit' },
  { id: 'stronger',  n: 8, landmark: 'Vision Dome',          stage: [26.5, -25.5], lm: [32.5, -39.5],   camDir: norm(-0.45, 1),  cast: 'stand' },
  { id: 'plan',      n: 9, landmark: 'Waterfall',            stage: [-26.5, -20.5], lm: [FALL.x, FALL.z], camDir: norm(0.45, 1), cast: 'none' }
];
export const stationById = Object.fromEntries(STATIONS.map(s => [s.id, s]));

// Gravel walks (centre lines) and plazas.
export const PATHS = [
  [[0, 36], [0, 28], [-7, 20], [-16, 17.5], [-24, 13], [-30, 10.5]],
  [[-30, 10.5], [-34, 0], [-33, -10], [-28, -19.5]],
  [[-28, -19.5], [-19, -15.5], [-9, -9], [0, -4]],
  [[0, -4], [8, -7.5], [13.5, -13], [17.5, -18.5], [22, -23], [26.5, -25.5]],
  [[0, -4], [6, 1.5], [10, 6], [15.5, 4.8], [19.3, 2.6]],
  [[10, 6], [10.5, 14], [10, 22.6]],
  [[10, 22.6], [20, 26.5], [29, 26.5], [35.2, 25.2]],
  [[10, 22.6], [5, 30], [0, 36]],
  [[0, 28], [5, 25], [10, 22.6]],
  [[-16, 17.5], [-10, 8], [-4, 1], [0, -4]]
];
export const PLAZAS = [
  { x: 0, z: 39, r: 6.2 }, { x: -30.5, z: 9.5, r: 5 }, { x: 0, z: -3.2, r: 4.6 }, { x: -16, z: 14, r: 6 }, { x: 10, z: 22.6, r: 5.2 },
  { x: 35.2, z: 25.2, r: 5.4 }, { x: 26.5, z: -25.5, r: 6 }, { x: -26.5, z: -20.5, r: 4.8 }, { x: ISLAND.x, z: ISLAND.z, r: ISLAND.r - 0.5 }
];
export const STREAM = [[-29, -25], [-22, -24.5], [-13, -22.5], [-2, -20.5], [8, -18.5], [15.5, -15.6], [20, -12], [22.5, -9.5]];
export const BRIDGE = { a: [18.6, 3.1], b: [22.9, 0.2] };            // lawn → island
export const FOOTBRIDGE = { x: 15.5, z: -15.7, rot: Math.atan2(4.5, -5.5) }; // path over the stream

// ---- smooth value noise (deterministic)
function hash(ix, iz) { let h = ix * 374761393 + iz * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }
export function noise2(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
  return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
}
export const fbm = (x, z, o = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * noise2(x * f, z * f); f *= 2.03; a *= 0.5; } return s; };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function distToPolyline(px, pz, pts) {
  let best = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(px - ax - dx * t, pz - az - dz * t));
  }
  return best;
}
const smoothPts = (pts, n = 10) => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'catmullrom', 0.5).getPoints(pts.length * n).map(v => [v.x, v.z]);
export const PATH_PTS = PATHS.map(p => smoothPts(p));
export const STREAM_PTS = smoothPts(STREAM, 12);
export const streamDist = (x, z) => distToPolyline(x, z, STREAM_PTS);
export function pathDist(x, z) { let d = 1e9; for (const p of PATH_PTS) d = Math.min(d, distToPolyline(x, z, p)); for (const c of PLAZAS) d = Math.min(d, Math.hypot(x - c.x, z - c.z) - c.r + 1.3); return d; }

// Terrain height. Everything that needs to stand on the ground calls this.
export function heightAt(x, z) {
  const r = Math.hypot(x, z);
  let h = 0.5 + (fbm(x * 0.022 + 7.3, z * 0.022 - 2.1, 3) - 0.47) * 2.4 * sstep(0, 26, r) * 0.55 + (fbm(x * 0.07, z * 0.07, 2) - 0.5) * 0.3;
  // flatten walks and plazas a little so gravel reads as laid ground
  const pd = pathDist(x, z); h = 0.46 + (h - 0.46) * (0.3 + 0.7 * sstep(0.8, 5, pd));
  // arrival terrace on a low rise to the south
  const dt = Math.hypot(x, z - 39); h += 2.3 * (1 - sstep(6.5, 17, dt));
  // surrounding hills
  const hill = sstep(60, 165, r); h += hill * (20 + 34 * fbm(x * 0.008 + 3, z * 0.008 + 9, 3)) + sstep(52, 74, r) * 1.6;
  // cliff behind the waterfall
  const cx = 1 - sstep(FALL.w * 0.5 + 1, FALL.w * 0.5 + 9, Math.abs(x - FALL.x));
  h = Math.max(h, (FALL.h + 0.6 + 1.2 * fbm(x * 0.2, z * 0.2, 2)) * cx * sstep(FALL.z + 1.6, FALL.z - 0.6, z));
  // pond around Innovation Island
  const di = Math.hypot(x - ISLAND.x, z - ISLAND.z);
  if (di < ISLAND.pondR + 3) {
    const bed = -1.45, island = 0.56;
    const pond = di < ISLAND.r ? island : di < ISLAND.r + 1.5 ? island + (bed - island) * sstep(ISLAND.r, ISLAND.r + 1.5, di) : di < ISLAND.pondR - 1.4 ? bed : bed + (h - bed) * sstep(ISLAND.pondR - 1.4, ISLAND.pondR + 1.2, di);
    h = di < ISLAND.pondR + 1.2 ? pond : h;
  }
  // waterfall pool and the stream that feeds the pond
  const dp = Math.hypot(x - FALL.x, z - FALL.poolZ);
  if (dp < FALL.poolR + 2.5 && z > FALL.z - 0.4) h = Math.min(h, -1.2 + (h + 1.2) * sstep(FALL.poolR - 0.8, FALL.poolR + 2.2, dp));
  const ds = streamDist(x, z);
  if (ds < 3.4) h = Math.min(h, -0.95 + (h + 0.95) * sstep(0.9, 3.2, ds));
  return h;
}
export const isWater = (x, z) => heightAt(x, z) < WATER_Y + 0.05;
export const groundY = (x, z) => Math.max(heightAt(x, z), WATER_Y);

// Top-down mask painted once: R = gravel (walks, plazas). Used by the terrain shader, grass placement and the minimap.
export const MASK_WORLD = 180;
export function buildMask(size = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const w2c = v => (v / MASK_WORLD + 0.5) * size, s = size / MASK_WORLD;
  g.fillStyle = '#000'; g.fillRect(0, 0, size, size); g.strokeStyle = g.fillStyle = '#f00'; g.lineCap = g.lineJoin = 'round';
  g.filter = `blur(${0.35 * s}px)`;
  for (const p of PATH_PTS) { g.lineWidth = 2.5 * s; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(w2c(q[0]), w2c(q[1])) : g.moveTo(w2c(q[0]), w2c(q[1]))); g.stroke(); }
  for (const pl of PLAZAS) { g.beginPath(); g.arc(w2c(pl.x), w2c(pl.z), pl.r * s, 0, 7); g.fill(); }
  g.filter = 'none';
  const data = g.getImageData(0, 0, size, size).data;
  const sample = (x, z) => { const px = Math.round(w2c(x)), pz = Math.round(w2c(z)); if (px < 0 || pz < 0 || px >= size || pz >= size) return 0; return data[(pz * size + px) * 4] / 255; };
  return { canvas: c, sample };
}

// True when a point would stand between the visitor and a stage (used to keep sight lines clear of trees, lanterns and shrubs).
export function inSightLine(x, z, pad = 0) {
  for (const s of STATIONS) { const dx = x - s.stage[0], dz = z - s.stage[1], along = dx * s.camDir[0] + dz * s.camDir[1], lat = Math.abs(dx * s.camDir[1] - dz * s.camDir[0]); if (along > -1.5 && along < 17 && lat < 5.5 + pad) return true; }
  return false;
}
