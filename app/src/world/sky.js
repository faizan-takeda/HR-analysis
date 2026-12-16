// Real captured sky for light (Poly Haven "Harties Cliff View", CC0) + a sky dome with drifting procedural cloud and the Purpose Star.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

export const SUN_DIR = new THREE.Vector3(-0.46, 0.74, 0.5).normalize();   // high sun from the south-west
const SUN_TEX_AZ = 36 * Math.PI / 180;                                     // where the sun sits in the photograph
const ROT = Math.atan2(SUN_DIR.z, SUN_DIR.x) - SUN_TEX_AZ;
export const HAZE = new THREE.Color(0.78, 0.86, 0.94);

export async function createSky(engine, base) {
  const { scene, renderer } = engine;
  const [hdr, skyTex] = await Promise.all([new RGBELoader().loadAsync(base + 'env/sky_env.hdr'), new THREE.TextureLoader().loadAsync(base + 'env/sky.jpg')]);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(hdr).texture; hdr.dispose(); pm.dispose();
  scene.environmentRotation.y = -ROT; scene.environmentIntensity = 0.85;
  scene.fog = new THREE.FogExp2(HAZE.clone().multiplyScalar(0.9), 0.0026);
  skyTex.colorSpace = THREE.SRGBColorSpace; skyTex.wrapS = THREE.RepeatWrapping; skyTex.minFilter = THREE.LinearFilter; skyTex.generateMipmaps = false;

  const dome = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { tSky: { value: skyTex }, uTime: { value: 0 }, uRot: { value: ROT }, uSun: { value: SUN_DIR }, uHaze: { value: HAZE } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }`,
    fragmentShader: `
      uniform sampler2D tSky; uniform float uTime, uRot; uniform vec3 uSun, uHaze; varying vec3 vDir;
      float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<6;i++){ s+=a*vn(p); p=p*2.03+vec2(17.3,9.1); a*=.5; } return s; }
      vec3 skyAt(vec3 d, float elev){ float u = (atan(d.z,d.x)-uRot)/6.2831853+0.5; float v = (1.5707963-elev)/(0.56*3.14159265); return texture2D(tSky, vec2(u, clamp(v,0.002,0.995))).rgb; }
      void main(){
        vec3 d = normalize(vDir); float elev = asin(clamp(d.y,-1.,1.));
        float lim = 0.42;                                   // below ~24° the photograph shows another landscape: replace with haze
        vec3 col = skyAt(d, max(elev, lim));
        col = mix(uHaze, col, smoothstep(-0.02, lim, elev)*0.9+0.1);
        // cumulus layer
        vec2 p = d.xz/(max(d.y,0.0)+0.16)*1.25 + vec2(uTime*0.006, uTime*0.0035);
        float base = fbm(p*1.15), det = fbm(p*4.3+3.1);
        float dens = smoothstep(0.50, 0.74, base + det*0.2);
        float sunup = fbm(p*1.15 + uSun.xz*0.11);
        float lit = clamp(0.62 + (base - sunup)*3.2, 0.0, 1.0);
        vec3 ccol = mix(vec3(0.60,0.66,0.76), vec3(1.0,0.99,0.97), lit);
        float fade = smoothstep(0.03, 0.26, d.y);
        col = mix(col, ccol, dens*fade*0.94);
        float sd = max(dot(d,uSun),0.); col += vec3(1.,.95,.85)*(pow(sd,900.)*6. + pow(sd,24.)*0.16);
        gl_FragColor = vec4(col*1.06, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);

  const sun = new THREE.DirectionalLight(0xfff1dc, 3.3); sun.castShadow = true;
  const S = engine.Q.shadow; sun.shadow.mapSize.set(S, S); sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.035;
  const sc = sun.shadow.camera; sc.near = 20; sc.far = 320; sc.left = sc.bottom = -46; sc.right = sc.top = 46; sc.updateProjectionMatrix();
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x6f8f5a, 0.35));
  const focus = new THREE.Vector3();
  // keep the shadow frustum centred on what the camera is looking at
  function follow(target) { focus.lerp(target, 0.08); const t = focus.clone(); t.x = Math.round(t.x); t.z = Math.round(t.z); t.y = 0; sun.target.position.copy(t); sun.position.copy(t).addScaledVector(SUN_DIR, 160); }

  // Purpose Star: a bright, quiet eight-pointed star high in the northern sky (as in the original garden).
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256);
  const rg = g.createRadialGradient(0, 0, 0, 0, 0, 250); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.08, 'rgba(255,252,240,.95)'); rg.addColorStop(0.22, 'rgba(255,246,220,.28)'); rg.addColorStop(1, 'rgba(255,240,210,0)');
  g.fillStyle = rg; g.fillRect(-256, -256, 512, 512); g.fillStyle = 'rgba(255,255,255,.96)';
  for (let i = 0; i < 16; i++) { const L = i % 2 ? 96 : 236, wdt = i % 2 ? 7 : 11; g.save(); g.rotate(i * Math.PI / 8); g.beginPath(); g.moveTo(0, -L); g.lineTo(wdt, 0); g.lineTo(-wdt, 0); g.closePath(); g.fill(); g.restore(); }
  const st = new THREE.CanvasTexture(c); st.colorSpace = THREE.SRGBColorSpace;
  const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  const starDir = new THREE.Vector3(0.05, 0.37, -1).normalize(); star.position.copy(starDir).multiplyScalar(900); star.scale.setScalar(150); star.renderOrder = -5; scene.add(star);

  engine.onUpdate((dt, t) => { dome.material.uniforms.uTime.value = t; dome.position.copy(engine.camera.position); const s = 150 * (1 + 0.035 * Math.sin(t * 0.9)); star.scale.setScalar(s); star.material.rotation = t * 0.02; });
  return { sun, follow, star, starDir };
}
