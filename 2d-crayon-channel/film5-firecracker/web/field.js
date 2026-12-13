// THE OIL FIELD, 1913 (California desert) - one connected world (metres, +y up).
// W1 = the hero well (burns, gets blown out) at the origin on a slight rise; the field slopes down to +x/+z toward W2 and the tanks.
// Camp (wagons, tents, office, water tank) to the south-west; the steam crane west of W1; hills with derricks to the north and west.
import * as THREE from 'three';
import { scene } from '/web/world.js';
import { Kit, V } from '/web/kit.js';

const lin = h => new THREE.Color(h);
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const R = rng(1913);
const matte = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });
const inked = (c, o = {}) => { const m = matte(c, o); m.userData.ink = true; return m; };
export const M = {
  wood: inked('#7a5232'), woodD: inked('#4e3420'), woodL: inked('#a07446'), oily: inked('#3a2a1e'), plank: inked('#8a6038'),
  iron: inked('#3a3a40', { roughness: 0.6, metalness: 0.3 }), steel: inked('#55565e', { roughness: 0.5, metalness: 0.4 }), brass: inked('#d8a030', { roughness: 0.4, metalness: 0.6 }),
  canvas: inked('#e8d8b4'), canvasD: inked('#c8b088'), tent: inked('#d8c8a0'), red: inked('#b8322a'), redD: inked('#8a2420'), white: inked('#ece2cc'), roof: inked('#8a4a32'),
  tank: inked('#5a3e2a'), tankTop: inked('#3a2a20'), black: inked('#1e1814'), green: inked('#6a7a3a'), greenD: inked('#4a5a2a'), rope: inked('#c8a870'),
  pink: inked('#f07aa0'), pinkL: inked('#fbd2e0'), cream: inked('#f4ead0'), gold: inked('#e0a828', { roughness: 0.5, metalness: 0.3 }), mission: inked('#efe2c8'), missionR: inked('#b8603a'),
  sign: inked('#efe0bc'), sump: new THREE.MeshStandardMaterial({ color: '#120c08', roughness: 0.12, metalness: 0.2 }),
};
// ---------------------------------------------------------------- ground
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const noise2 = (x, z) => Math.sin(x * 0.013 + 1.7) * Math.cos(z * 0.011 - 0.4) * 0.5 + Math.sin(x * 0.031 + z * 0.027) * 0.3 + Math.sin(x * 0.071 - z * 0.059 + 2.1) * 0.2;
export const W1 = V(0, 0, 0), W2 = V(34, 0, 22), W0 = V(-34, 0, -30);   // hero well, the next well downhill, Gus's torpedo well
export const CAMP = V(-62, 0, 52), TANKS = V(86, 0, 52), CRANE = V(-21, 0, -5), CANDLE = V(55, 0, -60), KUWAIT = V(230, 0, 40);
export function ground(x, z) {
  let h = -0.042 * (x * 0.72 + z * 0.62);                                     // the field runs downhill to +x/+z
  h += 0.7 * noise2(x, z);
  h += 34 * sstep(-70, -190, z) * (0.7 + 0.3 * Math.sin(x * 0.02)) + 26 * sstep(-90, -200, x) * (0.8 + 0.2 * Math.sin(z * 0.03));   // hills N and W
  h += 10 * Math.exp(-((x - 55) ** 2 + (z + 60) ** 2) / (34 * 34));            // the little hill with the mission church (candle gag)
  const flat = (cx, cz, r, y) => { const k = sstep(r * 1.4, r, Math.hypot(x - cx, z - cz)); h = h * (1 - k) + y * k; };
  flat(0, 0, 10, 0.25); flat(W2.x, W2.z, 7, -2.3); flat(W0.x, W0.z, 7, 2.2); flat(CAMP.x, CAMP.z, 26, -0.2); flat(TANKS.x, TANKS.z, 30, -4.8);
  // "Kuwait 1991": a dead-flat plain east of the tanks
  const kw = sstep(150, 175, x); h = h * (1 - kw) + kw * (-6.5 + 0.25 * noise2(x * 2, z * 2));
  return h;
}
const groundV = (x, z, dy = 0) => V(x, ground(x, z) + dy, z);
export { groundV };
function terrain(size, seg, ox, oz, drop) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  const soil = lin('#c08a58'), soilD = lin('#a87446'), hill = lin('#b0784a'), rock = lin('#9a6440'), oil = lin('#4a3424'), kw = lin('#d6b07a');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + ox, z = p.getZ(i) + oz; let y = ground(x, z); if (drop && Math.abs(x - 40) < 296 && Math.abs(z) < 296) y -= 3; p.setXYZ(i, x, y, z);
    const n = noise2(x * 2.7, z * 2.7); c.copy(soil).lerp(soilD, 0.45 + 0.35 * n);
    if (y > 6) c.lerp(hill, sstep(6, 20, y)); if (y > 20) c.lerp(rock, sstep(20, 40, y) * 0.6);
    // oil-soaked dirt around every derrick
    for (const d of DSPOTS) { const r = Math.hypot(x - d[0], z - d[1]); if (r < 9) c.lerp(oil, 0.55 * sstep(9, 3, r) * (0.75 + 0.25 * n)); }
    if (x > 150) c.lerp(kw, sstep(150, 175, x));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97 })); m.receiveShadow = true; m.userData.outlineParameters = { visible: false }; return m;
}
export const GRP = { world: new THREE.Group(), field: new THREE.Group(), candle: new THREE.Group(), kuwait: new THREE.Group() };
scene.add(GRP.world); GRP.world.add(GRP.field, GRP.candle, GRP.kuwait);
// derrick spots: a loose grid over the field and up the hills (kept clear of the hero areas)
export const DSPOTS = [];
const segD = (x, z) => { const ax = -24, az = 34, bx = 55, bz = -60, dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - u * dx, z - az - u * dz); };   // keep the sightline from the hook camera to the candle gag clear
{ const keep = (x, z) => Math.hypot(x - W1.x, z - W1.z) > 22 && Math.hypot(x - W2.x, z - W2.z) > 14 && Math.hypot(x - CAMP.x, z - CAMP.z) > 40 && Math.hypot(x - TANKS.x, z - TANKS.z) > 38 && Math.hypot(x - CRANE.x, z - CRANE.z) > 18 && Math.hypot(x - CANDLE.x, z - CANDLE.z) > 42 && x < 140 && segD(x, z) > 14 && Math.hypot(x - 6, z - 28) > 9;
  for (let gx = -170; gx <= 130; gx += 26) for (let gz = -230; gz <= 110; gz += 26) { const x = gx + (R() - 0.5) * 12, z = gz + (R() - 0.5) * 12; if (keep(x, z) && R() < 0.72) DSPOTS.push([x, z, (R() - 0.5) * 0.5]); }
  DSPOTS.push([W2.x, W2.z, 0.2], [W0.x, W0.z, -0.1]); }
