// Fire + smoke + water + gas + blast FX. Everything is a pure function of time (deterministic across render workers).
import * as THREE from 'three';
import { scene, camera } from '/web/world.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(5150);
// ---------------------------------------------------------------- billboard puffs (smoke, steam, dust, embers)
function cloudTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 14; i++) { const x = 34 + sr() * 60, y = 34 + sr() * 60, r = 18 + sr() * 26; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const CLOUD = cloudTex();
export class Puffs {
  constructor(max, { additive = false } = {}) {
    this.max = max; this.additive = additive; const g = new THREE.PlaneGeometry(1, 1);
    this.off = new Float32Array(max * 3); this.sc = new Float32Array(max); this.al = new Float32Array(max); this.col = new Float32Array(max * 3);
    g.setAttribute('iOff', new THREE.InstancedBufferAttribute(this.off, 3)); g.setAttribute('iSc', new THREE.InstancedBufferAttribute(this.sc, 1)); g.setAttribute('iAl', new THREE.InstancedBufferAttribute(this.al, 1)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(this.col, 3));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { map: { value: CLOUD } }, toneMapped: false,
      vertexShader: `attribute vec3 iOff; attribute float iSc; attribute float iAl; attribute vec3 iCol; varying vec2 vUv; varying float vA; varying vec3 vC;
        void main(){ vUv = uv; vA = iAl; vC = iCol; vec4 mv = viewMatrix * vec4(iOff, 1.0); mv.xy += position.xy * iSc; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vA; varying vec3 vC; void main(){ vec4 t = texture2D(map, vUv); float a = t.a * vA * 1.6; if (a < 0.004) discard; gl_FragColor = vec4(vC, min(1.0, a)); }` });
    this.mesh = new THREE.InstancedMesh(g, this.mat, max); this.mesh.frustumCulled = false; this.mesh.userData.outlineParameters = { visible: false }; this.mesh.userData.noProbe = true; this.mesh.renderOrder = additive ? 7 : 5; scene.add(this.mesh); this.n = 0;
  }
  begin() { this.n = 0; }
  push(p, s, a, c) { if (this.n >= this.max || a <= 0.003) return; const i = this.n++; this.off[i * 3] = p.x; this.off[i * 3 + 1] = p.y; this.off[i * 3 + 2] = p.z; this.sc[i] = s; this.al[i] = a; this.col[i * 3] = c[0]; this.col[i * 3 + 1] = c[1]; this.col[i * 3 + 2] = c[2]; }
  end() { const n = this.n; if (!this.additive && n > 1) { const cp = camera.position, d = i => (this.off[i * 3] - cp.x) ** 2 + (this.off[i * 3 + 1] - cp.y) ** 2 + (this.off[i * 3 + 2] - cp.z) ** 2; const idx = [...Array(n).keys()].sort((a, b) => d(b) - d(a));
      const o = this.off.slice(0, n * 3), s = this.sc.slice(0, n), a = this.al.slice(0, n), c = this.col.slice(0, n * 3); idx.forEach((j, i) => { for (let q = 0; q < 3; q++) { this.off[i * 3 + q] = o[j * 3 + q]; this.col[i * 3 + q] = c[j * 3 + q]; } this.sc[i] = s[j]; this.al[i] = a[j]; }); }
    this.mesh.count = n; for (const k of ['iOff', 'iSc', 'iAl', 'iCol']) this.mesh.geometry.attributes[k].needsUpdate = true; }
}
/** deterministic emitter: particles spawned at fixed times k/rate, positions are pure functions of age */
export function emit(pool, t, { rate, life, src, vel = [0, 2.5, 0], grow = [0.6, 4], alpha = 0.8, color = [1, 1, 1], wind = [0.8, 0, 0.3], jitter = 0.4, from = -1e9, to = 1e9, seed = 1, gravity = 0 }) {
  const dt = 1 / rate; const k0 = Math.ceil(Math.max(from, t - life) / dt), k1 = Math.floor(Math.min(to, t) / dt);
  for (let k = k0; k <= k1; k++) { const ts = k * dt, age = t - ts; if (age < 0) continue; const p = src(ts, k); if (!p) continue; const u = age / life;
    const h1 = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453, r1 = h1 - Math.floor(h1), h2 = Math.sin(k * 39.346 + seed * 11.135) * 24634.6345, r2 = h2 - Math.floor(h2), h3 = Math.sin(k * 7.13 + seed * 3.7) * 9631.17, r3 = h3 - Math.floor(h3);
    const q = p.clone(); q.x += (vel[0] + (r1 - 0.5) * jitter * 2) * age + wind[0] * age * age * 0.5; q.y += vel[1] * age * (1 - u * 0.4) + wind[1] * age * age - gravity * age * age * 0.5; q.z += (vel[2] + (r2 - 0.5) * jitter * 2) * age + wind[2] * age * age * 0.5; q.y += (r3 - 0.5) * jitter * age;
    const s = grow[0] + (grow[1] - grow[0]) * Math.sqrt(Math.max(0, u)); const a = alpha * Math.min(1, age / 0.15) * Math.pow(Math.max(0, 1 - u), 1.3); const sh = 0.85 + 0.3 * r2;
    pool.push(q, s, a, [color[0] * sh, color[1] * sh, color[2] * sh]); }
}
export const SMOKE = new Puffs(1400), STEAM = new Puffs(700), DUST = new Puffs(500), EMBER = new Puffs(500, { additive: true }), DROPS = new Puffs(400);
export function fxBegin() { for (const p of [SMOKE, STEAM, DUST, EMBER, DROPS]) p.begin(); }
export function fxEnd() { for (const p of [SMOKE, STEAM, DUST, EMBER, DROPS]) p.end(); }
// ---------------------------------------------------------------- the flame (cylindrical billboards with an animated noise shader)
const FLAME_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FLAME_FS = `uniform float uT, uI, uSeed, uCore, uHot; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed * 17.0) * 43758.5453); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n(p); p *= 2.03; a *= 0.5; } return s; }
  void main(){ float y = vUv.y, x = vUv.x * 2.0 - 1.0;
    float q = fbm(vec2(x * 2.2, y * 3.4 - uT * 2.6)); float sway = (fbm(vec2(y * 1.3 - uT * 0.7, uSeed)) - 0.5) * 0.55 * y;
    float w = mix(0.92, 0.22, pow(y, 1.15)) * (0.7 + 0.65 * q);
    float d = abs(x - sway) / max(w, 0.001);
    float m = smoothstep(1.0, 0.6, d) * smoothstep(0.0, 0.04, y) * (1.0 - smoothstep(0.55 + 0.35 * q, 1.0, y));
    float core = smoothstep(0.75, 0.0, d) * (1.0 - smoothstep(0.15, 0.6 + 0.2 * q, y)) * uCore;
    vec3 red = vec3(0.78, 0.12, 0.03), orange = vec3(1.0, 0.4, 0.04), yellow = vec3(1.0, 0.74, 0.18), white = vec3(1.0, 0.9, 0.55);
    vec3 c = mix(red, orange, smoothstep(0.0, 0.7, 1.0 - d)); c = mix(c, yellow, smoothstep(0.5, 0.95, 1.0 - d) * (1.0 - y) * 0.85); c = mix(c, white, core * 0.5);
    c = mix(c, red * 0.7, smoothstep(0.45, 0.95, y) * 0.7);
    float a = m * uI; if (a < 0.01) discard; gl_FragColor = vec4(c * (1.0 + 0.35 * uHot * (1.0 - y)), a); }`;
