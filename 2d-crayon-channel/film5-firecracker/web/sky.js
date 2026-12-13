// Painted sky dome + time-of-day presets (dawn, noon, night, dusk, hot, morning, autumn, sunset). Blends lights, fog, sky.
import * as THREE from 'three';
import { scene, camera, sun, hemi, renderer } from '/web/world.js';
const lin = h => new THREE.Color(h);   // THREE.Color(hex) is converted to linear working space
export const skyU = { uZen: { value: lin('#3d78d8') }, uHor: { value: lin('#ffd2a0') }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: lin('#fff0c0') }, uStars: { value: 0 }, uCloud: { value: 0.6 }, uTime: { value: 0 }, uMoon: { value: 0 } };
const dome = new THREE.Mesh(new THREE.SphereGeometry(4500, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: `varying vec3 vD; void main(){ vD = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }`,
  fragmentShader: `uniform vec3 uZen, uHor, uSunDir, uSunCol; uniform float uStars, uCloud, uTime, uMoon; varying vec3 vD;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * n(p); p *= 2.03; a *= .5; } return s; }
  void main(){ vec3 d = normalize(vD); float e = d.y;
    vec3 mz = mix(uHor, uZen, 0.5); float mL = dot(mz, vec3(.2126,.7152,.0722)); vec3 mid = mix(vec3(mL) * vec3(0.94, 1.0, 1.07), uZen * (mL / max(dot(uZen, vec3(.2126,.7152,.0722)), 1e-4)), 0.3); float ee = clamp(e, 0., 1.); vec3 c = ee < 0.09 ? mix(uHor, mid, smoothstep(0., 0.09, ee)) : mix(mid, uZen, pow((ee - 0.09) / 0.91, 0.5)); if (e < 0.) c = uHor * (0.9 + 0.1 * exp(e * 8.));
    float sd = max(dot(d, normalize(uSunDir)), 0.); c += uSunCol * (pow(sd, 12.) * 0.35 + pow(sd, 120.) * 0.9) * (1. - uMoon * 0.8); c += uSunCol * smoothstep(0.9993, 0.9996, sd) * (uMoon > 0.5 ? 1.2 : 6.0);
    // crayon clouds: soft stratus band + puffy cumulus, lit from the sun side
    if (e > 0.0) { vec2 q = d.xz / (e + 0.12) * 0.9 + vec2(uTime * 0.004, 0.); float cl = fbm(q * 1.3 + 4.0); cl = smoothstep(0.52, 0.78, cl) * smoothstep(0.0, 0.12, e) * uCloud;
      float lit = 0.6 + 0.4 * max(dot(normalize(vec3(d.x, 0., d.z)), normalize(vec3(uSunDir.x, 0., uSunDir.z))), 0.); vec3 cc = mix(uHor * 0.9, vec3(1.0, 0.97, 0.94), 0.55) * lit + uSunCol * 0.12;
      c = mix(c, cc * (1. - uStars * 0.85), cl * 0.85); }
    if (uStars > 0.01 && e > 0.02) { vec2 g = d.xz / (e + 0.3) * 160.; vec2 id = floor(g); float s = h(id); vec2 f = fract(g) - 0.5; float st = step(0.985, s) * smoothstep(0.18, 0.0, length(f)) * (0.6 + 0.4 * sin(uTime * 3. + s * 40.)); c += vec3(1.0, 0.95, 0.85) * st * uStars * 1.6; }
    gl_FragColor = vec4(c, 1.0); }` }));
