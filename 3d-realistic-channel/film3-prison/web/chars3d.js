// Realistic stylized 3D people (replaces the flat 2D cards).
// Body: articulated groups (pelvis > spine > chest > neck > head, shoulders > elbows > wrists, hips > knees > ankles),
// smooth lathe/capsule volumes, cloth materials, real shadows. Arms by analytic 2-bone IK to hand targets.
// Face: sculpted head with eye sockets and jaw/cheek morph targets, real eyeballs (gaze + saccades), upper/lower eyelid
// shells with lash lines (blinks, squints, wide eyes), moving eyebrows, and a conforming mouth patch drawn per frame
// (lips, teeth, tongue, interior) driven by FACS-style expression params plus audio lip-sync visemes.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z); const D = Math.PI / 180; const lin = h => new THREE.Color(h);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)); const sm = x => { x = cl(x); return x * x * (3 - 2 * x); }; const lerp = (a, b, u) => a + (b - a) * u;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// ----------------------------------------------------------------------------------------------- materials (shared, cached)
const MC = new Map();
const mat = (key, make) => { if (!MC.has(key)) MC.set(key, make()); return MC.get(key); };
export const skinMat = (c) => mat('skin' + c, () => new THREE.MeshPhysicalMaterial({ color: lin(c), roughness: 0.64, sheen: 0.18, sheenRoughness: 0.8, sheenColor: lin('#ff8a70'), specularIntensity: 0.28 }));
export const cloth = (c, r = 0.86) => mat('cloth' + c + r, () => new THREE.MeshStandardMaterial({ color: lin(c), roughness: r }));
const hairMat = (c) => mat('hair' + c, () => new THREE.MeshPhysicalMaterial({ color: lin(c), roughness: 0.62, sheen: 0.6, sheenRoughness: 0.5, sheenColor: lin(c).multiplyScalar(1.6), specularIntensity: 0.4 }));
const shoeMat = (c) => mat('shoe' + c, () => new THREE.MeshPhysicalMaterial({ color: lin(c), roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.4 }));
const metalMat = (c) => mat('metal' + c, () => new THREE.MeshStandardMaterial({ color: lin(c), roughness: 0.38, metalness: 0.75 }));
const darkMat = mat('dark', () => new THREE.MeshStandardMaterial({ color: lin('#1a1416'), roughness: 0.7 }));
// ----------------------------------------------------------------------------------------------- LOOKS
// outfit: jumpsuit | uniform | suit | robe | cardigan | casual   hair: crop | bald | side | combover | bun | pony | buzz | curly | wavy
export const LOOKS3 = {
  prof:     { sex: 'm', h: 1.76, build: 1.0, skin: '#d9a07e', hair: 'side', hairC: '#7a6e66', brows: '#5a4e48', iris: '#4a6a8a', outfit: 'jumpsuit', top: '#ec6a1c', num: '24601', shoes: '#f0ede6', age: 0.6, nose: 1.05 },
  tough:    { sex: 'm', h: 1.86, build: 1.25, skin: '#c98e6a', hair: 'buzz', hairC: '#2a2220', brows: '#241c18', iris: '#3a2a1e', outfit: 'jumpsuit', top: '#ec6a1c', num: '70212', shoes: '#f0ede6', age: 0.3, stubble: 1, nose: 1.15 },
  mom:      { sex: 'f', h: 1.64, build: 0.9, skin: '#e2ab8a', hair: 'pony', hairC: '#6a3a1e', brows: '#4a2a16', iris: '#5a7a3a', outfit: 'jumpsuit', top: '#ec6a1c', num: '51130', shoes: '#f0ede6', age: 0.25, lips: '#b86a70' },
  oldcon:   { sex: 'm', h: 1.70, build: 0.95, skin: '#c99272', hair: 'side', hairC: '#e8e4dc', brows: '#d8d2c8', iris: '#6a5a4a', outfit: 'jumpsuit', top: '#ec6a1c', num: '10087', shoes: '#f0ede6', age: 0.95, beard: '#e8e4dc', nose: 1.2 },
  judge:    { sex: 'm', h: 1.74, build: 1.1, skin: '#d8a084', hair: 'side', hairC: '#c8c4bc', brows: '#a8a49c', iris: '#5a4a3a', outfit: 'robe', top: '#16161c', shoes: '#1a1a1e', age: 0.85, glasses: 'half', nose: 1.15, belly: 0.6 },
  guard1:   { sex: 'm', h: 1.80, build: 1.1, skin: '#c48a64', hair: 'crop', hairC: '#1e1814', brows: '#1e1814', iris: '#3a2a1e', outfit: 'uniform', top: '#3a4a6a', bottom: '#20242e', shoes: '#141414', hat: 'cap', age: 0.35 },
  guard2:   { sex: 'm', h: 1.75, build: 1.0, skin: '#dfaa88', hair: 'crop', hairC: '#b8763a', brows: '#9a5e2a', iris: '#4a7aa0', outfit: 'uniform', top: '#3a4a6a', bottom: '#20242e', shoes: '#141414', hat: 'cap', age: 0.25 },
  guard3:   { sex: 'm', h: 1.78, build: 1.05, skin: '#8a5a3c', hair: 'buzz', hairC: '#141010', brows: '#141010', iris: '#2a1a12', outfit: 'uniform', top: '#3a4a6a', bottom: '#20242e', shoes: '#141414', hat: 'cap', age: 0.45 },
  captain:  { sex: 'm', h: 1.84, build: 1.3, skin: '#d8957a', hair: 'crop', hairC: '#3a2e26', brows: '#3a2e26', iris: '#3a4a5a', outfit: 'uniform', top: '#2a3450', bottom: '#181c26', shoes: '#141414', hat: 'captain', age: 0.6, mustache: '#3a2e26', belly: 0.8, nose: 1.2 },
  lawyer1:  { sex: 'm', h: 1.80, build: 1.0, skin: '#dca684', hair: 'wavy', hairC: '#3a2a1c', brows: '#2a1e14', iris: '#3a5a7a', outfit: 'suit', top: '#2c3446', tie: '#8a1a24', shoes: '#1a1210', age: 0.4 },
  lawyer2:  { sex: 'f', h: 1.68, build: 0.9, skin: '#b07a56', hair: 'bun', hairC: '#1a1210', brows: '#1a1210', iris: '#2a1a10', outfit: 'suit', top: '#4a4a52', tie: null, shoes: '#1a1210', age: 0.35, lips: '#9a4a52' },
  reporter: { sex: 'f', h: 1.62, build: 0.95, skin: '#e0ae90', hair: 'bun', hairC: '#9a6a3e', brows: '#7a5030', iris: '#5a7a5a', outfit: 'cardigan', top: '#8a5aa0', bottom: '#3a3446', shoes: '#3a2a22', age: 0.55, glasses: 'round', lips: '#c07078' },
  manager:  { sex: 'm', h: 1.72, build: 1.1, skin: '#dda686', hair: 'combover', hairC: '#5a4a3e', brows: '#4a3a30', iris: '#5a6a7a', outfit: 'suit', top: '#3a3a46', tie: '#2a5a9a', shoes: '#1a1210', age: 0.55, belly: 0.7, glasses: 'round', nose: 1.1 },
  cop1:     { sex: 'm', h: 1.82, build: 1.15, skin: '#d8a07c', hair: 'crop', hairC: '#2a201a', brows: '#2a201a', iris: '#3a2a1e', outfit: 'uniform', top: '#1e2a4a', bottom: '#161c2c', shoes: '#141414', hat: 'police', age: 0.4 },
  cop2:     { sex: 'f', h: 1.70, build: 0.95, skin: '#d89e80', hair: 'bun', hairC: '#c8964a', brows: '#9a6a30', iris: '#4a6a8a', outfit: 'uniform', top: '#1e2a4a', bottom: '#161c2c', shoes: '#141414', hat: 'police', age: 0.3 },
  teller:   { sex: 'f', h: 1.66, build: 0.92, skin: '#dfaa8a', hair: 'wavy', hairC: '#2a1a12', brows: '#2a1a12', iris: '#4a3a2a', outfit: 'cardigan', top: '#2a6a7a', bottom: '#2a2a34', shoes: '#2a1a14', age: 0.3, lips: '#b85a66' },
  man1:     { sex: 'm', h: 1.78, build: 1.05, skin: '#d29a74', hair: 'curly', hairC: '#1a1410', brows: '#1a1410', iris: '#2a1a12', outfit: 'casual', top: '#7a9a5a', bottom: '#3a4a6a', shoes: '#5a3a2a', age: 0.35 },
  man2:     { sex: 'm', h: 1.73, build: 1.15, skin: '#dfaa88', hair: 'side', hairC: '#9a8a7a', brows: '#7a6a5a', iris: '#5a6a7a', outfit: 'casual', top: '#c8a060', bottom: '#4a3a30', shoes: '#3a2a22', age: 0.7, mustache: '#9a8a7a', belly: 0.6 },
  woman1:   { sex: 'f', h: 1.65, build: 0.95, skin: '#d79c7c', hair: 'wavy', hairC: '#c88a3a', brows: '#a0622a', iris: '#5a8a5a', outfit: 'cardigan', top: '#c84a4a', bottom: '#2a2a3a', shoes: '#4a2a1e', age: 0.4, lips: '#b85a60' },
  woman2:   { sex: 'f', h: 1.60, build: 1.0, skin: '#9a6648', hair: 'curly', hairC: '#1a1210', brows: '#1a1210', iris: '#2a1a10', outfit: 'casual', top: '#e0c040', bottom: '#3a4a7a', shoes: '#f0ece4', age: 0.3, lips: '#8a3a44' },
};
// ----------------------------------------------------------------------------------------------- expressions (FACS-lite)
// browIn/browOut raise, browDown (furrow+lower), lid (upper lid: 0 normal, 1 closed, <0 wide), low (lower lid raise / squint),
// cheek raise, smile/frown (mouth corners), open (jaw), wide (mouth stretch), pucker, press (thin lips), smirk (-1..1), teeth, sneer, flush
export const EXPR = {
  neutral: {}, rest: { lid: 0.12 },
  happy: { smile: 0.7, cheek: 0.55, low: 0.3, browOut: 0.12 }, polite: { smile: 0.38, cheek: 0.25, low: 0.12, browIn: 0.12 },
  joy: { smile: 1, cheek: 0.95, low: 0.6, open: 0.5, teeth: 1, browIn: 0.15, browOut: 0.2 }, laugh: { smile: 1, cheek: 1, low: 0.75, open: 0.72, teeth: 1, browIn: 0.3, lid: 0.25 },
  smug: { smirk: 0.75, smile: 0.25, lid: 0.3, browOut: 0.15, press: 0.25, cheek: 0.2 }, sly: { smirk: 0.6, lid: 0.38, low: 0.3, browDown: 0.25, smile: 0.2 },
  serene: { lid: 1, smile: 0.4, cheek: 0.25 }, content: { smile: 0.45, cheek: 0.35, low: 0.3, lid: 0.2 }, hum: { smile: 0.35, cheek: 0.3, lid: 0.35, pucker: 0.25, press: 0.2 },
  sad: { browIn: 0.85, frown: 0.6, lid: 0.3, press: 0.25 }, crying: { browIn: 1, frown: 0.8, lid: 0.5, low: 0.45, open: 0.32, wide: 0.45, cheek: 0.35, flush: 0.6 },
  angry: { browDown: 1, low: 0.4, lid: 0.12, press: 0.6, frown: 0.3, sneer: 0.3, flush: 0.5 }, furious: { browDown: 1, open: 0.5, wide: 0.7, teeth: 1, sneer: 0.7, low: 0.35, flush: 0.9 },
  surprised: { browIn: 0.85, browOut: 0.85, lid: -0.4, open: 0.42, pucker: 0.25 }, shocked: { browIn: 1, browOut: 1, lid: -0.55, open: 0.7, wide: 0.2 },
  scared: { browIn: 1, browOut: 0.35, browDown: 0.25, lid: -0.45, open: 0.32, wide: 0.75, teeth: 0.7 }, worried: { browIn: 0.75, browDown: 0.2, frown: 0.25, press: 0.35, low: 0.1 },
  confused: { browIn: 0.5, browDown: 0.3, smirk: -0.35, lid: 0.1, press: 0.2 }, bored: { lid: 0.5, press: 0.15, frown: 0.12 }, sleep: { lid: 1, open: 0.08 },
  determined: { browDown: 0.55, press: 0.5, low: 0.25, smile: 0.08 }, stern: { browDown: 0.65, press: 0.45, low: 0.15 }, proud: { smile: 0.5, cheek: 0.35, lid: 0.18, browOut: 0.1 },
  amused: { smile: 0.55, cheek: 0.45, low: 0.35, browOut: 0.22, smirk: 0.2 }, deadpan: { lid: 0.42, press: 0.1, browOut: 0.08 }, listen: { browIn: 0.25, lid: 0.05 },
  sweaty: { browIn: 0.8, browDown: 0.15, lid: -0.15, wide: 0.45, teeth: 0.5, frown: 0.2, flush: 0.4 }, wince: { browDown: 0.7, low: 0.7, lid: 0.45, wide: 0.6, teeth: 0.8 },
};
const VIS = { A: { open: 0.72, wide: 0.25 }, E: { open: 0.36, wide: 0.75, teeth: 0.8 }, O: { open: 0.55, pucker: 0.75 }, U: { open: 0.22, pucker: 1 }, M: { open: 0, press: 0.6 },
  F: { open: 0.12, bite: 1, teeth: 1 }, C: { open: 0.22, teeth: 1, wide: 0.45 }, L: { open: 0.42, tongue: 1 }, R: { open: 0.05 } };
