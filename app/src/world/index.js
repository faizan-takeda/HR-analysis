// Assembles the garden. The rest of the app talks to the world only through the object returned here.
import * as THREE from 'three';
import { createEngine, webglAvailable } from './engine.js';
import { createSky } from './sky.js';
import { createGround } from './ground.js';
import { createPlants } from './plants.js';
import { createLandmarks } from './landmarks.js';
import { createCast } from './characters.js';
import { createButterflies } from './butterfly.js';
import { createDirector } from './director.js';
import { createAudio } from './audio.js';
import { STATIONS, stationById, heightAt } from './layout.js';
import { BASE } from './assets.js';
import castInfo from '../cast.json';

export { webglAvailable, STATIONS, stationById };
export async function createWorld(canvas, { quality, qa, onProgress = () => {} } = {}) {
  const engine = createEngine(canvas, { quality, qa }); const audio = createAudio();
  onProgress(0.1, 'Sky and light'); const sky = await createSky(engine, BASE);
  onProgress(0.3, 'Terrain and water'); const ground = createGround(engine); await new Promise(r => setTimeout(r));
  onProgress(0.5, 'Trees, lawn and flowers'); const plants = await createPlants(engine, ground.mask);
  onProgress(0.8, 'Landmarks'); const landmarks = createLandmarks(engine, plants);
  const butterflies = createButterflies(engine), director = createDirector(engine, sky, butterflies, audio), cast = createCast(engine, castInfo);
  let speakerId = null; const visitor = new THREE.Vector3();
  engine.onUpdate((dt, t) => {
    visitor.copy(engine.camera.position); const lvl = audio.level(t, !!speakerId); const sp = cast.byId(speakerId), sh = sp?.headPos();
    for (const c of cast.people) { c.speaking = c.id === speakerId; c.mouth = c.speaking ? lvl : 0; c.lookAt(c.speaking ? visitor : sh || visitor); }
  });
  // Where people stand (or sit) at a place.
  function spots(stationId, decisionId, people) {
    const s = stationById[stationId]; if (s.cast === 'none') return [];
    if (s.cast === 'sit') return people.map((p, i) => ({ id: p.id, key: `${decisionId}.${p.id}`, seat: true, ...landmarks.seats[stationId][i % 3] }));
    const n = people.length, R = s.ring ?? (stationId === 'grow' ? 1.75 : 1.9), spread = n > 3 ? 0.56 : 0.66;
    return people.map((p, i) => { const a = (i - (n - 1) / 2) * spread, bx = -s.camDir[0], bz = -s.camDir[1], dx = bx * Math.cos(a) - bz * Math.sin(a), dz = bx * Math.sin(a) + bz * Math.cos(a), x = s.stage[0] + dx * R, z = s.stage[1] + dz * R, fx = s.stage[0] + s.camDir[0] * 3.2 - x, fz = s.stage[1] + s.camDir[1] * 3.2 - z; return { id: p.id, key: `${decisionId}.${p.id}`, x, z, ry: Math.atan2(fx, fz) }; });
  }
  onProgress(1, 'Ready');
  return {
    engine, audio, director, cast, butterflies, sky, plants, castInfo,
    async stage(stationId, decisionId, people) { return cast.assemble(spots(stationId, decisionId, people || [])); },
    setSpeaker(id) { speakerId = id; for (const c of cast.people) c.setState(id ? (c.id === id ? 'talk' : 'listen') : 'idle'); },
    speakerShot(stationId, id, dur) { const c = cast.byId(id); if (!c) return director.shot(director.poses.group(stationById[stationId]), dur); const h = c.headPos(); return director.shot(director.poses.speaker(stationById[stationId], h, c.height, cast.people.indexOf(c) % 2 ? -1 : 1), dur ?? 1.5); },
    headOf(id, out) { return cast.byId(id)?.headPos(out); },
    stationAnchor(s, out = new THREE.Vector3()) { return out.set(s.lm[0], heightAt(s.lm[0], s.lm[1]) + (s.vista ? 3 : 6.5), s.lm[1]); }
  };
}