export class Flame {
  constructor(base, height, width, { layers = 4, seed = 1, light = true } = {}) {
    this.base = base.clone(); this.h = height; this.w = width; this.g = new THREE.Group(); scene.add(this.g); this.planes = [];
    for (let i = 0; i < layers; i++) { const mat = new THREE.ShaderMaterial({ vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: i === 0, toneMapped: false,
        uniforms: { uT: { value: 0 }, uI: { value: 1 }, uSeed: { value: seed * 7.3 + i * 3.1 }, uCore: { value: i === 0 ? 1 : 0.4 }, uHot: { value: 1 } } });
      const s = i === 0 ? 1 : 0.55 + 0.25 * ((i * 37) % 7) / 7; const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
      const m = new THREE.Mesh(geo, mat); m.userData.outlineParameters = { visible: false }; m.userData.noProbe = true; m.renderOrder = 6 + i; m.userData.s = s; m.userData.off = i === 0 ? [0, 0] : [Math.cos(i * 2.4) * width * 0.18, Math.sin(i * 2.4) * width * 0.18]; this.g.add(m); this.planes.push(m); }
    this.light = null; if (light) { this.light = new THREE.PointLight('#ff8a30', 0, 0, 1.1); this.light.position.copy(base).add(V(0, height * 0.25, 0)); scene.add(this.light); }
  }
  /** k = 0..1 intensity (0 = out), sq = squash (cap choking: flame low and wide), lightK = point-light gain */
  set(t, k, { sq = 0, lightK = 1, hot = 1 } = {}) {
    this.g.visible = k > 0.01; const cp = camera.position;
    for (const m of this.planes) { const s = m.userData.s, hh = this.h * s * (0.25 + 0.75 * k) * (1 - 0.7 * sq), ww = this.w * s * (1 + 1.2 * sq);
      m.position.set(this.base.x + m.userData.off[0], this.base.y, this.base.z + m.userData.off[1]); m.rotation.y = Math.atan2(cp.x - m.position.x, cp.z - m.position.z); m.scale.set(ww, hh * (1 + 0.06 * Math.sin(t * 7 + s * 9)), 1);
      m.material.uniforms.uT.value = t * (1 + 0.15 * s); m.material.uniforms.uI.value = Math.min(1, k * 1.4); m.material.uniforms.uHot.value = hot; }
    if (this.light) { this.light.intensity = k * lightK * (1 + 0.16 * Math.sin(t * 23) + 0.1 * Math.sin(t * 37 + 1)); this.light.position.y = this.base.y + this.h * 0.25 * (0.4 + 0.6 * k); } }
  /** smoke + embers for this flame (call between fxBegin/fxEnd) */
  puffs(t, k, { from = -1e9, to = 1e9, wind = [2.2, 0, 0.9], dark = 0.06 } = {}) { if (k <= 0.01) return; const top = this.base.clone().add(V(0, this.h * 0.7 * k, 0));
    emit(SMOKE, t, { rate: 7, life: 9, src: () => top, vel: [0, 5.5, 0], grow: [this.w * 0.6, this.w * 4.5], alpha: 0.95 * k, color: [dark * 1.2, dark, dark * 0.9], wind, jitter: 1.6, from, to, seed: this.base.x + 3 });
    emit(EMBER, t, { rate: 14, life: 2.6, src: () => this.base.clone().add(V(0, this.h * 0.3, 0)), vel: [0, 11, 0], grow: [0.35, 0.12], alpha: 0.9 * k, color: [1.6, 0.7, 0.2], wind: [wind[0] * 1.4, 0, wind[2]], jitter: 3.5, from, to, seed: this.base.z + 9 }); }
}
// ---------------------------------------------------------------- water arcs from the hoses (parabolic tubes with streaming dashes) + steam where they land
const waterTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = 'rgba(200,232,255,0.85)'; g.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,255,255,${0.5 + sr() * 0.5})`; g.fillRect(sr() * 64, sr() * 256, 6 + sr() * 16, 18 + sr() * 40); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
export class Hose {
  constructor(from, to, peak = 3.5) { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, p = from.clone().lerp(to, u); p.y += 4 * peak * u * (1 - u); pts.push(p); }
    this.to = to.clone(); this.mat = new THREE.MeshBasicMaterial({ map: waterTex.clone(), transparent: true, opacity: 0.72, depthWrite: false, toneMapped: false, color: '#cfe8ff' }); this.mat.map.needsUpdate = true; this.mat.map.repeat.set(1, 6);
    this.mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.12, 8, false), this.mat); this.mesh.userData.outlineParameters = { visible: false }; this.mesh.userData.noProbe = true; scene.add(this.mesh); this.mesh.visible = false; }
  set(t, on, steamK = 1) { this.mesh.visible = on; if (!on) return; this.mat.map.offset.y = -t * 3.2;
    emit(STEAM, t, { rate: 14, life: 2.6, src: () => this.to, vel: [0, 4.5, 0], grow: [1.2, 7], alpha: 0.8 * steamK, color: [0.95, 0.95, 0.97], wind: [1.6, 0, 0.6], jitter: 1.2, seed: this.to.x * 3 + this.to.z }); }
}
// ---------------------------------------------------------------- streak columns: the oil gusher (dark) and the raw gas after the blow-out (pale, hissing)
function streakTex(dark) { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = dark ? 'rgba(40,26,16,0.9)' : 'rgba(235,235,230,0.18)'; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 60; i++) { g.fillStyle = dark ? `rgba(${10 + sr() * 40},${8 + sr() * 20},6,${0.5 + sr() * 0.5})` : `rgba(255,255,255,${0.15 + sr() * 0.35})`; g.fillRect(sr() * 128, sr() * 256, 2 + sr() * 7, 30 + sr() * 90); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
export class Column {
  constructor(base, h, r0, r1, dark) { this.mat = new THREE.MeshBasicMaterial({ map: streakTex(dark), transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: dark ? 0.95 : 0.8, toneMapped: !dark ? false : true }); this.mat.map.repeat.set(3, 2);
    const geo = new THREE.CylinderGeometry(r1, r0, h, 24, 8, true); geo.translate(0, h / 2, 0); this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.position.copy(base); this.mesh.userData.outlineParameters = { visible: false }; this.mesh.userData.noProbe = true; scene.add(this.mesh); this.mesh.visible = false; this.base = base.clone(); this.h = h; this.dark = dark; }
  set(t, k) { this.mesh.visible = k > 0.01; if (!this.mesh.visible) return; this.mesh.scale.set(1, Math.max(0.02, k), 1); this.mat.map.offset.y = -t * (this.dark ? 1.6 : 2.4); this.mat.opacity = (this.dark ? 0.95 : 0.75) * Math.min(1, k * 2); }
}
// ---------------------------------------------------------------- the blast: white flash ball, ground shock ring, dust ring
const flashM = new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
export const FLASH = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), flashM); FLASH.userData.outlineParameters = { visible: false }; FLASH.userData.noProbe = true; scene.add(FLASH); FLASH.visible = false;
const ringM = new THREE.MeshBasicMaterial({ color: '#fff0d0', transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
export const RING = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 64), ringM); RING.rotation.x = -Math.PI / 2; RING.userData.outlineParameters = { visible: false }; RING.userData.noProbe = true; scene.add(RING); RING.visible = false;
export function blast(t, t0, at) { const a = t - t0; FLASH.visible = a > 0 && a < 0.6; RING.visible = a > 0 && a < 1.4;
  if (FLASH.visible) { const u = a / 0.6; FLASH.position.copy(at); FLASH.scale.setScalar(2 + 24 * Math.pow(u, 0.5)); flashM.opacity = 1.0 * (1 - u) ** 1.5; }
  if (RING.visible) { const u = a / 1.4; RING.position.set(at.x, at.y - 1.9, at.z); RING.scale.setScalar(2 + 48 * Math.pow(u, 0.6)); ringM.opacity = 0.85 * (1 - u); }
  if (a > 0 && a < 6) emit(DUST, t, { rate: 60, life: 4.5, src: (ts, k) => ts >= t0 ? at.clone().add(V(Math.cos(k * 2.399) * 3, -1.6, Math.sin(k * 2.399) * 3)) : null, vel: [0, 1.2, 0], grow: [2, 9], alpha: 0.55, color: [0.72, 0.58, 0.42], wind: [0.4, 0, 0.2], jitter: 9, from: t0, to: t0 + 0.5, seed: 77 });
  return a > 0 && a < 0.35 ? 1 - a / 0.35 : 0; }   // screen flash amount
// ---------------------------------------------------------------- burning oil running downhill (ribbon that grows along a path, little flames along it)
export class OilRun {
  constructor(path) { this.path = path; this.L = []; let tot = 0; for (let i = 0; i < path.length - 1; i++) { const l = path[i].distanceTo(path[i + 1]); this.L.push(l); tot += l; } this.tot = tot;
    const curve = new THREE.CatmullRomCurve3(path.map(p => p.clone().add(V(0, 0.08, 0)))); this.curve = curve; const N = 120, pos = [], idx = []; for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u), tg = curve.getTangentAt(u), sd = V(-tg.z, 0, tg.x).normalize().multiplyScalar(0.9 + 0.3 * Math.sin(i * 0.7)); pos.push(p.x + sd.x, p.y, p.z + sd.z, p.x - sd.x, p.y, p.z - sd.z); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    this.mat = new THREE.MeshStandardMaterial({ color: '#1a120c', roughness: 0.7, metalness: 0 }); this.mat.side = THREE.DoubleSide; this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.userData.outlineParameters = { visible: false }; scene.add(this.mesh); this.mesh.visible = false;
    this.flames = []; for (let i = 0; i < 9; i++) { const p = curve.getPointAt((i + 0.5) / 9); this.flames.push(new Flame(p, 3.2 + (i % 3) * 1.4, 2.4, { layers: 2, seed: 30 + i, light: false })); } }
  set(t, u, k = 1) { this.mesh.visible = u > 0; const n = this.mesh.geometry.index.count; this.mesh.geometry.setDrawRange(0, Math.floor(n * Math.min(1, u) / 6) * 6);
    this.flames.forEach((f, i) => { const on = u > (i + 0.5) / 9 ? Math.min(1, (u - (i + 0.5) / 9) * 9) * k : 0; f.set(t, on, { lightK: 0 }); }); }
}
// ---------------------------------------------------------------- RealFire: thumbnail-grade burning oil fire (domain-warped turbulence, tongues, white-hot core, black oil smoke). Camera-facing, depth-tested.
const RF_FS = `uniform float uT, uSeed, uAsp, uWind, uMode; varying vec2 vUv;
  float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; mat2 R = mat2(.8, .6, -.6, .8); for (int i = 0; i < 7; i++) { s += a * vn(p); p = R * p * 2.03 + 3.1; a *= .5; } return s; }
  void main(){
    vec2 uv = vUv; float y = uv.y; vec2 p = vec2((uv.x - .5) * uAsp, y);
    vec2 q = vec2(fbm(p * 2.2 + vec2(uSeed, -uT * 1.3)), fbm(p * 2.2 + vec2(uSeed + 5.2, -uT * 1.3 + 1.7)));
    float n = fbm(p * vec2(3.2, 2.0) + q * 2.6 + vec2(uSeed * 1.7, -uT * 2.6));
    float n2 = fbm(p * vec2(8.5, 4.5) + q * 1.8 + vec2(-uSeed, -uT * 4.));
    float lean = (q.x - .5) * .30 * y + uWind * y * y * .3;
    // blowout shape: a jet at the wellhead that billows wide, then breaks into tongues
    float hw = .05 + .30 * smoothstep(.0, .30, y) - .16 * smoothstep(.40, .75, y) + (q.y - .5) * .12 * y;
    float d = abs(uv.x - .5 - lean) / max(.03, hw);
    float S = 1. - d * d * .85 - pow(y / .66, 2.2);
    float T = S * .95 + (n - .5) * 1.7 + (n2 - .5) * .7;
    if (uMode > .5) { vec2 cc = (uv - vec2(.5, .42)) * vec2(uAsp, 1.); float r = length(cc) / .30; float ang = atan(cc.y, cc.x);
      float rn = fbm(vec2(ang * 2.2 + uSeed, r * 2.5 - uT)) ; S = 1. - r * r * (.75 + .9 * (rn - .5)); T = S * .72 + (n - .5) * 2.0 + (n2 - .5) * .9 + .02; }
    T = clamp(T, 0., 1.);
    vec3 c = mix(vec3(.42, .03, .005), vec3(.80, .16, .015), smoothstep(.12, .32, T));
    c = mix(c, vec3(.96, .38, .03), smoothstep(.32, .55, T)); c = mix(c, vec3(1., .62, .12), smoothstep(.55, .78, T)); c = mix(c, vec3(1., .84, .42), smoothstep(.84, .98, T));
    c *= .88 + .3 * T; float fa = smoothstep(.10, .26, T);
    // black oil smoke: rolls off the flame tips, widens and drifts with the wind
    float px = uv.x - .5 - uWind * (y - .35) * (y - .35) * 1.1 - (q.y - .5) * .3 * y;
    float pw = .08 + .55 * max(0., y - .35); float sm = fbm(vec2(px * 3.4 + uSeed, y * 2.6 - uT * .5) + q * 1.6);
    float sd = abs(px) / pw + (.55 - sm) * 1.6;
    float Sm = smoothstep(.30, .52, y) * smoothstep(1.1, .45, sd) * smoothstep(1., .86, y);
    if (uMode > .5) { vec2 cc = (uv - vec2(.5, .45)) * vec2(uAsp, 1.); float r = length(cc) / .44; Sm = smoothstep(1.15, .55, r + (.55 - sm) * 1.4) * (1. - smoothstep(.0, .25, -cc.y - .2)); }
    vec3 sc = mix(vec3(.035, .03, .028), vec3(.16, .135, .12), smoothstep(.45, .85, sm)) + vec3(.62, .22, .04) * smoothstep(.58, .36, y) * sm * 1.2;
    vec3 col = mix(sc, c, fa); float a = max(fa, Sm * .97);
    if (a < .004) discard; gl_FragColor = vec4(col, a); }`;
export class RealFire {
  constructor(seed = 1) { this.mat = new THREE.ShaderMaterial({ vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`, fragmentShader: RF_FS, transparent: true, depthWrite: true, toneMapped: false,
      uniforms: { uT: { value: 0 }, uSeed: { value: seed * 3.7 }, uAsp: { value: 0.5 }, uWind: { value: 0.6 }, uMode: { value: 0 } } });
    const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.userData.outlineParameters = { visible: false }; this.mesh.userData.noProbe = true; this.mesh.renderOrder = 9; this.mesh.visible = false; scene.add(this.mesh); }
  set(on, base, w, h, { t = 0, wind = 0.6, seed, mode = 0 } = {}) { this.mesh.visible = on; if (!on) return; const cp = camera.position; this.mesh.position.copy(base); this.mesh.rotation.set(0, Math.atan2(cp.x - base.x, cp.z - base.z), 0); this.mesh.scale.set(w, h, 1);
    const u = this.mat.uniforms; u.uT.value = t; u.uAsp.value = w / h; u.uWind.value = wind; u.uMode.value = mode; if (seed !== undefined) u.uSeed.value = seed; }
}