const FKEYS = ['browIn', 'browOut', 'browDown', 'lid', 'low', 'cheek', 'smile', 'frown', 'open', 'wide', 'pucker', 'press', 'smirk', 'teeth', 'sneer', 'bite', 'tongue', 'flush'];
const fz = (e) => { const o = {}; for (const k of FKEYS) o[k] = (e && e[k]) || 0; return o; };
// ----------------------------------------------------------------------------------------------- head geometry (anatomical profile)
// Head-local metres, eyes at y=0 (half the head's height), face toward +z. Width/depth profiles follow real proportions,
// slightly stylised (a touch more cranium, softer jaw). Everything facial (eyes, brows, nose, lips, hair) is placed on surfZ().
const HEAD = { top: 0.112, bot: -0.122 };
const PROF = {   // y -> [halfWidth, frontDepth, backDepth]
  y: [0.112, 0.095, 0.075, 0.045, 0.025, 0.0, -0.022, -0.045, -0.065, -0.085, -0.1, -0.112, -0.122],
  w: [0.0, 0.052, 0.07, 0.078, 0.077, 0.075, 0.0745, 0.07, 0.064, 0.056, 0.043, 0.027, 0.0],
  f: [0.0, 0.058, 0.08, 0.091, 0.096, 0.093, 0.097, 0.099, 0.097, 0.092, 0.084, 0.068, 0.02],
  b: [0.0, 0.07, 0.09, 0.103, 0.104, 0.1, 0.09, 0.075, 0.058, 0.045, 0.035, 0.022, 0.0] };
function prof(y) { const Y = PROF.y; if (y >= Y[0]) return [0, 0, 0]; if (y <= Y[Y.length - 1]) return [0, 0, 0];
  let i = 0; while (Y[i + 1] > y) i++; const u = (Y[i] - y) / (Y[i] - Y[i + 1]); const s = u * u * (3 - 2 * u) * 0.35 + u * 0.65; return ['w', 'f', 'b'].map(k => lerp(PROF[k][i], PROF[k][i + 1], s)); }
function headPoint(th, ph) {   // th: 0 (crown) .. PI (chin), ph: angle around Y, 0 = +x, PI/2 = front (+z)
  const yTop = HEAD.top, yBot = HEAD.bot; const t = th / Math.PI; let y = lerp(yTop, yBot, t);
  // round off the crown and chin: pull y toward the poles with a cosine so the surface closes smoothly
  y = yTop - (yTop - yBot) * (1 - Math.cos(t * Math.PI)) / 2; const [w, f, bk] = prof(y);
  const cx = Math.cos(ph), sz = Math.sin(ph); const front = sz > 0; const n = front ? 2.5 : 2.0;   // flatter face, round back
  const ex = Math.sign(cx) * Math.pow(Math.abs(cx), 2 / n), ez = Math.sign(sz) * Math.pow(Math.abs(sz), 2 / n);
  let x = w * ex, z = (front ? f : bk) * ez;
  if (front) {   // cheeks, brow ridge, temples
    const ch = Math.exp(-(((Math.abs(x) - 0.046) / 0.016) ** 2) - (((y + 0.03) / 0.022) ** 2)); z += 0.006 * ch;
    const br = Math.exp(-(((y - 0.022) / 0.008) ** 2)) * Math.exp(-(((Math.abs(x) - 0.03) / 0.03) ** 2)); z += 0.003 * br;
  }
  return [x, y, z];
}
let SURF = null;   // grid lookup of the front surface z(x,y)
function surfZ(x, y) {
  if (!SURF) { const N = 160, X0 = -0.1, Y0 = -0.13, S = 0.2 / N, SY = 0.25 / N, g = new Float32Array(N * N).fill(-1);
    for (let i = 0; i <= 700; i++) for (let j = 0; j <= 360; j++) { const [px, py, pz] = headPoint(i / 700 * Math.PI, j / 360 * Math.PI);
      const gi = Math.floor((px - X0) / S), gj = Math.floor((py - Y0) / SY); if (gi >= 0 && gi < N && gj >= 0 && gj < N) g[gj * N + gi] = Math.max(g[gj * N + gi], pz); }
    for (let k = 0; k < 3; k++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) if (g[j * N + i] < 0) { const nb = [g[j * N + i - 1], g[j * N + i + 1], g[(j - 1) * N + i], g[(j + 1) * N + i]].filter(v => v >= 0); if (nb.length) g[j * N + i] = nb.reduce((a, b) => a + b) / nb.length; }
    SURF = { g, N, X0, Y0, S, SY }; }
  const { g, N, X0, Y0, S, SY } = SURF; const fx = (x - X0) / S - 0.5, fy = (y - Y0) / SY - 0.5; const i = cl(Math.floor(fx), 0, N - 2), j = cl(Math.floor(fy), 0, N - 2); const u = cl(fx - i), v = cl(fy - j);
  const a = g[j * N + i], b = g[j * N + i + 1], c = g[(j + 1) * N + i], d = g[(j + 1) * N + i + 1]; return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}
