import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
export const BASE = import.meta.env.BASE_URL + 'assets/';
const gltf = new GLTFLoader(); gltf.setMeshoptDecoder(MeshoptDecoder);
const draco = new DRACOLoader(); draco.setDecoderPath(BASE + 'draco/'); gltf.setDRACOLoader(draco);
const texLoader = new THREE.TextureLoader(); const cache = new Map();
export const loadGLB = url => gltf.loadAsync(BASE + url);
export function tex(url, { srgb = true, repeat = true, aniso = 8 } = {}) {
  const key = url + srgb; if (cache.has(key)) return cache.get(key);
  const t = texLoader.load(BASE + url); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; cache.set(key, t); return t;
}
export function rng(seed) { let s = seed >>> 0; return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function canvasTex(w, h, draw, { srgb = true } = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