GRP.world.add(terrain(620, 310, 20, -20, true)); GRP.world.add(terrain(4000, 80, 0, 0, false)); GRP.world.children[GRP.world.children.length - 1].position.y = -3;
// far mountains: long, low, irregular ridges (jittered faceted domes, not pyramids)
{ const mats = [inked('#9a6a50'), inked('#8a5a48'), inked('#a8785a')], g = new THREE.Group();
  for (let i = 0; i < 22; i++) { const a = -Math.PI * 0.95 + i / 21 * Math.PI * 1.6, r = 950 + R() * 450, x = Math.cos(a) * r, z = Math.sin(a) * r - 100, h = 70 + R() * 130, w = 260 + R() * 260;
    const geo = new THREE.SphereGeometry(1, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2); const p = geo.attributes.position; for (let v = 0; v < p.count; v++) { const yy = p.getY(v); p.setXYZ(v, p.getX(v) * (1 + 0.25 * Math.sin(v * 2.3)), yy * (0.75 + 0.5 * Math.abs(Math.sin(v * 1.7 + i))), p.getZ(v) * (1 + 0.25 * Math.cos(v * 1.9))); }
    geo.scale(w, h, w * (0.35 + R() * 0.3)); geo.rotateY(a + Math.PI / 2); const ng = geo.toNonIndexed(); ng.computeVertexNormals(); const m = new THREE.Mesh(ng, mats[i % 3].clone()); m.material.flatShading = true; m.position.set(x, -25, z); m.userData.outlineParameters = { visible: false }; g.add(m); }
  GRP.world.add(g); }
