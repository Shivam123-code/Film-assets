// Billboard particle pools (smoke, steam, dust, sparks) — deterministic: positions are pure functions of time.
import * as THREE from 'three';
import { scene, camera } from '/web/world.js';
function cloudTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 14; i++) { const x = 34 + Math.random() * 60, y = 34 + Math.random() * 60, r = 18 + Math.random() * 26; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const CLOUD = cloudTex();
export class Puffs {
  constructor(max, { additive = false, color = 0xffffff, lit = true } = {}) {
    this.max = max; const g = new THREE.PlaneGeometry(1, 1);
    this.off = new Float32Array(max * 3); this.sc = new Float32Array(max); this.al = new Float32Array(max); this.col = new Float32Array(max * 3);
    g.setAttribute('iOff', new THREE.InstancedBufferAttribute(this.off, 3)); g.setAttribute('iSc', new THREE.InstancedBufferAttribute(this.sc, 1)); g.setAttribute('iAl', new THREE.InstancedBufferAttribute(this.al, 1)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(this.col, 3));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { map: { value: CLOUD }, uLight: { value: new THREE.Color(1, 1, 1) } },
      vertexShader: `attribute vec3 iOff; attribute float iSc; attribute float iAl; attribute vec3 iCol; varying vec2 vUv; varying float vA; varying vec3 vC;
        void main(){ vUv = uv; vA = iAl; vC = iCol; vec4 mv = viewMatrix * vec4(iOff, 1.0); mv.xy += position.xy * iSc; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 uLight; varying vec2 vUv; varying float vA; varying vec3 vC; void main(){ vec4 t = texture2D(map, vUv); float a = t.a * vA; if (a < 0.004) discard; gl_FragColor = vec4(vC * uLight * (0.75 + 0.35 * t.r), a); }` });
    this.mesh = new THREE.InstancedMesh(g, this.mat, max); this.mesh.frustumCulled = false; this.mesh.userData.outlineParameters = { visible: false }; this.mesh.renderOrder = 5; scene.add(this.mesh); this.n = 0; this.additive = additive;
  }
  begin() { this.n = 0; }
  push(p, s, a, c) { if (this.n >= this.max || a <= 0.003) return; const i = this.n++; this.off[i * 3] = p.x; this.off[i * 3 + 1] = p.y; this.off[i * 3 + 2] = p.z; this.sc[i] = s; this.al[i] = a; this.col[i * 3] = c[0]; this.col[i * 3 + 1] = c[1]; this.col[i * 3 + 2] = c[2]; }
  end() { // sort back-to-front for normal blending
    const n = this.n; if (!this.additive && n > 1) { const cp = camera.position; const idx = [...Array(n).keys()].sort((a, b) => ((this.off[b * 3] - cp.x) ** 2 + (this.off[b * 3 + 1] - cp.y) ** 2 + (this.off[b * 3 + 2] - cp.z) ** 2) - ((this.off[a * 3] - cp.x) ** 2 + (this.off[a * 3 + 1] - cp.y) ** 2 + (this.off[a * 3 + 2] - cp.z) ** 2));
      const o = this.off.slice(0, n * 3), s = this.sc.slice(0, n), a = this.al.slice(0, n), c = this.col.slice(0, n * 3); idx.forEach((j, i) => { this.off[i * 3] = o[j * 3]; this.off[i * 3 + 1] = o[j * 3 + 1]; this.off[i * 3 + 2] = o[j * 3 + 2]; this.sc[i] = s[j]; this.al[i] = a[j]; this.col[i * 3] = c[j * 3]; this.col[i * 3 + 1] = c[j * 3 + 1]; this.col[i * 3 + 2] = c[j * 3 + 2]; }); }
    this.mesh.count = n; for (const k of ['iOff', 'iSc', 'iAl', 'iCol']) this.mesh.geometry.attributes[k].needsUpdate = true; }
}
// deterministic emitter helper: calls src(ts) for spawn times within [t - life, t]
export function emit(pool, t, { rate, life, src, vel = [0, 2.5, 0], grow = [0.6, 4], alpha = 0.8, color = [1, 1, 1], wind = [0.8, 0, 0.3], jitter = 0.4, from = -1e9, to = 1e9, seed = 1 }) {
  const dt = 1 / rate; const k0 = Math.ceil(Math.max(from, t - life) / dt), k1 = Math.floor(Math.min(to, t) / dt);
  for (let k = k0; k <= k1; k++) { const ts = k * dt, age = t - ts; if (age < 0) continue; const p = src(ts); if (!p) continue; const u = age / life;
    const h1 = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453, r1 = h1 - Math.floor(h1), h2 = Math.sin(k * 39.346 + seed * 11.135) * 24634.6345, r2 = h2 - Math.floor(h2);
    const q = p.clone(); q.x += (vel[0] + (r1 - 0.5) * jitter * 2) * age + wind[0] * age * age * 0.5; q.y += vel[1] * age * (1 - u * 0.4) + wind[1] * age * age; q.z += (vel[2] + (r2 - 0.5) * jitter * 2) * age + wind[2] * age * age * 0.5;
    const s = grow[0] + (grow[1] - grow[0]) * Math.sqrt(Math.max(0, u)); const a = alpha * Math.min(1, age / 0.12) * Math.pow(Math.max(0, 1 - u), 1.5); const sh = 0.85 + 0.3 * r2;
    pool.push(q, s, a, [color[0] * sh, color[1] * sh, color[2] * sh]); }
}