dome.frustumCulled = false; dome.renderOrder = -10; dome.userData.outlineParameters = { visible: false }; scene.add(dome); scene.background = null;
export const SKY = { dome };
// ---------------------------------------------------------------- presets (sRGB hex; THREE.Color converts)
const P = {
  golden:  { sun: [-0.5, 0.52, 0.69], sunC: '#ffcf90', sunI: 2.8, hemiS: '#a8c8ff', hemiG: '#6a5040', hemiI: 0.4, env: 0.384, zen: '#3470d2', hor: '#ffcc8a', fog: '#e6c098', fn: 420, ff: 3200, exp: 1.0, stars: 0, cloud: 0.55, moon: 0, cool: 0, sat: 1 },
  dawn:    { sun: [0.85, 0.12, 0.3], sunC: '#ffa890', sunI: 2.2, hemiS: '#b8a8e0', hemiG: '#5a4048', hemiI: 0.336, env: 0.279, zen: '#4a58a8', hor: '#ffa898', fog: '#e8b4b0', fn: 300, ff: 2600, exp: 1.03, stars: 0.15, cloud: 0.7, moon: 0, cool: 0, sat: 1 },
  noon:    { sun: [0.15, 0.95, 0.28], sunC: '#fff6e8', sunI: 3.3, hemiS: '#b8d8ff', hemiG: '#7a6050', hemiI: 0.44, env: 0.434, zen: '#2f6fd8', hor: '#c4e2ff', fog: '#d2e2f2', fn: 420, ff: 3400, exp: 0.92, stars: 0, cloud: 0.5, moon: 0, cool: 0, sat: 1 },
  thumb:    { sun: [0.15, 0.95, 0.28], sunC: '#fff6e8', sunI: 3.3, hemiS: '#b8d8ff', hemiG: '#7a6050', hemiI: 0.44, env: 0.434, zen: '#1248c2', hor: '#8cc6ff', fog: '#b6d4f0', fn: 420, ff: 3400, exp: 0.92, stars: 0, cloud: 0.7, moon: 0, cool: 0, sat: 1 },   // thumbnails only: deeper blue so the frame edge holds on a white feed
  night:   { sun: [-0.3, 0.62, 0.45], sunC: '#8aa4ff', sunI: 0.55, hemiS: '#3a4a8a', hemiG: '#100e18', hemiI: 0.176, env: 0.0372, zen: '#050820', hor: '#18244c', fog: '#141c3a', fn: 150, ff: 1400, exp: 1.1, stars: 1, cloud: 0.2, moon: 1, cool: 0.7, sat: 0.7 },
  dusk:    { sun: [-0.85, 0.07, 0.45], sunC: '#ff8a5a', sunI: 1.7, hemiS: '#8a80c8', hemiG: '#4a3040', hemiI: 0.304, env: 0.217, zen: '#34407e', hor: '#ff9c78', fog: '#c88c9a', fn: 300, ff: 2600, exp: 1.03, stars: 0.2, cloud: 0.6, moon: 0, cool: 0, sat: 1 },
  hot:     { sun: [-0.25, 0.82, 0.5], sunC: '#fff8e0', sunI: 3.6, hemiS: '#c8dcff', hemiG: '#8a6040', hemiI: 0.48, env: 0.446, zen: '#5a9ae8', hor: '#fff0c8', fog: '#f2e2c0', fn: 220, ff: 2400, exp: 0.975, stars: 0, cloud: 0.15, moon: 0, cool: 0, sat: 1 },
  morning: { sun: [0.72, 0.36, 0.5], sunC: '#ffe2bc', sunI: 2.8, hemiS: '#b0ccff', hemiG: '#6a5040', hemiI: 0.4, env: 0.372, zen: '#4486e0', hor: '#ffe6c8', fog: '#e4dcd0', fn: 380, ff: 3000, exp: 0.966, stars: 0, cloud: 0.6, moon: 0, cool: 0, sat: 1 },
  autumn:  { sun: [-0.62, 0.34, 0.7], sunC: '#ffb478', sunI: 2.8, hemiS: '#a8b8f0', hemiG: '#6a4a3a', hemiI: 0.384, env: 0.341, zen: '#3a6cc8', hor: '#ffc690', fog: '#e8c0a0', fn: 380, ff: 3000, exp: 0.975, stars: 0, cloud: 0.65, moon: 0, cool: 0, sat: 1 },
  deep:    { sun: [-0.62, 0.40, 0.68], sunC: '#ffe2b0', sunI: 3.6, hemiS: '#8ab4f0', hemiG: '#4a3a2a', hemiI: 0.224, env: 0.198, zen: '#0b3fc4', hor: '#7cc0ff', fog: '#a8cff0', fn: 520, ff: 3800, exp: 0.791, stars: 0, cloud: 0.18, moon: 0, cool: 0, sat: 1.06 },
  eve:     { sun: [-0.78, 0.22, 0.58], sunC: '#ffb070', sunI: 3.4, hemiS: '#a890d8', hemiG: '#4a3030', hemiI: 0.208, env: 0.161, zen: '#3445b8', hor: '#ffb08a', fog: '#e8b0a0', fn: 420, ff: 3200, exp: 0.828, stars: 0, cloud: 0.3, moon: 0, cool: 0, sat: 1.06 },
  night2:  { sun: [-0.3, 0.62, 0.45], sunC: '#9ab0ff', sunI: 0.95, hemiS: '#3a4c90', hemiG: '#16121e', hemiI: 0.3, env: 0.04, zen: '#030820', hor: '#142458', fog: '#0e1636', fn: 160, ff: 1500, exp: 0.92, stars: 1, cloud: 0.1, moon: 1, cool: 0.45, sat: 0.9 },
  storm:   { sun: [-0.2, 0.7, 0.3], sunC: '#a8b8e8', sunI: 1.1, hemiS: '#5a6aa0', hemiG: '#2a2030', hemiI: 0.45, env: 0.06, zen: '#0a1030', hor: '#3a4a78', fog: '#2a3458', fn: 300, ff: 2600, exp: 1.05, stars: 0, cloud: 0.6, moon: 0, cool: 0.3, sat: 0.95 },
  dawn2:   { sun: [0.8, 0.18, 0.3], sunC: '#ffb890', sunI: 2.8, hemiS: '#a898d8', hemiG: '#4a3040', hemiI: 0.224, env: 0.174, zen: '#2a50b8', hor: '#ffb0a0', fog: '#e8b8b0', fn: 320, ff: 2800, exp: 0.874, stars: 0.1, cloud: 0.3, moon: 0, cool: 0, sat: 1.05 },
  sunset:  { sun: [-0.86, 0.13, 0.48], sunC: '#ff9a52', sunI: 2.6, hemiS: '#9a98d8', hemiG: '#5a3a3a', hemiI: 0.336, env: 0.279, zen: '#34529e', hor: '#ffae70', fog: '#e4a88c', fn: 360, ff: 2800, exp: 0.994, stars: 0, cloud: 0.7, moon: 0, cool: 0, sat: 1 },
};
const C = h => new THREE.Color(h);
function mixP(a, b, u) { const o = {}; for (const k in a) { const x = a[k], y = b[k];
  if (typeof x === 'number') o[k] = x + (y - x) * u;
  else if (Array.isArray(x) || x.isVector3) { const va = x.isVector3 ? x.clone() : new THREE.Vector3(...x), vb = y.isVector3 ? y.clone() : new THREE.Vector3(...y); o[k] = va.normalize().lerp(vb.normalize(), u).normalize(); }   // sun direction (was mixed as a colour -> NaN, no sun, no shadows)
  else o[k] = (x.isColor ? x.clone() : C(x)).lerp(y.isColor ? y : C(y), u); } return o; }