// ---------------------------------------------------------------- the wooden derrick (tapered timber tower, crown block, rig floor, engine shed, walking beam)
const H_D = 24;
export function derrickKit(k, x, z, rot, o = {}) {
  const y0 = ground(x, z), b = 3.1, t = 0.75, H = o.h || H_D, wd = o.mat || M.wood;
  const P = (sx, sz, y) => { const s = b + (t - b) * (y / H), c = Math.cos(rot), sn = Math.sin(rot), lx = sx * s, lz = sz * s; return V(x + lx * c - lz * sn, y0 + y, z + lx * sn + lz * c); };
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.beam(P(sx, sz, 0), P(sx, sz, H), 0.24, 0.24, o.legMat || wd, 0.03);
  const lv = []; for (let y = 2.4; y < H - 0.5; y += 2.6) lv.push(y);
  for (const y of lv) { const C = [P(-1, -1, y), P(1, -1, y), P(1, 1, y), P(-1, 1, y)]; for (let i = 0; i < 4; i++) k.beam(C[i], C[(i + 1) % 4], 0.13, 0.13, wd, 0.02); }
  for (let i = 0; i < lv.length - 1; i++) { const a = lv[i], c = lv[i + 1]; for (const [s0, s1] of [[[-1, -1], [1, -1]], [[1, 1], [-1, 1]]]) k.beam(P(...s0, a), P(...s1, c), 0.09, 0.09, wd, 0.015); }
  k.box(2.0, 0.6, 2.0, M.woodD, x, y0 + H + 0.3, z, [0, rot, 0], 0.05); k.box(0.3, 1.2, 0.3, M.woodD, x, y0 + H + 1.0, z, [0, rot, 0], 0.04);   // crown block + pulley post
  k.box(7.0, 0.35, 7.0, M.plank, x, y0 + 0.9, z, [0, rot, 0], 0.04);                                                                        // rig floor
  if (!o.bare) { const ex = x + Math.cos(rot) * 7.5, ez = z + Math.sin(rot) * 7.5;                                                         // engine shed + walking beam
    k.box(4.2, 3.0, 3.6, M.woodL, ex, ground(ex, ez) + 1.5, ez, [0, rot, 0], 0.05); k.box(4.6, 0.25, 4.0, M.roof, ex, ground(ex, ez) + 3.1, ez, [0, rot, 0.06], 0.04);
    const sx = x + Math.cos(rot) * 3.9, sz = z + Math.sin(rot) * 3.9; k.box(0.4, 3.4, 0.4, M.woodD, sx, y0 + 1.7, sz, [0, rot, 0], 0.03);
    k.beam(V(sx - Math.cos(rot) * 3.2, y0 + 3.3, sz - Math.sin(rot) * 3.2), V(sx + Math.cos(rot) * 2.6, y0 + 3.7, sz + Math.sin(rot) * 2.6), 0.3, 0.36, M.woodD, 0.04); }
  if (o.pipe !== false) k.cylY(0.22, 0.22, 1.2, M.iron, x, y0 + 0.6, z, 10);
}
// all the background derricks in one merged build
{ const k = new Kit(); for (const [x, z, r] of DSPOTS) { if ((x === W2.x && z === W2.z) || (x === W0.x && z === W0.z)) continue; derrickKit(k, x, z, r, { h: 21 + (Math.abs(x * 7 + z * 3) % 7) }); }
  const g = new THREE.Group(); k.build(g, { thick: 0.0018 }); GRP.field.add(g);
  // little oil sumps (glossy black pools) beside some derricks
  for (let i = 0; i < DSPOTS.length; i += 3) { const [x, z] = DSPOTS[i]; if ([W1, W2, W0].some(w => Math.hypot(x + 4.5 - w.x, z - 3 - w.z) < 12)) continue; const m = new THREE.Mesh(new THREE.CircleGeometry(2.2 + (i % 4) * 0.5, 24), M.sump); m.rotation.x = -Math.PI / 2; m.position.set(x + 4.5, ground(x + 4.5, z - 3) + 0.06, z - 3); GRP.field.add(m); } }