const EYE = { x: 0.0315, y: 0.0, r: 0.0132 };
const MOUTH = { y: -0.064, x0: -0.04, x1: 0.04, y0: -0.088, y1: -0.046 };
function jawMove(x, y, z, a) {   // rotate the lower face about the jaw hinge (below the ears) by angle a, weighted below the lip line
  const w = sm((MOUTH.y + 0.002 - y) / 0.012) * sm((z + 0.05) / 0.06); if (w <= 0) return [x, y, z];
  const hy = -0.03, hz = -0.025, dy = y - hy, dz = z - hz, c = Math.cos(a * w), s = Math.sin(a * w); return [x, hy + dy * c - dz * s, hz + dy * s + dz * c];
}
function cheekMove(x, y, z) { let w = 0; for (const sx of [-1, 1]) w = Math.max(w, Math.exp(-(((x - sx * 0.042) / 0.018) ** 2) - (((y + 0.035) / 0.016) ** 2))); return z > 0 ? [x * 0.05 * w, 0.0045 * w, 0.003 * w] : [0, 0, 0]; }
let HEADGEO = null;
function headGeo() {
  if (HEADGEO) return HEADGEO;
  const SW = 72, SH = 60, pos = [], idx = [];
  for (let j = 0; j <= SH; j++) for (let i = 0; i <= SW; i++) { let [x, y, z] = headPoint(j / SH * Math.PI, i / SW * Math.PI * 2);
    for (const sx of [-1, 1]) { const ex = sx * EYE.x, ez = surfZ(ex, EYE.y) - EYE.r * 0.55; const dx = x - ex, dy = (y - EYE.y) * 1.3; const d = Math.hypot(dx, dy);   // eye sockets
      if (z > 0.02 && d < EYE.r * 1.7) { const front = ez + Math.sqrt(Math.max(0, (EYE.r * 1.03) ** 2 - dx * dx - (y - EYE.y) ** 2)); const t = sm((EYE.r * 1.7 - d) / (EYE.r * 0.75)); z = lerp(z, Math.min(z, front - 0.0012), t); } }
    if (z > 0.03) z += 0.002 * Math.exp(-(((y - MOUTH.y) / 0.01) ** 2)) * Math.exp(-((x / 0.028) ** 2));   // lip mound
    pos.push(x, y, z); }
  for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) { const a = j * (SW + 1) + i, b = a + 1, c = a + SW + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // weld the seam normals (i=0 and i=SW are the same points)
  const nrm = g.attributes.normal; for (let j = 0; j <= SH; j++) { const a = j * (SW + 1), b = a + SW; const nx = (nrm.getX(a) + nrm.getX(b)) / 2, ny = (nrm.getY(a) + nrm.getY(b)) / 2, nz = (nrm.getZ(a) + nrm.getZ(b)) / 2; nrm.setXYZ(a, nx, ny, nz); nrm.setXYZ(b, nx, ny, nz); }
  const p = g.attributes.position; const jaw = new Float32Array(p.count * 3), chk = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const [jx, jy, jz] = jawMove(x, y, z, 15 * D); jaw.set([jx - x, jy - y, jz - z], i * 3); chk.set(cheekMove(x, y, z), i * 3); }
  g.morphAttributes.position = [new THREE.BufferAttribute(jaw, 3), new THREE.BufferAttribute(chk, 3)]; g.morphTargetsRelative = true; HEADGEO = g; return g;
}
// hair as a shell grown from the scalp: copy the head surface, keep the triangles where mask>0, push outward by thickness
function hairShell(mask, thick, bump = 0.0, seed = 1) {
  const SW = 72, SH = 60, pos = [], idx = [], keep = []; const r = rng(seed);
  for (let j = 0; j <= SH; j++) for (let i = 0; i <= SW; i++) { const th = j / SH * Math.PI, ph = i / SW * Math.PI * 2; const [x, y, z] = headPoint(th, ph); const m = mask(x, y, z);
    const [x2, y2, z2] = headPoint(Math.min(th + 0.01, Math.PI), ph); const [x3, y3, z3] = headPoint(th, ph + 0.01);
    const nx0 = new THREE.Vector3(x3 - x, y3 - y, z3 - z).cross(new THREE.Vector3(x2 - x, y2 - y, z2 - z)).normalize(); const nb = (Math.sin(i * 5.3 + j * 3.1) * Math.sin(i * 2.1 - j * 4.7) * 0.5 + 0.5) * bump;
    const off = lerp(-0.0025, thick + nb, sm(m * 1.6)); pos.push(x + nx0.x * off, y + nx0.y * off, z + nx0.z * off); keep.push(m); }
  for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) { const a = j * (SW + 1) + i, b = a + 1, c = a + SW + 1, d = c + 1; if (Math.max(keep[a], keep[b], keep[c], keep[d]) > 0.01) idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const HAIRMASK = {
  crop: (x, y, z) => { const front = z > 0.035; const hl = front ? 0.062 - 0.018 * (Math.abs(x) / 0.06) ** 2 : (z > -0.02 ? 0.01 + 0.02 * Math.max(0, z) / 0.035 : -0.045); return sm((y - hl) / 0.01) * (Math.abs(x) > 0.06 && y < 0.03 && z > -0.03 && z < 0.03 ? sm((y + 0.0) / 0.01) : 1); },
  side: (x, y, z) => { const top = 0.05 - 0.012 * sm((z + 0.06) / 0.08); const band = sm((y + 0.05) / 0.015) * sm((top - y) / 0.014); const back = sm((0.03 - z) / 0.025); const ear = 1 - Math.exp(-(((y + 0.008) / 0.022) ** 2) - (((z + 0.012) / 0.024) ** 2)) * sm((Math.abs(x) - 0.05) / 0.01); return band * back * ear; },
  bun: (x, y, z) => { const front = z > 0.03; const hl = front ? 0.058 - 0.02 * (Math.abs(x) / 0.06) ** 2 : -0.06; return sm((y - hl) / 0.008); },
};
HAIRMASK.buzz = HAIRMASK.crop; HAIRMASK.wavy = HAIRMASK.bun; HAIRMASK.pony = HAIRMASK.bun;
function mouthGeo() {   // patch hugging the face over the mouth, with the same jaw morph
  const NX = 28, NY = 16, pos = [], uv = [], idx = [], jaw = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const u = i / NX, v = j / NY; const x = lerp(MOUTH.x0, MOUTH.x1, u), y = lerp(MOUTH.y0, MOUTH.y1, v);
    let z = surfZ(x, y) + 0.002 * Math.exp(-(((y - MOUTH.y) / 0.01) ** 2)) * Math.exp(-((x / 0.028) ** 2)) + 0.0009; pos.push(x, y, z); uv.push(u, v); const [jx, jy, jz] = jawMove(x, y, z, 15 * D); jaw.push(jx - x, jy - y, jz - z); }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.morphAttributes.position = [new THREE.Float32BufferAttribute(jaw, 3)]; g.morphTargetsRelative = true; g.computeVertexNormals(); return g;
}
function noseGeo(s) {
  const parts = []; const zb = surfZ(0, 0.004), zt = surfZ(0, -0.034) + 0.021 * s;
  const pts = [V(0, 0.004, zb - 0.003), V(0, -0.013, (zb + zt) / 2 + 0.002), V(0, -0.028, zt - 0.006)]; parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.0058 * s, 10));
  const tip = new THREE.SphereGeometry(0.011 * s, 18, 14); tip.scale(1.05, 0.9, 0.92); tip.translate(0, -0.032, zt - 0.006); parts.push(tip);
  for (const sx of [-1, 1]) { const w = new THREE.SphereGeometry(0.0072 * s, 14, 10); w.scale(1.05, 0.72, 1.0); w.translate(sx * 0.0108 * s, -0.036, zt - 0.015); parts.push(w); }
  const g = mergeGeometries(parts.map(g => g.index ? g.toNonIndexed() : g)); g.computeVertexNormals(); return g;
}
function lipGeo(pts, r0, r1) {   // lip as a tube whose radius swells in the middle
  const curve = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(curve, 24, 1, 8); const p = g.attributes.position, n = 25;
  for (let i = 0; i < p.count; i++) { const seg = Math.floor(i / 9); const u = seg / (n - 1); const c = curve.getPointAt(Math.min(1, u)); const rr = lerp(r0, r1, Math.sin(u * Math.PI) ** 0.7); p.setXYZ(i, c.x + (p.getX(i) - c.x) * rr, c.y + (p.getY(i) - c.y) * rr, c.z + (p.getZ(i) - c.z) * rr); }
  g.computeVertexNormals(); return g;
}
function eyeTex(iris) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const rg = g.createRadialGradient(128, 128, 40, 128, 128, 128); rg.addColorStop(0, '#e9e3da'); rg.addColorStop(0.6, '#ddd3c8'); rg.addColorStop(1, '#c8a49c'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  const col = lin(iris); const base = '#' + col.clone().convertLinearToSRGB().getHexString();
  const ig = g.createRadialGradient(128, 128, 14, 128, 128, 64); ig.addColorStop(0, '#0a0808'); ig.addColorStop(0.28, base); ig.addColorStop(0.85, base); ig.addColorStop(1, '#141018');
  g.fillStyle = ig; g.beginPath(); g.arc(128, 128, 64, 0, 7); g.fill(); const r = rng(iris.length * 77 + 3); g.globalAlpha = 0.35;
  for (let i = 0; i < 90; i++) { const a = r() * 7; g.strokeStyle = r() < 0.5 ? '#ffffff' : '#000000'; g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 20, 128 + Math.sin(a) * 20); g.lineTo(128 + Math.cos(a) * 61, 128 + Math.sin(a) * 61); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = '#060506'; g.beginPath(); g.arc(128, 128, 22, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(110, 108, 9, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(146, 146, 4, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function eyeballGeo(r) { const g = new THREE.SphereGeometry(r, 32, 24); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); uv.setXY(i, z > 0 ? 0.5 + x / (2 * r) * 0.98 : 0.5 + Math.sign(x || 1) * 0.49, z > 0 ? 0.5 + y / (2 * r) * 0.98 : 0.5); } return g; }
function lidGeo(r, upper) {   // spherical cap over the eyeball; closed position = edge just past the centre line
  const th = upper ? 96 * D : 84 * D; const g = upper ? new THREE.SphereGeometry(r, 28, 14, Math.PI / 2 - 1.95, 3.9, 0, th) : new THREE.SphereGeometry(r, 28, 10, Math.PI / 2 - 1.95, 3.9, Math.PI - th, th);
  const edge = upper ? th : Math.PI - th; const pts = []; for (let i = 0; i <= 20; i++) { const ph = Math.PI / 2 - 1.5 + 3.0 * i / 20; pts.push(V(-Math.cos(ph) * Math.sin(edge) * r * 1.005, Math.cos(edge) * r * 1.005, Math.sin(ph) * Math.sin(edge) * r * 1.005)); }
  return { g, lash: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, upper ? 0.00125 : 0.0007, 5) };
}
function browGeo(side, p) {   // eyebrow tube following the forehead; p = {inY, midY, outY, inX}
  const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; const x = side * lerp(0.011 + p.inX, 0.052, u); const y = lerp(p.inY, p.outY, u) + p.midY * Math.sin(u * Math.PI); pts.push(V(x, y, surfZ(x, y) + 0.0022)); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.0034, 6); const pos = g.attributes.position;   // taper the outer end, thicker inner
  return g;
}
// ----------------------------------------------------------------------------------------------- body geometry
function lathe(pts, depth = 0.62, front = null) { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 36); g.scale(1, 1, depth); if (front) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > 0) p.setZ(i, z * (1 + front(p.getY(i)))); } } g.computeVertexNormals(); return g; }
function limb(r0, r1, L, bulge = 0.06) { const pts = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r0 * Math.sin(a), r0 * Math.cos(a))); } for (let i = 1; i < 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(lerp(r0, r1, u) * (1 + bulge * Math.sin(u * Math.PI)), -L * u)); } for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r1 * Math.cos(a), -L - r1 * Math.sin(a))); } pts[0].x = 0.0001; pts[pts.length - 1].x = 0.0001; pts.reverse(); const g = new THREE.LatheGeometry(pts, 20); g.computeVertexNormals(); return g; }
const mesh = (g, m, shadow = true) => { const o = new THREE.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; return o; };
function handGeo(shape) {   // palm + 4 fingers + thumb, posed per shape (fist / open / point / grip / relax)
  const parts = []; const palm = new RoundedBoxGeometry(0.078, 0.088, 0.028, 2, 0.012); palm.translate(0, -0.05, 0); parts.push(palm);
  const curl = { fist: [95, 100], grip: [70, 70], relax: [22, 28], open: [4, 6], point: [95, 100], flat: [0, 0] }[shape] || [22, 28];
  for (let f = 0; f < 4; f++) { const x = -0.027 + f * 0.018, L = [0.042, 0.048, 0.045, 0.036][f]; let c0 = curl[0], c1 = curl[1]; if (shape === 'point' && f === 0) { c0 = 4; c1 = 4; }
    const a = new THREE.CapsuleGeometry(0.0078, L * 0.5, 3, 8); a.translate(0, -L * 0.25, 0); const b = new THREE.CapsuleGeometry(0.0071, L * 0.45, 3, 8); b.translate(0, -L * 0.22, 0);
    b.rotateX(c1 * D); b.translate(0, -L * 0.52, 0); const fg = mergeGeometries([a.toNonIndexed(), b.toNonIndexed()]); fg.rotateX(c0 * D); fg.translate(x, -0.092, 0.002); parts.push(fg); }
  const t = new THREE.CapsuleGeometry(0.0088, 0.03, 3, 8); t.translate(0, -0.018, 0); t.rotateZ(shape === 'fist' || shape === 'grip' ? -0.5 : -0.95); t.rotateX(shape === 'fist' ? 0.9 : 0.4); t.translate(0.034, -0.03, 0.012); parts.push(t);
  return mergeGeometries(parts.map(g => g.index ? g.toNonIndexed() : g));
}
const HANDS = {}; const handG = s => HANDS[s] || (HANDS[s] = handGeo(s));
function textDecal(txt, w, h, col = '#1a1410', bg = '#f2ede4') { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 256, 128); g.fillStyle = col; g.font = '900 72px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); }
// ----------------------------------------------------------------------------------------------- POSES (hand targets in body space: x right=-, left=+, y up from pelvis, z forward)
// arms: L/R = [x, y, z] hand target relative to the pelvis, pole = elbow direction hint; spine [fwd°, side°, twist°]; chest [fwd°]; legs [hipPitch°, hipRoll°, knee°, ankle°]
// pelvisY: drop of the pelvis (m), root: {pitch, roll}; hands: shapes; held: prop slot names
export const POSES3 = {
  idle:     { L: [0.19, -0.25, 0.05], R: [-0.19, -0.25, 0.05], hL: 'relax', hR: 'relax', poleL: [1, 0, -1], poleR: [-1, 0, -1] },
  behind:   { L: [0.07, -0.16, -0.17], R: [-0.07, -0.15, -0.17], hL: 'relax', hR: 'grip', poleL: [1, 0, -0.6], poleR: [-1, 0, -0.6], chest: -3 },
  pockets:  { L: [0.17, -0.14, 0.06], R: [-0.17, -0.14, 0.06], hL: 'fist', hR: 'fist' },
  folded:   { L: [-0.06, 0.22, 0.16], R: [0.06, 0.25, 0.17], hL: 'flat', hR: 'flat', poleL: [1, -0.4, 0], poleR: [-1, -0.4, 0] },
  plead:    { L: [0.05, 0.22, 0.3], R: [-0.05, 0.22, 0.3], hL: 'flat', hR: 'flat', spine: [8, 0, 0] },
  bow:      { L: [0.14, -0.15, 0.12], R: [-0.14, -0.15, 0.12], spine: [32, 0, 0], chest: 8, hL: 'relax', hR: 'relax' },
  gavelUp:  { L: [0.2, 0.0, 0.25], R: [-0.24, 0.42, 0.28], hL: 'flat', hR: 'grip', poleR: [-1, -0.5, 0] },
  gavelDn:  { L: [0.2, 0.0, 0.25], R: [-0.22, 0.12, 0.42], hL: 'flat', hR: 'grip', poleR: [-1, 0.3, 0] },
  shrug:    { L: [0.32, -0.02, 0.16], R: [-0.32, -0.02, 0.16], hL: 'open', hR: 'open', shrug: 1 },
  laughHold:{ L: [0.06, 0.06, 0.18], R: [-0.1, 0.0, 0.16], hL: 'flat', hR: 'relax', spine: [14, 0, 0] },
  wipeEye:  { L: [0.19, -0.25, 0.05], R: [-0.035, 0.66, 0.17], hL: 'relax', hR: 'relax', poleR: [-0.6, -1, 0.2] },
  type:     { L: [0.12, 0.08, 0.32], R: [-0.12, 0.08, 0.32], hL: 'relax', hR: 'relax', spine: [10, 0, 0] },
  handsUp:  { L: [0.3, 0.62, 0.06], R: [-0.3, 0.62, 0.06], hL: 'open', hR: 'open' },
  point:    { L: [0.2, -0.27, 0.03], R: [-0.25, 0.42, 0.42], hL: 'relax', hR: 'point' },
  wave:     { L: [0.2, -0.27, 0.03], R: [-0.32, 0.6, 0.1], hL: 'relax', hR: 'open', wave: 1 },
  mop:      { L: [0.04, 0.24, 0.3], R: [-0.02, 0.02, 0.32], hL: 'grip', hR: 'grip', spine: [12, 0, 0], held: 'mop' },
  holdMop:  { L: [0.02, 0.1, 0.24], R: [-0.02, 0.32, 0.22], hL: 'grip', hR: 'grip', held: 'mop' },
  flashlight:{ L: [0.2, -0.27, 0.03], R: [-0.14, 0.22, 0.4], hL: 'relax', hR: 'grip', held: 'flash' },
  cuffed:   { L: [0.035, -0.12, 0.12], R: [-0.035, -0.12, 0.12], hL: 'fist', hR: 'fist', spine: [6, 0, 0] },
  cuffedBack:{ L: [0.04, -0.13, -0.15], R: [-0.04, -0.13, -0.15], hL: 'fist', hR: 'fist', poleL: [1, 0, -0.6], poleR: [-1, 0, -0.6] },
  cryFace:  { L: [0.045, 0.6, 0.2], R: [-0.045, 0.6, 0.2], hL: 'flat', hR: 'flat', spine: [12, 0, 0], chest: 8, poleL: [0.6, -1, 0.2], poleR: [-0.6, -1, 0.2] },
  shake:    { L: [0.2, -0.27, 0.03], R: [-0.05, 0.1, 0.4], hL: 'relax', hR: 'grip' },
  bag:      { L: [0.2, -0.27, 0.03], R: [-0.12, 0.08, 0.22], hL: 'relax', hR: 'grip', held: 'bag' },
  crossed:  { L: [-0.1, 0.17, 0.17], R: [0.1, 0.13, 0.18], hL: 'fist', hR: 'fist', poleL: [1, -0.3, 0], poleR: [-1, -0.3, 0] },
  coffee:   { L: [0.2, -0.27, 0.03], R: [-0.1, 0.22, 0.24], hL: 'relax', hR: 'grip', held: 'cup' },
  fix:      { L: [0.08, 0.2, 0.36], R: [-0.08, 0.2, 0.36], hL: 'grip', hR: 'grip', spine: [18, 0, 0] },
  newspaper:{ L: [0.17, 0.25, 0.3], R: [-0.17, 0.25, 0.3], hL: 'grip', hR: 'grip', held: 'paper' },
  salute:   { L: [0.2, -0.27, 0.03], R: [-0.11, 0.66, 0.1], hL: 'relax', hR: 'flat', poleR: [-1, 0.2, 0] },
  sit:      { L: [0.18, -0.05, 0.3], R: [-0.18, -0.05, 0.3], hL: 'relax', hR: 'relax', sit: 1 },
  sitDesk:  { L: [0.15, 0.06, 0.4], R: [-0.15, 0.06, 0.4], hL: 'relax', hR: 'relax', sit: 1, spine: [6, 0, 0] },
  lie:      { L: [0.06, 0.2, 0.14], R: [-0.06, 0.22, 0.15], hL: 'flat', hR: 'flat', lie: 1, poleL: [1, 0, 0], poleR: [-1, 0, 0] },
  kneelDig: { L: [0.1, -0.3, 0.42], R: [-0.08, -0.36, 0.48], hL: 'grip', hR: 'grip', kneel: 1, spine: [38, 0, 0], held: 'spoon' },
  crawl:    { L: [0.18, -0.55, 0.34], R: [-0.18, -0.55, 0.34], hL: 'flat', hR: 'flat', crawl: 1 },
  carry:    { L: [0.14, 0.05, 0.28], R: [-0.14, 0.05, 0.28], hL: 'grip', hR: 'grip', held: 'gold' },
  hammer:   { L: [0.2, -0.27, 0.03], R: [-0.24, 0.36, 0.3], hL: 'relax', hR: 'grip', held: 'hammer' },
  angryPoint:{ L: [0.22, -0.2, 0.08], R: [-0.2, 0.36, 0.5], hL: 'fist', hR: 'point', spine: [6, 0, 0] },
  tapWall:  { L: [0.2, -0.27, 0.03], R: [-0.18, 0.3, 0.45], hL: 'relax', hR: 'fist' },
  steer:    { L: [0.17, 0.12, 0.38], R: [-0.17, 0.12, 0.38], hL: 'grip', hR: 'grip', sit: 1 },
  window:   { L: [0.07, -0.16, -0.17], R: [-0.07, -0.15, -0.17], hL: 'relax', hR: 'grip', poleL: [1, 0, -0.6], poleR: [-1, 0, -0.6], chest: -4 },
};
// ----------------------------------------------------------------------------------------------- the Person
export class Person {
  constructor(lookName, seed = 1, o = {}) {
    const L = this.L = { ...LOOKS3[lookName] }; this.look = lookName; this.seed = seed; this.rand = rng(seed * 9973 + 7);
    const s = this.s = L.h / 1.76, b = L.build || 1, fem = L.sex === 'f'; this.keys = []; this.lipT = null; this.props = {};
    const root = this.root = new THREE.Group(); root.userData.person = this;
    const topM = cloth(L.top), botM = cloth(L.bottom || L.top), skin = skinMat(L.skin); this.skin = skin;
    const pel = this.pel = new THREE.Group(); pel.position.y = 0.875 * s; root.add(pel);
    // torso: abdomen (spine) + chest; robes add a long skirt
    const sw = (fem ? 0.148 : 0.163) * b * s; this.sw = sw;
    const spine = this.spine = new THREE.Group(); pel.add(spine); const chest = this.chest = new THREE.Group(); chest.position.y = 0.24 * s; spine.add(chest);
    const bel = (L.belly || 0) * 0.35;
    const W = (fem ? 0.93 : 1) * b, hipW = fem ? 1.1 : 1;
    const abd = lathe([[0.001, -0.125], [0.12, -0.12], [0.162 * hipW, -0.07], [0.165 * hipW, -0.02], [0.152, 0.04], [fem ? 0.13 : 0.142, 0.1], [0.146, 0.17], [0.155, 0.23], [0.001, 0.27]].map(([r, y]) => [r * W * s, y * s]), 0.66, y => bel * Math.exp(-(((y / s - 0.06) / 0.09) ** 2)));
    spine.add(mesh(abd, topM));
    const chestG = lathe([[0.001, -0.06], [0.15, -0.05], [0.162, 0.02], [0.172, 0.09], [0.178, 0.15], [0.168, 0.195], [0.135, 0.225], [0.085, 0.25], [0.058, 0.262], [0.001, 0.268]].map(([r, y]) => [r * W * s, y * s]), 0.6,
      y => (fem ? 0.2 * Math.exp(-(((y / s - 0.09) / 0.045) ** 2)) : 0.06 * Math.exp(-(((y / s - 0.1) / 0.05) ** 2))) + bel * 0.35 * Math.exp(-(((y / s + 0.03) / 0.05) ** 2)));
    chest.add(mesh(chestG, topM));
    // shoulders (soft caps) live on the arms
    const neck = this.neck = new THREE.Group(); neck.position.y = 0.255 * s; chest.add(neck);
    neck.add(mesh(limb(0.046 * s, 0.056 * s, 0.075 * s, 0.0).translate(0, 0.06 * s, 0), skin));
    const head = this.head = new THREE.Group(); head.position.y = 0.05 * s; neck.add(head);
    this.buildHead(head, L, s);
    this.buildOutfit(L, s, b, fem, topM, botM);
    // arms
    this.arm = {}; for (const side of ['L', 'R']) { const sx = side === 'L' ? 1 : -1; const sh = new THREE.Group(); sh.position.set(sx * sw, 0.2 * s, 0); chest.add(sh);
      const ua = new THREE.Group(); sh.add(ua); const sleeveM = (L.outfit === 'uniform') ? topM : topM; const ra = (L.outfit === 'robe' ? 0.066 : 0.05) * b * s;
      ua.add(mesh(limb(ra, 0.039 * b * s, 0.27 * s, 0.03), sleeveM));
      const el = new THREE.Group(); el.position.y = -0.27 * s; ua.add(el); const fa = new THREE.Group(); el.add(fa);
      const forearmM = (L.outfit === 'uniform' && side) ? skin : sleeveM; const rf = L.outfit === 'robe' ? 0.07 * s : 0.039 * b * s;
      fa.add(mesh(limb(rf, 0.029 * b * s, 0.245 * s, 0.1), L.outfit === 'uniform' ? skin : forearmM));
      if (L.outfit === 'uniform') { const cuff = new THREE.CylinderGeometry(0.047 * b * s, 0.05 * b * s, 0.06 * s, 16); cuff.translate(0, 0.015 * s, 0); ua.children[0].material = topM; const sl = mesh(new THREE.CylinderGeometry(0.05 * b * s, 0.056 * b * s, 0.15 * s, 18).translate(0, -0.075 * s, 0), topM); ua.add(sl); }
      if (L.outfit === 'robe') { const bell = mesh(new THREE.CylinderGeometry(0.06 * s, 0.1 * s, 0.17 * s, 16, 1, true).translate(0, -0.12 * s, 0), topM); fa.add(bell); bell.material = mat('robeDS', () => { const m = topM.clone(); m.side = THREE.DoubleSide; return m; }); }
      const wr = new THREE.Group(); wr.position.y = -0.245 * s; fa.add(wr); const hand = mesh(handG('relax'), skin); hand.scale.setScalar(s * (fem ? 0.92 : 1)); if (sx < 0) hand.scale.x *= -1; wr.add(hand);
      this.arm[side] = { sh, ua, el, fa, wr, hand, sx, a: 0.27 * s, b: 0.245 * s, shape: 'relax' }; }
    // legs
    this.leg = {}; for (const side of ['L', 'R']) { const sx = side === 'L' ? 1 : -1; const hp = new THREE.Group(); hp.position.set(sx * 0.085 * b * (fem ? 1.05 : 1) * s, -0.045 * s, 0); pel.add(hp);
      const legM = L.outfit === 'cardigan' && fem ? skinMat(L.skin) : botM; const th = mesh(limb(0.082 * b * s, 0.054 * b * s, 0.4 * s, 0.04), L.outfit === 'jumpsuit' ? topM : (fem && L.outfit === 'cardigan' ? cloth('#3a3040') : botM)); hp.add(th);
      const kn = new THREE.Group(); kn.position.y = -0.4 * s; hp.add(kn); kn.add(mesh(limb(0.054 * b * s, 0.04 * b * s, 0.38 * s, 0.14), L.outfit === 'jumpsuit' ? topM : (fem && L.outfit === 'cardigan' ? cloth('#3a3040') : botM)));
      const an = new THREE.Group(); an.position.y = -0.38 * s; kn.add(an); const shoe = new RoundedBoxGeometry(0.095 * s, 0.075 * s, 0.25 * s, 3, 0.03 * s); shoe.translate(0, -0.035 * s, 0.05 * s); an.add(mesh(shoe, shoeMat(L.shoes || '#1a1a1a')));
      if (L.outfit === 'robe') th.visible = false, kn.children[0].visible = false;
      this.leg[side] = { hp, kn, an, sx }; }
    root.traverse(o => { if (o.isMesh) { o.userData.outlineParameters = { visible: false }; } });
    this.mouthCv.getContext('2d'); this.blinkT = this.makeBlinks();
  }
  buildHead(head, L, s) {
    const hs = this.hs = s * 0.97 + 0.03; const H = this.headG = new THREE.Group(); H.position.y = 0.118 * hs; H.scale.setScalar(hs); head.add(H);
    const skin = this.skin; const hm = this.headMesh = mesh(headGeo(), skin); H.add(hm); hm.morphTargetInfluences = [0, 0];
    H.add(mesh(noseGeo(L.nose || 1), skin));
    for (const sx of [-1, 1]) { const e = new THREE.SphereGeometry(1, 16, 12); e.scale(0.006, 0.029, 0.019); const ear = mesh(e, skin); const [w] = prof(-0.008); ear.position.set(sx * (w + 0.002), -0.008, -0.012); ear.rotation.y = sx * 0.3; ear.rotation.z = -sx * 0.08; H.add(ear);
      const rim = new THREE.TorusGeometry(0.016, 0.0035, 6, 18, Math.PI * 1.4); rim.scale(0.62, 1.35, 1); const rm = mesh(rim, skin); rm.position.set(sx * (w + 0.006), -0.006, -0.012); rm.rotation.set(0, sx * (Math.PI / 2 - 0.3), -0.5); H.add(rm); }
    // eyes + lids + lashes
    const et = eyeTex(L.iris || '#5a4a3a'); const eyeM = new THREE.MeshPhysicalMaterial({ map: et, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 0.8 });
    const lashM = mat('lash', () => new THREE.MeshStandardMaterial({ color: lin('#14100e'), roughness: 0.8 })); this.eyes = [];
    for (const sx of [-1, 1]) { const ex = sx * EYE.x, ez = surfZ(ex, EYE.y) - EYE.r * 0.55; const eg = new THREE.Group(); eg.position.set(ex, EYE.y, ez); H.add(eg);
      const ball = mesh(eyeballGeo(EYE.r), eyeM, false); eg.add(ball); const up = lidGeo(EYE.r * 1.1, true), lo = lidGeo(EYE.r * 1.09, false);
      const ul = new THREE.Group(), ll = new THREE.Group(); eg.add(ul, ll); ul.add(mesh(up.g, skin, false), mesh(up.lash, lashM, false)); ll.add(mesh(lo.g, skin, false), mesh(lo.lash, lashM, false));
      this.eyes.push({ eg, ball, ul, ll, sx }); }
    // brows + lips (rebuilt when their shape changes)
    this.browM = mat('brow' + L.brows, () => new THREE.MeshStandardMaterial({ color: lin(L.brows || '#3a2a20'), roughness: 0.9 })); this.brows = [null, null]; this.browKey = ['', ''];
    const lipC = L.lips || '#' + lin(L.skin).lerp(lin(L.sex === 'f' ? '#a8545e' : '#9a5a56'), 0.55).convertLinearToSRGB().getHexString(); this.lipM = mat('lip' + lipC, () => new THREE.MeshPhysicalMaterial({ color: lin(lipC), roughness: 0.42, sheen: 0.4, sheenColor: lin('#ffb0a0'), specularIntensity: 0.5 })); this.lips = [null, null]; this.lipKey = '';
    // mouth interior patch (drawn per frame: dark cavity, teeth, tongue)
    const cv = this.mouthCv = document.createElement('canvas'); cv.width = 320; cv.height = 200; this.mouthTex = new THREE.CanvasTexture(cv); this.mouthTex.colorSpace = THREE.SRGBColorSpace;
    const mm = new THREE.MeshStandardMaterial({ map: this.mouthTex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mp = this.mouthMesh = mesh(mouthGeo(), mm, false); mp.morphTargetInfluences = [0]; mp.renderOrder = 2; H.add(mp); this.mouthKey = '';
    this.buildHair(H, L);
    if (L.glasses) { const gm = mat('glass' + L.glasses, () => new THREE.MeshStandardMaterial({ color: lin(L.glasses === 'half' ? '#6a5a3a' : '#2a2226'), roughness: 0.35, metalness: 0.5 })); const gz = surfZ(EYE.x, EYE.y) + 0.012;
      for (const sx of [-1, 1]) { const rim = new THREE.TorusGeometry(0.0175, 0.0013, 6, 28, L.glasses === 'half' ? Math.PI : Math.PI * 2); if (L.glasses === 'half') rim.rotateZ(Math.PI); const r = mesh(rim, gm, false); r.position.set(sx * 0.032, EYE.y - (L.glasses === 'half' ? 0.009 : 0), gz); H.add(r);
        const [w] = prof(0.004); const tm = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(sx * 0.05, 0.004, gz), V(sx * (w * 0.97), 0.004, gz * 0.55), V(sx * (w + 0.001), 0.002, 0.0), V(sx * (w * 0.9), -0.012, -0.02)]), 12, 0.0011, 5), gm, false); H.add(tm);
        }
      const br = mesh(new THREE.TorusGeometry(0.0075, 0.0012, 5, 12, Math.PI), gm, false); br.position.set(0, EYE.y + 0.003, gz + 0.001); H.add(br); }
    if (L.mustache) { for (const sx of [-1, 1]) { const pts = [V(sx * 0.003, MOUTH.y + 0.011, surfZ(0.003, MOUTH.y + 0.011) + 0.004), V(sx * 0.014, MOUTH.y + 0.009, surfZ(0.014, MOUTH.y + 0.009) + 0.004), V(sx * 0.025, MOUTH.y + 0.002, surfZ(0.025, MOUTH.y + 0.002) + 0.003)]; H.add(mesh(lipGeo(pts, 0.002, 0.0055), hairMat(L.mustache), false)); } }
    if (L.beard) { const bm = mesh(hairShell((x, y, z) => sm((MOUTH.y + 0.012 - y) / 0.008) * sm((z + 0.02) / 0.02) * (1 - Math.exp(-((x / 0.026) ** 2) - (((y - MOUTH.y) / 0.01) ** 2))), 0.006, 0.003, 7), hairMat(L.beard)); H.add(bm); this.beard = bm; }
    if (L.stubble) { const smt = mat('stub' + L.hairC, () => new THREE.MeshStandardMaterial({ color: lin(L.hairC), roughness: 1, transparent: true, opacity: 0.3, depthWrite: false }));
      const st = mesh(hairShell((x, y, z) => sm((MOUTH.y + 0.03 - y) / 0.01) * sm((z + 0.02) / 0.02) * (1 - Math.exp(-((x / 0.024) ** 2) - (((y - MOUTH.y) / 0.008) ** 2))), 0.0007, 0, 3), smt, false); st.renderOrder = 1; H.add(st); this.stub = st; }
  }
  buildHair(H, L) {
    const hm = hairMat(L.hairC || '#3a2a20'); const add = (g, m = hm) => { const o = mesh(g, m); H.add(o); return o; };
    switch (L.hair) {
      case 'crop': add(hairShell(HAIRMASK.crop, 0.0065, 0.003, 3)); break;
      case 'buzz': add(hairShell(HAIRMASK.crop, 0.0018, 0.0, 3)); break;
      case 'side': add(hairShell(HAIRMASK.side, 0.005, 0.0012, 5)); break;
      case 'combover': add(hairShell(HAIRMASK.side, 0.0065, 0.003, 5)); for (let i = 0; i < 6; i++) { const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; const ph = lerp(0.15, Math.PI - 0.15, u); const th = 0.45 + i * 0.05; const [x, y, z] = headPoint(th, ph); pts.push(V(x * 1.03, y + 0.002, z * 1.03)); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.0014, 4)); } break;
      case 'bun': add(hairShell(HAIRMASK.bun, 0.0075, 0.002, 4)); { const m = add(new THREE.SphereGeometry(0.033, 20, 14)); m.position.set(0, 0.085, -0.088); } break;
      case 'pony': add(hairShell(HAIRMASK.bun, 0.0075, 0.002, 4)); { const g = new THREE.CapsuleGeometry(0.019, 0.12, 6, 10); g.translate(0, -0.07, 0); const m = add(g); m.position.set(0, 0.045, -0.1); m.rotation.x = 0.3; } break;
      case 'wavy': add(hairShell(HAIRMASK.bun, 0.012, 0.006, 6)); if (L.sex === 'f') { const g = new THREE.SphereGeometry(1, 30, 16, Math.PI * 0.1, Math.PI * 0.8, 0.55, 1.5); g.scale(0.095, 0.14, 0.12); const m = mesh(g, mat('hairDS' + L.hairC, () => { const k = hm.clone(); k.side = THREE.DoubleSide; return k; })); m.rotation.y = Math.PI; m.position.set(0, -0.03, -0.01); H.add(m); } break;
      case 'curly': { const r = rng(L.hairC.length * 13 + 5); for (let i = 0; i < 64; i++) { const th = r() * 1.35, ph = r() * Math.PI * 2; const [x, y, z] = headPoint(th, ph); if (z > 0.04 && y < 0.06) continue; const m = add(new THREE.IcosahedronGeometry(0.018 + r() * 0.01, 1)); m.position.set(x * 1.06, y * 1.02 + 0.004, z * 1.06); } } break;
      default: break;
    }
    if (L.hat === 'cap' || L.hat === 'police' || L.hat === 'captain') { const hc = L.hat === 'police' ? '#16203a' : L.hat === 'captain' ? '#1c2438' : '#2a3654'; const cm = cloth(hc, 0.7); const k = 1.3;
      const crown = new THREE.CylinderGeometry(0.083, 0.081, 0.05, 32); crown.scale(1, 1, k); const c = mesh(crown, cm); c.position.set(0, 0.085, -0.006); c.rotation.x = -0.1; H.add(c);
      const top = new THREE.CylinderGeometry(0.094, 0.085, 0.03, 32); top.scale(1, 1, k * 1.02); const tp = mesh(top, cm); tp.position.set(0, 0.121, -0.01); tp.rotation.x = -0.1; H.add(tp);
      const vis = new THREE.CylinderGeometry(0.07, 0.07, 0.006, 24, 1, false, -Math.PI / 2, Math.PI); vis.scale(1, 1, 0.8); const v = mesh(vis, shoeMat('#0e0e12')); v.position.set(0, 0.066, 0.085); v.rotation.x = 0.3; H.add(v);
      const badge = mesh(new THREE.CircleGeometry(0.012, 6), metalMat('#e0b040'), false); badge.position.set(0, 0.097, 0.083 * k + 0.0); badge.rotation.x = -0.1; H.add(badge);
      if (L.hat === 'captain') { const bd = mesh(new THREE.CylinderGeometry(0.0835, 0.0835, 0.012, 32, 1, true).scale(1, 1, k * 1.005), metalMat('#d8a838')); bd.position.set(0, 0.071, -0.006); bd.rotation.x = -0.1; H.add(bd); } }
  }
  buildOutfit(L, s, b, fem, topM, botM) {
    const chest = this.chest, spine = this.spine;
    if (L.outfit === 'robe') { const sk = lathe([[0.16, 0.25], [0.2, 0.0], [0.24, -0.4], [0.28, -0.82]].map(([r, y]) => [r * b * s, y * s]), 0.75); const m = mesh(sk, mat('robeDS', () => { const k = topM.clone(); k.side = THREE.DoubleSide; return k; })); spine.add(m);
      const col = mesh(new THREE.TorusGeometry(0.055 * s, 0.012 * s, 8, 24, Math.PI).rotateX(Math.PI / 2 + 0.3).rotateZ(Math.PI), cloth('#f2efe8')); col.position.set(0, 0.3 * s, 0.035 * s); chest.add(col); }
    if (L.outfit === 'suit' || L.outfit === 'uniform' || L.outfit === 'jumpsuit' || L.outfit === 'cardigan') {   // collar
      const cc = L.outfit === 'jumpsuit' ? '#f2efe8' : L.outfit === 'uniform' ? L.top : '#f4f2ee'; const col = mesh(new THREE.TorusGeometry(0.05 * s, 0.011 * s, 8, 24, Math.PI * 1.3).rotateX(Math.PI / 2 + 0.25).rotateZ(Math.PI * 1.15), cloth(cc)); col.position.set(0, 0.295 * s, 0.01 * s); chest.add(col); }
    if (L.tie) { const tg = new THREE.ConeGeometry(0.03 * s, 0.32 * s, 4); tg.scale(1, 1, 0.25); tg.rotateZ(Math.PI); const t = mesh(tg, cloth(L.tie, 0.6)); t.position.set(0, 0.1 * s, 0.105 * s * b); t.rotation.x = 0.12; chest.add(t); }
    if (L.outfit === 'suit') { for (const sx of [-1, 1]) { const lp = mesh(new THREE.BoxGeometry(0.045 * s, 0.2 * s, 0.01 * s), cloth(L.top, 0.75)); lp.position.set(sx * 0.055 * s, 0.17 * s, 0.11 * s * b); lp.rotation.set(0.18, 0, sx * 0.3); chest.add(lp); } }
    if (L.outfit === 'uniform') { const badge = mesh(new THREE.CylinderGeometry(0.018 * s, 0.018 * s, 0.004, 6).rotateX(Math.PI / 2), metalMat('#e0b040')); badge.position.set(0.075 * s * b, 0.14 * s, 0.112 * s * b); chest.add(badge);
      const belt = mesh(new THREE.TorusGeometry(0.155 * b * s, 0.018 * s, 6, 36).rotateX(Math.PI / 2).scale(1, 1, 0.66), shoeMat('#141414')); belt.position.y = -0.04 * s; spine.add(belt);
      const buckle = mesh(new THREE.BoxGeometry(0.04 * s, 0.032 * s, 0.01 * s), metalMat('#c8c0b0')); buckle.position.set(0, -0.04 * s, 0.103 * b * s * (1 + (L.belly || 0) * 0.3)); spine.add(buckle);
      for (const sx of [-1, 1]) { const ep = mesh(new RoundedBoxGeometry(0.06 * s, 0.012 * s, 0.07 * s, 2, 0.004), cloth(L.top, 0.7)); ep.position.set(sx * 0.13 * s * b, 0.27 * s, 0); chest.add(ep); } }
    if (L.outfit === 'jumpsuit') { const d = textDecal(L.num || '00000', 0.11 * s, 0.045 * s); d.position.set(-0.065 * s * b, 0.13 * s, 0.112 * s * b); d.rotation.y = -0.25; chest.add(d); const p = mesh(new THREE.BoxGeometry(0.07 * s, 0.07 * s, 0.006 * s), cloth('#d85a16')); p.position.set(0.065 * s * b, 0.12 * s, 0.11 * s * b); p.rotation.y = 0.25; chest.add(p); }
    if (L.outfit === 'cardigan' && fem) { const sk = lathe([[0.16, 0.0], [0.19, -0.2], [0.21, -0.42]].map(([r, y]) => [r * b * s, y * s]), 0.72); spine.add(mesh(sk, mat('skirtDS' + L.bottom, () => { const k = cloth(L.bottom).clone(); k.side = THREE.DoubleSide; return k; }))); }
  }
  // ------------------------------------------------------------------------------------------- acting API
  act(keys) { this.keys = keys.slice().sort((a, b) => a.t - b.t); return this; }
  lip(track) { this.lipT = track; return this; }
  hold(slot, obj, side = 'R') { this.props[slot] = { obj, side }; this.arm[side].wr.add(obj); obj.visible = false; return this; }
  makeBlinks() { const r = rng(this.seed * 31 + 11), b = []; let t = r() * 2; while (t < 2000) { b.push(t); t += 1.6 + r() * 3.6; if (r() < 0.12) { b.push(t); t += 0.35; } } return b; }
  stateAt(t) {   // blend pose + expression keys
    const ks = this.keys; let pose = 'idle', expr = 'neutral', prevPose = 'idle', prevExpr = 'neutral', u = 1, ue = 1, look = null, extra = {};
    for (const k of ks) { if (k.t > t) break; const d = k.dur ?? 0.45; if (k.pose) { prevPose = pose; pose = k.pose; u = sm((t - k.t) / d); } if (k.face) { prevExpr = expr; expr = k.face; ue = sm((t - k.t) / (k.fdur ?? d * 0.8)); } if (k.look !== undefined) look = k.look; if (k.x) extra = { ...extra, ...k.x }; }
    return { pose, prevPose, u, expr, prevExpr, ue, look, extra };
  }
  face(t, st, talk) {   // final FACS params at t
    const a = typeof st.prevExpr === 'string' ? EXPR[st.prevExpr] : st.prevExpr, b = typeof st.expr === 'string' ? EXPR[st.expr] : st.expr; const A = fz(a), B = fz(b), F = {};
    for (const k of FKEYS) F[k] = lerp(A[k], B[k], st.ue);
    if (talk) { const v = VIS[talk.vis] || VIS.R; const op = talk.open; const keepSmile = 0.75;
      F.open = Math.max(F.open * 0.4, (v.open || 0) * (0.55 + 0.6 * op)); F.wide = lerp(F.wide, v.wide || 0, 0.7); F.pucker = v.pucker || 0; F.teeth = Math.max(F.teeth * 0.6, v.teeth || 0); F.bite = v.bite || 0; F.tongue = v.tongue || 0;
      F.press = v.press !== undefined ? Math.max(F.press, v.press) : F.press * 0.4; F.smile *= keepSmile; F.browIn += talk.emph * 0.35; F.browOut += talk.emph * 0.3; }
    // blinks (skip when eyes already shut)
    let bl = 0; for (const bt of this.blinkT) { if (bt > t + 0.2) break; const x = (t - bt) / 0.16; if (x > 0 && x < 1) bl = Math.max(bl, Math.sin(x * Math.PI)); }
    F.lid = Math.max(F.lid, lerp(F.lid, 1, bl)); return F;
  }
  talkAt(t) { const L = this.lipT; if (!L) return null; const f = Math.floor((t - L.t0) * L.fps); if (f < 0 || f >= L.v.length) return null; const vis = L.v[f]; if (vis === 'R' && (L.o[f] || 0) < 0.02) return null; return { vis, open: L.o[f] || 0, emph: L.e[f] || 0 }; }
  // ------------------------------------------------------------------------------------------- per-frame placement
  // o: {yaw (rad), walk: phase|null, speed, lookAt: Vector3|null, camera, scale, tint}
  place(x, y, z, t, o = {}) {
    const root = this.root; root.position.set(x, y, z); root.rotation.set(0, o.yaw || 0, 0); root.visible = true; this.t = t;
    const st = this.stateAt(t); const P0 = POSES3[st.prevPose] || POSES3.idle, P1 = POSES3[st.pose] || POSES3.idle; const u = st.u; const s = this.s;
    const bl = (a, b2, d = 0) => lerp(a ?? d, b2 ?? d, u); const blv = (a, b2, d) => [0, 1, 2].map(i => lerp((a || d)[i], (b2 || d)[i], u));
    const talk = this.talkAt(t); const F = this.face(t, st, talk); const br = Math.sin(t * 2 * Math.PI / 3.6 + this.seed);
    // ---- body
    const sit = bl(P0.sit, P1.sit), kneel = bl(P0.kneel, P1.kneel), lie = bl(P0.lie, P1.lie), crawl = bl(P0.crawl, P1.crawl); const walk = o.walk; const wk = walk != null ? 1 : 0;
    const ph = walk ?? 0; const bob = wk * (Math.abs(Math.cos(ph)) * 0.022 - 0.012) * s;
    this.pel.position.set(0, (0.875 - sit * 0.4 - kneel * 0.38 - crawl * 0.42) * s + bob - (1 - wk) * 0.006 * s, -sit * 0.04 * s);
    this.pel.rotation.set(wk * 0.04 + crawl * 1.25 + sit * 0.05, wk * Math.sin(ph) * 0.07, wk * Math.sin(ph) * 0.025 + (1 - wk) * (1 - sit) * 0.03);
    root.rotation.x = -lie * Math.PI / 2;
    const sp = blv(P0.spine, P1.spine, [0, 0, 0]); this.spine.rotation.set((sp[0] + br * 0.4 + wk * 3) * D - crawl * 0.15, sp[2] * D - wk * Math.sin(ph) * 0.08, sp[1] * D);
    this.chest.rotation.set((bl(P0.chest, P1.chest) + br * 0.6) * D, 0, 0); this.chest.scale.set(1 + br * 0.006, 1, 1 + br * 0.01);
    const shrug = bl(P0.shrug, P1.shrug) * 0.03 * s;
    // ---- legs (walk cycle, sit, kneel, crawl)
    for (const side of ['L', 'R']) { const Lg = this.leg[side]; const sg = side === 'L' ? 1 : -1; let hipP = 0, kn = 0, an = 0, roll = 0;
      if (wk) { const p = ph + (side === 'L' ? 0 : Math.PI); hipP = -Math.sin(p) * 24 * (o.speed ?? 1); kn = Math.max(0, Math.sin(p - 1.1)) * 52 * (o.speed ?? 1) + 4; an = Math.sin(p - 0.4) * 10; }
      hipP += -sit * 88 - kneel * (side === 'L' ? 95 : 20) - crawl * 75; kn += sit * 88 + kneel * (side === 'L' ? 95 : 110) + crawl * 85; an += -sit * 2 + kneel * (side === 'L' ? 0 : 40);
      if (!wk && !sit && !kneel && !crawl && !lie) { const relax = side === 'L' ? 1 : 0; hipP += -relax * 5; kn += relax * 9 + 2; an += -relax * 4; roll += sg * 1.5; }
      Lg.hp.rotation.set(hipP * D, 0, (roll + sg * 2) * D); Lg.kn.rotation.set(kn * D, 0, 0); Lg.an.rotation.set(an * D, 0, 0); }
    // ---- arms: IK to hand targets (in pelvis space), walk swing, gestures
    root.updateMatrixWorld(true);
    for (const side of ['L', 'R']) { const A = this.arm[side]; const key = side; let tgt = blv(P0[key], P1[key], [A.sx * 0.2, -0.27, 0.03]).map(v => v * s);
      if (wk && !(P1.held)) { const p = ph + (side === 'L' ? Math.PI : 0); tgt[2] += Math.sin(p) * 0.16 * s * (o.speed ?? 1); tgt[1] += Math.abs(Math.sin(p)) * 0.03 * s; }
      if (P1.wave && side === 'R') tgt[0] += Math.sin(t * 9) * 0.07 * s;
      if (talk && !P1.held && P1 === POSES3.idle && side === 'R') { tgt[1] += talk.emph * 0.12 * s; tgt[2] += talk.emph * 0.1 * s; }
      const ex = o.handOff && o.handOff[side]; if (ex) for (let i = 0; i < 3; i++) tgt[i] += ex[i];
      const pole = blv(P0['pole' + side], P1['pole' + side], [A.sx * 0.6, -0.2, -1]);
      this.solveArm(A, V(...tgt), V(...pole), shrug);
      const shape = u > 0.5 ? (P1['h' + side] || 'relax') : (P0['h' + side] || 'relax'); if (shape !== A.shape) { A.hand.geometry = handG(shape); A.shape = shape; } }
    for (const k in this.props) { const pr = this.props[k]; pr.obj.visible = (P1.held === k && u > 0.3) || (P0.held === k && u < 0.7) || (o.show && o.show.includes(k)); }
    // ---- head + eyes look-at
    this.lookAt(st.look, o, t, talk);
    // ---- face
    this.applyFace(F, o);
    if (o.tint) this.root.traverse(m => { if (m.isMesh && m.material.color && !m.userData.tinted) {} });
    return this;
  }
  solveArm(A, tgtPel, poleV, shrug) {   // tgt in pelvis space -> world; 2-bone IK; set local quaternions of ua (shoulder) and fa (elbow)
    const pelM = this.pel.matrixWorld; const T = tgtPel.clone().applyMatrix4(pelM); A.sh.position.y = 0.2 * this.s + shrug; A.sh.updateWorldMatrix(true, false);
    const S = new THREE.Vector3().setFromMatrixPosition(A.sh.matrixWorld); const a = A.a, b = A.b; const dv = T.clone().sub(S); let d = dv.length(); const dir = dv.clone().normalize(); d = cl(d, 0.04, a + b - 0.002);
    const pole = poleV.clone().transformDirection(this.pel.matrixWorld); const pp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))); if (pp.lengthSq() < 1e-6) pp.set(0, -1, 0); pp.normalize();
    const cosA = cl((a * a + d * d - b * b) / (2 * a * d), -1, 1); const sinA = Math.sqrt(1 - cosA * cosA); const E = S.clone().add(dir.clone().multiplyScalar(a * cosA)).add(pp.clone().multiplyScalar(a * sinA)); const Tw = S.clone().add(dir.multiplyScalar(d));
    const basis = (yUp, bend) => { const y = yUp.clone().normalize(); let x = bend.clone(); x.sub(y.clone().multiplyScalar(x.dot(y))).normalize(); const z = new THREE.Vector3().crossVectors(x, y); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
    const bendAxis = new THREE.Vector3().crossVectors(E.clone().sub(S), Tw.clone().sub(E)); if (bendAxis.lengthSq() < 1e-8) bendAxis.copy(pp).cross(dir).normalize(); else bendAxis.normalize();
    const qU = basis(S.clone().sub(E), A.sx > 0 ? bendAxis : bendAxis.clone().negate()), qF = basis(E.clone().sub(Tw), A.sx > 0 ? bendAxis : bendAxis.clone().negate());
    const parentQ = new THREE.Quaternion(); A.sh.getWorldQuaternion(parentQ); A.ua.quaternion.copy(parentQ.clone().invert().multiply(qU)); A.ua.updateWorldMatrix(false, false);
    const pq2 = new THREE.Quaternion(); A.el.getWorldQuaternion(pq2); A.fa.quaternion.copy(pq2.invert().multiply(qF));
    A.wr.rotation.set(0, A.sx * -1.35, 0);
  }
  lookAt(look, o, t, talk) {
    let target = null; const cam = o.camera; if (look === 'cam' && cam) target = cam.position.clone(); else if (look && look.isVector3) target = look.clone(); else if (Array.isArray(look)) target = V(...look); else if (o.lookAt) target = o.lookAt.clone();
    this.neck.rotation.set(0, 0, 0); this.head.rotation.set(0, 0, 0); this.head.updateWorldMatrix(true, false);
    let yaw = 0, pitch = 0; if (target) { const hp = new THREE.Vector3().setFromMatrixPosition(this.head.matrixWorld); const loc = target.clone().sub(hp); const inv = new THREE.Quaternion(); this.neck.parent.getWorldQuaternion(inv); loc.applyQuaternion(inv.invert());
      yaw = cl(Math.atan2(loc.x, loc.z), -1.2, 1.2); pitch = cl(-Math.atan2(loc.y, Math.hypot(loc.x, loc.z)), -0.55, 0.6); }
    const sac = this.saccade(t); const nod = talk ? -talk.emph * 0.12 : 0; const idle = Math.sin(t * 0.7 + this.seed) * 0.03;
    this.neck.rotation.set(pitch * 0.35, yaw * 0.35, 0); this.head.rotation.set(pitch * 0.55 + nod, yaw * 0.6 + idle, Math.sin(t * 0.5 + this.seed * 2) * 0.025);
    // eyes: the remainder of the gaze in head space + saccades
    this.head.updateWorldMatrix(true, true); for (const e of this.eyes) { let ey = 0, ep = 0; if (target) { const wp = new THREE.Vector3().setFromMatrixPosition(e.eg.matrixWorld); const lc = target.clone().sub(wp); const iq = new THREE.Quaternion(); e.eg.getWorldQuaternion(iq); lc.applyQuaternion(iq.invert()); ey = cl(Math.atan2(lc.x, lc.z), -0.45, 0.45); ep = cl(-Math.atan2(lc.y, Math.hypot(lc.x, lc.z)), -0.3, 0.3); }
      e.ball.rotation.set(ep + sac[1], ey + sac[0], 0); }
  }
  saccade(t) { const k = Math.floor(t * 1.7 + this.seed); const r = rng(k * 131 + this.seed * 17); return [(r() - 0.5) * 0.09, (r() - 0.5) * 0.05]; }
  applyFace(F, o) {
    // lids: open angle (upper lid edge from top), closed at ~96°
    const upOpen = cl(1 - F.lid, -0.6, 1), lowRaise = cl(F.low, 0, 1);
    for (const e of this.eyes) { const sq = (F.smirk > 0 && e.sx > 0 ? F.smirk * 0.25 : 0); e.ul.rotation.x = -(upOpen * 37 + Math.max(0, -F.lid) * 12 - sq * 30) * D + F.browDown * 0.06; e.ll.rotation.x = (28 - lowRaise * 20 - (F.lid > 0.9 ? 8 : 0)) * D;
      e.ul.rotation.z = e.sx * (F.browIn * 0.06 - F.browDown * 0.08); }
    // brows (rebuild tube only when the shape changes visibly)
    for (const [i, sx] of [[0, -1], [1, 1]]) { const asym = F.smirk * (sx > 0 ? 0.004 : -0.001); const p = { inY: 0.034 + F.browIn * 0.009 - F.browDown * 0.008 + asym, outY: 0.036 + F.browOut * 0.008 - F.browDown * 0.002 + F.browIn * 0.001 - F.browIn * F.browIn * 0.004 + asym, midY: 0.004 + F.browOut * 0.002, inX: -F.browDown * 0.004 };
      const key = [p.inY, p.outY, p.midY, p.inX].map(v => v.toFixed(4)).join(); if (key !== this.browKey[i]) { if (this.brows[i]) { this.brows[i].geometry.dispose(); this.brows[i].geometry = browGeo(sx, p); } else { this.brows[i] = mesh(browGeo(sx, p), this.browM, false); this.headG.add(this.brows[i]); } this.browKey[i] = key; } }
    // jaw + cheeks morphs
    const jaw = cl(F.open, 0, 1) * 0.95; this.headMesh.morphTargetInfluences[0] = jaw; this.headMesh.morphTargetInfluences[1] = cl(F.cheek + F.smile * 0.3, 0, 1); this.mouthMesh.morphTargetInfluences[0] = jaw;
    // flush
    this.drawMouth(F); this.buildLips(F, jaw * 15 * D);
  }
  mouthShape(F) {   // head-space mouth geometry shared by the lips and the drawn interior
    const hw = 0.0215 * (1 + F.wide * 0.22 - F.pucker * 0.38 + F.smile * 0.12 - F.press * 0.05); const lift = 0.0048 * F.smile - 0.0042 * F.frown; const sm2 = F.smirk * 0.0032;
    const op = cl(F.open, 0, 1); const yU = MOUTH.y + 0.0011 + op * 0.0025 + F.pucker * 0.0012, yL = MOUTH.y - 0.0011 - op * 0.0035 - F.pucker * 0.0015 - F.wide * F.teeth * 0.0012;
    const cL = [-hw, MOUTH.y + lift - sm2 * 0.3], cR = [hw, MOUTH.y + lift + sm2]; return { hw, cL, cR, yU, yL, op, pk: F.pucker };
  }
  drawMouth(F) {
    const key = FKEYS.map(k => F[k].toFixed(2)).join(); if (key === this.mouthKey) return; this.mouthKey = key;
    const M = this.mouthShape(F); const c = this.mouthCv, g = c.getContext('2d'), W = c.width, Hh = c.height; g.clearRect(0, 0, W, Hh);
    const X = x => (x - MOUTH.x0) / (MOUTH.x1 - MOUTH.x0) * W, Y = y => (MOUTH.y1 - y) / (MOUTH.y1 - MOUTH.y0) * Hh;
    const cL = [X(M.cL[0]), Y(M.cL[1])], cR = [X(M.cR[0]), Y(M.cR[1])], cx = X(0); const upIn = Y(M.yU), loIn = Y(M.yL); const hw = (cR[0] - cL[0]) / 2;
    if (loIn - upIn > 1 || F.teeth > 0.3) { g.save(); g.beginPath(); g.moveTo(...cL); g.quadraticCurveTo(cx, upIn - (loIn - upIn) * 0.15, ...cR); g.quadraticCurveTo(cx, loIn + (loIn - upIn) * 0.3, ...cL); g.closePath();
      const ig = g.createLinearGradient(0, upIn, 0, loIn + 30); ig.addColorStop(0, '#2a0a0e'); ig.addColorStop(1, '#4a161a'); g.fillStyle = ig; g.fill(); g.clip();
      if (F.teeth > 0.05 || M.op > 0.12) { const th = 14 * (0.55 + 0.45 * Math.max(F.teeth, M.op)); g.fillStyle = '#efe9dc'; g.beginPath(); g.ellipse(cx, upIn + 1, hw * 0.78, th, 0, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(80,60,50,0.18)'; for (let i = -3; i <= 3; i++) g.fillRect(cx + i * hw * 0.2, upIn, 1.4, th);
        if (M.op > 0.25 || F.teeth > 0.7) { g.fillStyle = '#e4dccf'; g.beginPath(); g.ellipse(cx, loIn + 30 * M.op, hw * 0.6, 9, 0, Math.PI, 0); g.fill(); } }
      if (F.tongue > 0.1 || M.op > 0.4) { g.fillStyle = '#b04e58'; g.beginPath(); g.ellipse(cx, loIn + 22 * M.op + 6, hw * 0.5, 16 + 8 * F.tongue, 0, 0, 7); g.fill(); }
      g.restore(); }
    // soft creases: smile folds, corner shadows, chin crease
    g.lineCap = 'round'; if (F.smile + F.cheek > 0.45) { g.strokeStyle = `rgba(95,52,42,${0.1 + 0.22 * cl(F.smile + F.cheek - 0.45, 0, 1)})`; g.lineWidth = 4; for (const sgn of [-1, 1]) { g.beginPath(); g.moveTo(cx + sgn * hw * 0.95, 4); g.quadraticCurveTo(cx + sgn * (hw + 34), Y(MOUTH.y + 0.006), cx + sgn * (hw + 20), Y(MOUTH.y - 0.012)); g.stroke(); } }
    g.strokeStyle = 'rgba(90,45,40,0.35)'; g.lineWidth = 3; for (const [p, sgn] of [[cL, -1], [cR, 1]]) { g.beginPath(); g.moveTo(p[0] - sgn * 2, p[1]); g.quadraticCurveTo(p[0] + sgn * 7, p[1] - (F.smile > F.frown ? 5 : -7), p[0] + sgn * 6, p[1] - (F.smile > F.frown ? 11 : -12)); g.stroke(); }
    if (F.frown > 0.35 || F.press > 0.5 || F.pucker > 0.6) { g.strokeStyle = 'rgba(95,52,42,0.2)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 24, Hh - 30); g.quadraticCurveTo(cx, Hh - 38, cx + 24, Hh - 30); g.stroke(); }
    this.mouthTex.needsUpdate = true;
  }
  buildLips(F, jawA) {
    const M = this.mouthShape(F); const key = [M.hw, M.cL[1], M.cR[1], M.yU, M.yL, F.press, F.pucker, F.bite, jawA].map(v => v.toFixed(4)).join(); if (key === this.lipKey) return; this.lipKey = key;
    const zf = (x, y, push = 0) => surfZ(x, y) + 0.0022 * Math.exp(-(((y - MOUTH.y) / 0.01) ** 2)) * Math.exp(-((x / 0.028) ** 2)) + push;
    const pk = M.pk * 0.0045, th = 1 - F.press * 0.55;
    const up = [V(M.cL[0], M.cL[1], zf(M.cL[0], M.cL[1]) - 0.0006), V(-M.hw * 0.55, M.yU + 0.0032 * th, zf(-M.hw * 0.55, M.yU) + pk * 0.7 + 0.0012), V(0, M.yU + 0.0026 * th, zf(0, M.yU) + pk + 0.0016), V(M.hw * 0.55, M.yU + 0.0032 * th, zf(M.hw * 0.55, M.yU) + pk * 0.7 + 0.0012), V(M.cR[0], M.cR[1], zf(M.cR[0], M.cR[1]) - 0.0006)];
    const bite = F.bite; const lo = [V(M.cL[0], M.cL[1], zf(M.cL[0], M.cL[1]) - 0.0006), V(-M.hw * 0.5, M.yL - 0.0036 * th + bite * 0.002, zf(-M.hw * 0.5, M.yL) + pk * 0.7 + 0.0014 - bite * 0.003), V(0, M.yL - 0.0042 * th + bite * 0.002, zf(0, M.yL) + pk + 0.0018 - bite * 0.003), V(M.hw * 0.5, M.yL - 0.0036 * th + bite * 0.002, zf(M.hw * 0.5, M.yL) + pk * 0.7 + 0.0014 - bite * 0.003), V(M.cR[0], M.cR[1], zf(M.cR[0], M.cR[1]) - 0.0006)]
      .map(p => { const [x, y, z] = jawMove(p.x, p.y, p.z, jawA); return V(x, y, z); });
    const gU = lipGeo(up, 0.0011, 0.0034 * (0.55 + 0.45 * th) + pk * 0.25), gL = lipGeo(lo, 0.0012, 0.0043 * (0.55 + 0.45 * th) + pk * 0.25);
    for (const [i, gg] of [[0, gU], [1, gL]]) { if (this.lips[i]) { this.lips[i].geometry.dispose(); this.lips[i].geometry = gg; } else { this.lips[i] = mesh(gg, this.lipM, false); this.headG.add(this.lips[i]); } }
  }
}
// ----------------------------------------------------------------------------------------------- props characters hold
export function makeProp(kind) {
  const g = new THREE.Group(); const wood = cloth('#8a5a32', 0.6), steel = metalMat('#b8bcc4'), gold = mat('gold', () => new THREE.MeshPhysicalMaterial({ color: lin('#f0b830'), roughness: 0.3, metalness: 1, clearcoat: 0.4 }));
  const m = (geo, mt, x = 0, y = 0, z = 0) => { const o = mesh(geo, mt); o.position.set(x, y, z); g.add(o); return o; };
  if (kind === 'mop') { m(new THREE.CylinderGeometry(0.014, 0.014, 1.35, 10), wood, 0, -0.2, 0); const head = m(new THREE.CylinderGeometry(0.07, 0.11, 0.16, 14), cloth('#d8d0bc', 1), 0, -0.95, 0); }
  if (kind === 'gavel') { m(new THREE.CylinderGeometry(0.012, 0.014, 0.24, 10), wood, 0, -0.06, 0.05).rotation.x = Math.PI / 2; m(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 16).rotateZ(Math.PI / 2), wood, 0, -0.06, 0.17); }
  if (kind === 'flash') { m(new THREE.CylinderGeometry(0.022, 0.018, 0.2, 14).rotateX(Math.PI / 2), darkMat, 0, -0.06, 0.06); m(new THREE.CircleGeometry(0.02, 16), mat('flashLens', () => new THREE.MeshStandardMaterial({ color: lin('#fff4c8'), emissive: lin('#fff4c8'), emissiveIntensity: 2.2 })), 0, -0.06, 0.161); }
  if (kind === 'spoon') { m(new THREE.CylinderGeometry(0.004, 0.005, 0.15, 6).rotateX(Math.PI / 2), steel, 0, -0.07, 0.05); const b = m(new THREE.SphereGeometry(0.018, 12, 8), steel, 0, -0.07, 0.13); b.scale.set(1, 0.4, 1.4); }
  if (kind === 'cup') { m(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 16), mat('mug', () => new THREE.MeshStandardMaterial({ color: lin('#f2ede4'), roughness: 0.4 })), 0, -0.07, 0.05); }
  if (kind === 'bag') { m(new RoundedBoxGeometry(0.22, 0.3, 0.13, 2, 0.02), cloth('#c8a070', 0.95), 0, -0.2, 0.06); }
  if (kind === 'paper') { const p = m(new THREE.PlaneGeometry(0.42, 0.3), mat('news', () => new THREE.MeshStandardMaterial({ color: lin('#ece6d8'), roughness: 0.95, side: THREE.DoubleSide })), 0.17, -0.05, 0.1); p.rotation.y = Math.PI; }
  if (kind === 'gold') { m(new RoundedBoxGeometry(0.17, 0.05, 0.08, 2, 0.008), gold, 0.14, -0.06, 0.08); }
  if (kind === 'hammer') { m(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), wood, 0, -0.05, 0.08).rotation.x = Math.PI / 2; m(new RoundedBoxGeometry(0.12, 0.035, 0.035, 2, 0.006), steel, 0, -0.05, 0.22); }
  g.traverse(o => { if (o.isMesh) o.userData.outlineParameters = { visible: false }; });
  return g;
}