const asObj = p => mixP(p, p, 0);
// keys: [[t, presetName, blendSeconds]]  — the preset is reached at t, blending from the previous over blendSeconds
export function skyState(keys, t) { let cur = asObj(P[keys[0][1]]);
  for (let i = 1; i < keys.length; i++) { const [tk, name, bl] = keys[i]; if (t < tk - bl) break; const u = Math.min(1, (t - (tk - bl)) / bl); const s = u * u * (3 - 2 * u); cur = mixP(cur, asObj(P[name]), s); }
  return cur; }
export function applySky(s, t) { skyU.uZen.value.copy(s.zen); skyU.uHor.value.copy(s.hor); skyU.uSunDir.value.copy(s.sun); skyU.uSunCol.value.copy(s.sunC); skyU.uStars.value = s.stars; skyU.uCloud.value = s.cloud; skyU.uTime.value = t; skyU.uMoon.value = s.moon;
  sun.color.copy(s.sunC); sun.intensity = s.sunI; hemi.color.copy(s.hemiS); hemi.groundColor.copy(s.hemiG); hemi.intensity = s.hemiI; scene.environmentIntensity = s.env;
  if (!scene.fog) scene.fog = new THREE.Fog(0xffffff, 400, 3000); scene.fog.color.copy(s.fog); scene.fog.near = s.fn; scene.fog.far = s.ff; renderer.toneMappingExposure = s.exp; dome.position.copy(camera.position);
  // three r160 has no scene.environmentIntensity: scale every material's envMapIntensity from its base instead
  const k = Math.min(1, s.env / 0.2) * ENVK.day; scene.traverse(o => { const ms = o.material; if (!ms) return; for (const m of Array.isArray(ms) ? ms : [ms]) { if (!('envMapIntensity' in m)) continue; if (m.userData.envBase === undefined) m.userData.envBase = m.envMapIntensity ?? 1; m.envMapIntensity = m.userData.envBase * k; } }); }
export const ENVK = { day: 0.7 };