// hero derricks (separate groups so they can burn, char and collapse)
function heroDerrick(p, rot, o = {}) { const g = new THREE.Group(); const k = new Kit(); derrickKit(k, p.x, p.z, rot, o); k.build(g, { thick: 0.0022 }); GRP.field.add(g); return g; }
export const D1 = heroDerrick(W1, 0.1, { bare: true, pipe: false }), D2 = heroDerrick(W2, 0.2), D0 = heroDerrick(W0, Math.PI - 0.1);
W1.y = ground(W1.x, W1.z); W2.y = ground(W2.x, W2.z); W0.y = ground(W0.x, W0.z);
// W1's wellhead: casing pipe + flange + valve (glows red when hot)
export const PIPE_M = new THREE.MeshStandardMaterial({ color: '#3a3a40', roughness: 0.55, metalness: 0.4, emissive: '#ff3a10', emissiveIntensity: 0 }); PIPE_M.userData.ink = true;
export const WELLHEAD = new THREE.Group(); WELLHEAD.position.copy(W1); GRP.field.add(WELLHEAD);
{ const k = new Kit(); k.cylY(0.32, 0.36, 2.2, PIPE_M, 0, 1.1, 0, 16); k.cylY(0.55, 0.55, 0.2, PIPE_M, 0, 1.6, 0, 16); k.cylY(0.42, 0.42, 0.3, PIPE_M, 0, 2.3, 0, 16); k.build(WELLHEAD); }
export const WELLTOP = V(W1.x, W1.y + 2.45, W1.z);
// burnt ground ring around W1 (appears with the fire)
export const SCORCH = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshStandardMaterial({ color: '#241812', roughness: 1, transparent: true, opacity: 0.85 }));
SCORCH.rotation.x = -Math.PI / 2; SCORCH.position.set(W1.x, W1.y + 0.04, W1.z); SCORCH.visible = false; GRP.field.add(SCORCH);
// ---------------------------------------------------------------- camp: wagons, tents, field office, water tank, barrels
const WAGON_END = new THREE.MeshStandardMaterial({ color: '#b8a582', roughness: 0.95, side: THREE.DoubleSide });
export const CAMPG = new THREE.Group(); GRP.field.add(CAMPG);
{ const k = new Kit();
  const wagon = (x, z, r, cov = true) => { const y = ground(x, z), c = Math.cos(r), s = Math.sin(r), at = (lx, lz) => [x + lx * c - lz * s, lz * c + lx * s + z];
    k.box(4.2, 0.9, 1.9, M.wood, x, y + 1.25, z, [0, -r, 0], 0.06); for (const [lx, lz] of [[-1.4, 1.05], [1.4, 1.05], [-1.4, -1.05], [1.4, -1.05]]) { const [wx, wz] = at(lx, lz); k.add(new THREE.TorusGeometry(0.62, 0.07, 6, 16), M.woodD, [wx, y + 0.65, wz], [0, -r, 0]); k.add(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 8), M.woodD, [wx, y + 0.65, wz], [Math.PI / 2, -r, 0]); }
    if (cov) k.add(new THREE.CylinderGeometry(1.05, 1.05, 3.8, 16, 1, true, 0, Math.PI), M.canvas, [x, y + 1.7, z], [0, -r, Math.PI / 2]);
    if (cov) for (const e of [-1.88, 1.88]) { const [cx, cz] = at(e, 0); k.add(new THREE.CircleGeometry(1.04, 16, 0, Math.PI), WAGON_END, [cx, y + 1.7, cz], [0, -r + Math.PI / 2, 0]); }
    const [tx, tz] = at(2.9, 0); k.beam(V(at(2.1, 0)[0], y + 0.9, at(2.1, 0)[1]), V(tx, y + 0.5, tz), 0.08, 0.08, M.woodD, 0.02); };
  wagon(CAMP.x + 8, CAMP.z - 6, 0.3); wagon(CAMP.x + 2, CAMP.z + 7, -0.5); wagon(CAMP.x - 9, CAMP.z - 2, 1.4, false); wagon(CAMP.x + 14, CAMP.z + 4, 0.9);
  const tent = (x, z, r) => { const y = ground(x, z); const g = new THREE.CylinderGeometry(2.0, 2.0, 4.2, 3, 1); k.add(g, M.tent, [x, y + 1.0, z], [Math.PI / 2, 0, r]); k.box(0.1, 2.2, 0.1, M.woodD, x, y + 1.1, z, [0, r, 0], 0.02); };
  tent(CAMP.x - 14, CAMP.z + 10, 0.2); tent(CAMP.x - 6, CAMP.z + 16, -0.3); tent(CAMP.x - 20, CAMP.z + 2, 1.2);
  // field office shack with a sign
  { const x = CAMP.x - 4, z = CAMP.z - 14, y = ground(x, z); k.box(7, 3.4, 5, M.woodL, x, y + 1.7, z, [0, 0.2, 0], 0.06); k.box(7.8, 0.3, 5.8, M.roof, x, y + 3.5, z, [0.08, 0.2, 0], 0.05); k.box(1.0, 2.0, 0.1, M.woodD, x + 1.2, y + 1.0, z + 2.53, [0, 0.2, 0], 0.03); k.box(1.0, 0.9, 0.1, M.black, x - 1.8, y + 2.0, z + 2.53, [0, 0.2, 0], 0.02); }
  // water tank on legs + a pump wagon (where the hoses come from)
  { const x = CAMP.x + 24, z = CAMP.z - 22, y = ground(x, z); for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]]) k.box(0.3, 5, 0.3, M.woodD, x + a, y + 2.5, z + b, [0, 0, 0], 0.03); k.cylY(2.4, 2.4, 3.2, M.wood, x, y + 6.6, z, 18); k.cylY(2.6, 2.6, 0.3, M.woodD, x, y + 8.3, z, 18); }
  for (let i = 0; i < 14; i++) { const x = CAMP.x + 18 + (i % 4) * 1.0, z = CAMP.z + 14 + Math.floor(i / 4) * 1.0; k.cylY(0.38, 0.38, 1.1, i % 3 ? M.redD : M.woodD, x, ground(x, z) + 0.55, z, 12); }
  for (let i = 0; i < 6; i++) { const x = CAMP.x - 16 + i * 1.3, z = CAMP.z - 8; k.box(1.1, 0.8, 0.9, M.plank, x, ground(x, z) + 0.4 + (i % 2) * 0.8, z, [0, i * 0.3, 0], 0.04); }
  k.build(CAMPG); }
export const OFFICE = V(CAMP.x - 4, ground(CAMP.x - 4, CAMP.z - 14), CAMP.z - 14);
export const WAGONS = V(CAMP.x + 8, ground(CAMP.x + 8, CAMP.z - 6), CAMP.z - 6);
// ---------------------------------------------------------------- oil tanks (the "tanks are next")
{ const k = new Kit(); for (const [dx, dz] of [[-10, -6], [12, -12], [4, 14]]) { const x = TANKS.x + dx, z = TANKS.z + dz, y = ground(x, z);
    k.cylY(8.5, 8.8, 7.5, M.tank, x, y + 3.75, z, 36); k.add(new THREE.ConeGeometry(9.0, 2.4, 36), M.tankTop, [x, y + 8.7, z]);
    for (let a = 0; a < 3; a++) k.add(new THREE.TorusGeometry(8.85, 0.12, 6, 40), M.iron, [x, y + 1.2 + a * 2.4, z], [Math.PI / 2, 0, 0]); k.box(0.2, 8, 0.6, M.woodD, x + 8.9, y + 4, z, [0, 0, 0.12], 0.02); }
  const g = new THREE.Group(); k.build(g); GRP.field.add(g); }
// ---------------------------------------------------------------- pipeline on trestles from the field to the tanks
{ const k = new Kit(); const pts = [V(6, 0, 6), V(30, 0, 30), V(60, 0, 44), TANKS.clone().add(V(-16, 0, -4))]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.ceil(a.distanceTo(b) / 5);
    for (let j = 0; j < n; j++) { const p = a.clone().lerp(b, j / n), q = a.clone().lerp(b, (j + 1) / n); p.y = ground(p.x, p.z) + 0.9; q.y = ground(q.x, q.z) + 0.9; k.beam(p, q, 0.24, 0.24, M.iron, 0.1); k.box(0.12, 0.9, 1.0, M.woodD, p.x, p.y - 0.45, p.z, [0, Math.atan2(b.x - a.x, b.z - a.z), 0], 0.02); } }
  const g = new THREE.Group(); k.build(g); GRP.field.add(g); }
// ---------------------------------------------------------------- scrub bushes (instanced, no ink)
{ const geo = new THREE.IcosahedronGeometry(0.6, 0); geo.scale(1.3, 0.7, 1.3); const mat = new THREE.MeshStandardMaterial({ color: '#7a7a3a', roughness: 1, flatShading: true }); const N = 900; const im = new THREE.InstancedMesh(geo, mat, N); const m4 = new THREE.Matrix4(); let n = 0;
  for (let i = 0; i < 4000 && n < N; i++) { const x = -260 + R() * 520, z = -300 + R() * 440; if (Math.hypot(x, z) < 30 || DSPOTS.some(d => Math.hypot(x - d[0], z - d[1]) < 6) || Math.hypot(x - CAMP.x, z - CAMP.z) < 28) continue; const s = 0.6 + R() * 1.1; m4.compose(V(x, ground(x, z) + 0.15 * s, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, R() * 6, 0)), V(s, s, s)); im.setMatrixAt(n++, m4); }
  im.count = n; im.castShadow = true; im.userData.outlineParameters = { visible: false }; GRP.world.add(im); }
// ---------------------------------------------------------------- the steam crane + the giant steel cap
export const CRANEG = new THREE.Group(); CRANEG.position.set(CRANE.x, ground(CRANE.x, CRANE.z), CRANE.z); GRP.field.add(CRANEG);
export const BOOM = new THREE.Group(); BOOM.position.set(0, 3.2, 0); CRANEG.add(BOOM);
export const CAP = new THREE.Group(); GRP.field.add(CAP);
export const CAP_M = new THREE.MeshStandardMaterial({ color: '#4a4a52', roughness: 0.5, metalness: 0.45, emissive: '#ff3010', emissiveIntensity: 0 }); CAP_M.userData.ink = true;
export const CABLE = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), M.iron); GRP.field.add(CABLE); CABLE.userData.outlineParameters = { visible: false };
export const BOOM_LEN = 22;
{ const k = new Kit();   // wagon base, boiler + stack, cab, A-frame
  k.box(6.5, 1.2, 3.6, M.woodD, 0, 1.2, 0, [0, 0, 0], 0.06); for (const [a, b] of [[-2.2, 1.9], [2.2, 1.9], [-2.2, -1.9], [2.2, -1.9]]) k.add(new THREE.CylinderGeometry(0.75, 0.75, 0.3, 14), M.iron, [a, 0.75, b], [Math.PI / 2, 0, 0]);
  k.add(new THREE.CylinderGeometry(0.9, 0.9, 3.0, 16), M.iron, [-1.8, 2.6, 0], [0, 0, Math.PI / 2]); k.cylY(0.25, 0.3, 2.6, M.black, -2.9, 4.4, 0, 10);
  k.box(2.4, 2.2, 3.0, M.red, 1.2, 2.9, 0, [0, 0, 0], 0.08); k.box(2.8, 0.2, 3.4, M.roof, 1.2, 4.1, 0, [0, 0, 0], 0.04);
  k.build(CRANEG);
  const b = new Kit(); for (const sz of [-0.55, 0.55]) b.beam(V(0, 0, sz), V(BOOM_LEN, 0, sz * 0.3), 0.26, 0.26, M.wood, 0.04); for (let i = 1; i < 9; i++) { const u = i / 9, x = u * BOOM_LEN; b.beam(V(x, 0, -0.55 + 0.38 * u), V(x + BOOM_LEN / 9, 0, 0.55 - 0.38 * (u + 1 / 9)), 0.08, 0.08, M.woodD, 0.02); }
  b.box(0.6, 0.6, 0.6, M.iron, BOOM_LEN, 0, 0, [0, 0, 0], 0.05); b.build(BOOM);
  const c = new Kit(); c.lathe([[0, 0], [2.9, 0], [3.0, 0.5], [2.6, 2.4], [1.6, 3.6], [0.5, 4.1], [0.3, 4.6], [0, 4.7]], CAP_M, 0, 0, 0, 28); c.torus(3.0, 0.14, CAP_M, [0, 0.3, 0], [Math.PI / 2, 0, 0]); c.build(CAP); }
/** crane pose: swing (rad about y, 0 = boom pointing +x), lift (boom elevation), capY = cap bottom height above ground at the hook, tip (crane tipping 0..1) */
export function setCrane(swing, lift, capDrop, tip = 0) {
  CRANEG.rotation.set(0, swing, -tip * 1.35); BOOM.rotation.set(0, 0, lift); CRANEG.updateMatrixWorld(true);
  const tipP = V(BOOM_LEN, 0, 0).applyMatrix4(BOOM.matrixWorld); return tipP; }
// ---------------------------------------------------------------- candle gag: a birthday candle taller than a church (on the little hill NE of the field)
export const CANDLE_TOP = V(0, 0, 0);
{ const x = CANDLE.x, z = CANDLE.z, y = ground(x, z); const k = new Kit();
  const ch = 52, r = 5.2; k.cylY(r, r, ch, M.pinkL, x, y + ch / 2, z, 32);
  for (let i = 0; i < 9; i++) k.add(new THREE.TorusGeometry(r + 0.05, 0.6, 6, 32), M.pink, [x, y + 3 + i * 5.6, z], [Math.PI / 2 + 0.35, 0, 0]);   // spiral stripes (tilted rings)
  k.cylY(0.35, 0.35, 2.2, M.black, x, y + ch + 1.0, z, 8); k.add(new THREE.CylinderGeometry(r + 1.5, r + 2.4, 1.2, 32), M.cream, [x, y + 0.6, z]);   // wick + icing puddle
  // the little mission church beside it (12 m to the bell)
  const mx = x - 15, mz = z + 9, my = ground(mx, mz); k.box(8, 6, 12, M.mission, mx, my + 3, mz, [0, 0.3, 0], 0.15); k.add(new THREE.CylinderGeometry(0.01, 6.0, 3.0, 4), M.missionR, [mx, my + 7.5, mz], [0, 0.3 + Math.PI / 4, 0]);
  k.box(3.6, 10, 3.6, M.mission, mx - 2.6, my + 5, mz + 7.2, [0, 0.3, 0], 0.12); k.box(2.2, 1.8, 0.3, M.black, mx - 2.6, my + 8.2, mz + 9.1, [0, 0.3, 0], 0.03); k.box(0.25, 2.4, 0.25, M.woodD, mx - 2.6, my + 11.6, mz + 7.2, [0, 0.3, 0], 0.02); k.box(1.4, 0.25, 0.25, M.woodD, mx - 2.6, my + 12.2, mz + 7.2, [0, 0.3, 0], 0.02);
  k.build(GRP.candle); CANDLE_TOP.set(x, y + ch + 2.2, z); }
GRP.candle.visible = false;
// ---------------------------------------------------------------- "Kuwait 1991": a flat plain dotted with well heads (fires come from fire.js)
export const KW_WELLS = [];
{ const k = new Kit(); for (let i = 0; i < 14; i++) { const x = KUWAIT.x - 40 + (i % 5) * 26 + (R() - 0.5) * 10, z = KUWAIT.z - 70 + Math.floor(i / 5) * 48 + (R() - 0.5) * 12, y = ground(x, z); KW_WELLS.push(V(x, y + 1.6, z)); k.cylY(0.35, 0.4, 1.6, M.iron, x, y + 0.8, z, 10); }
  // a red truck of the "Red Adair" crew
  { const x = KUWAIT.x - 47, z = KUWAIT.z - 12, y = ground(x, z); k.box(6, 1.6, 2.4, M.red, x, y + 1.6, z, [0, 0.4, 0], 0.1); k.box(2.2, 1.8, 2.4, M.red, x + 2.6 * Math.cos(0.4), y + 2.5, z - 2.6 * Math.sin(0.4), [0, 0.4, 0], 0.12);
    for (const [a, b] of [[-2, 1.3], [2, 1.3], [-2, -1.3], [2, -1.3]]) k.add(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 14), M.black, [x + a * Math.cos(0.4) + b * Math.sin(0.4), y + 0.55, z - a * Math.sin(0.4) + b * Math.cos(0.4)], [Math.PI / 2, 0.4, 0]); }
  k.build(GRP.kuwait); }
GRP.kuwait.visible = true;
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
