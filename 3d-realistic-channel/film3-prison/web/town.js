// The town: one connected world. A Dutch brick town around a 52x52 m square where four roads meet.
// BEFORE: asphalt crossing (lanes, curbs, sidewalks).  AFTER: one flat herringbone-brick square with a fountain.
// Deep, saturated palette everywhere (sky, grass, brick, paint).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { scene, texSet } from '/web/world.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const LAY = { P: 26, RC: 8.5, CW: 3.4, BK: 1.7, CURB: 0.15, HD: 11, SROAD_END: 60, LOT: { x0: 12, x1: 92, z0: 72, z1: 134 }, STORE: { x0: 24, x1: 100, z0: 136, z1: 160 }, XST: 66, HWY: 232 };
const { P, RC, CW, BK } = LAY;
// ------------------------------------------------------------------ helpers
export const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const cloneT = (t, rx, ry) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c; };
export function texMat(name, tile, o = {}) { const s = texSet(name); const m = new THREE.MeshPhysicalMaterial({ map: cloneT(s.diff, 1 / tile, 1 / tile), normalMap: cloneT(s.nor, 1 / tile, 1 / tile), roughness: o.rough ?? 0.85, metalness: 0, specularIntensity: o.spec ?? 0.3, color: o.color ?? 0xffffff, vertexColors: !!o.vc, ...(o.extra || {}) }); m.normalScale.set(o.ns ?? 0.8, o.ns ?? 0.8); return m; }
const noInk = m => { m.userData.outlineParameters = { visible: false }; return m; };
// scale BoxGeometry uvs so textures tile in metres
function boxUV(geo, w, h, d) { const uv = geo.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); } return geo; }
export function planeUV(w, d, tileU = 1) { const g = new THREE.PlaneGeometry(w, d, Math.min(200, Math.max(1, Math.ceil(w / 18))), Math.min(200, Math.max(1, Math.ceil(d / 18)))); /* small triangles: huge ones lose depth precision (grass poked through roads) */ const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tileU, uv.getY(i) * d / tileU); g.rotateX(-Math.PI / 2); return g; }
// accumulator: geometries per material, with optional per-part vertex colour, merged at the end
export class Acc { constructor() { this.m = new Map(); }
  add(geo, mat, mtx, col) { let g = (geo.index ? geo.toNonIndexed() : geo.clone()); if (mtx) g.applyMatrix4(mtx); const o = new THREE.BufferGeometry(); o.setAttribute('position', g.attributes.position); o.setAttribute('normal', g.attributes.normal);
    o.setAttribute('uv', g.attributes.uv || new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); const c = new THREE.Color(col ?? 0xffffff); const n = g.attributes.position.count; const ca = new Float32Array(n * 3); for (let i = 0; i < n; i++) { ca[i * 3] = c.r; ca[i * 3 + 1] = c.g; ca[i * 3 + 2] = c.b; } o.setAttribute('color', new THREE.BufferAttribute(ca, 3));
    if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(o); return this; }
  build(parent, { shadow = true, ink = false, thick = 0.0022 } = {}) { const out = []; for (const [mat, gs] of this.m) { const mesh = new THREE.Mesh(mergeGeometries(gs), mat); mesh.castShadow = shadow; mesh.receiveShadow = true; mesh.userData.outlineParameters = { visible: ink && mat.userData.ink === true, thickness: thick }; parent.add(mesh); out.push(mesh); } return out; } }
const M4 = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(sx, sy, sz));
const RB = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, Math.min(w, h, d) * 0.3));
const rngA = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
// ------------------------------------------------------------------ deep palette materials
const lin = h => new THREE.Color(h);
export const PAL = { grass: '#3cb82a', grassB: '#7ad83a', brickA: '#ffffff', asphalt: '#3a3a48', bike: '#d8301e', pave: '#d8c8b0', brick: '#ff9a7a' };
export const MATS = {};
function mats() {
  MATS.grass = texMat('sparse_grass', 4, { color: lin('#3c9a26'), rough: 0.95, ns: 0.5 });
  MATS.asphalt = texMat('asphalt_02', 4, { color: lin('#7e7c90'), rough: 0.9 });
  MATS.bike = texMat('asphalt_02', 4, { color: lin('#ff5a40'), rough: 0.85 });
  const paverTex = (base, joint) => { const t = canvasTex(512, 512, (g) => { g.fillStyle = joint; g.fillRect(0, 0, 512, 512); const rr = rngA(4); for (let r = 0; r < 16; r++) for (let c = -1; c < 9; c++) { const x = c * 64 + (r % 2) * 32, y = r * 32; const v = rr(); g.fillStyle = base[Math.floor(v * base.length)]; g.fillRect(x + 2, y + 2, 60, 28); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 2, y + 2, 60, 4); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const pt = paverTex(['#7a6656', '#6e5c4f', '#84705e', '#6a594d', '#786252'], '#40362f'); const s0 = texSet('square_pavers');
  MATS.pave = new THREE.MeshPhysicalMaterial({ specularIntensity: 0.22, map: (() => { const c = pt.clone(); c.repeat.set(1 / 2.2, 1 / 2.2); c.needsUpdate = true; return c; })(), normalMap: (() => { const c = s0.nor.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(1 / 2.2, 1 / 2.2); c.needsUpdate = true; return c; })(), roughness: 0.85 });
  MATS.plaza = texMat('herringbone_brick', 1.3, { color: new THREE.Color().setRGB(2.3, 1.85, 2.3), rough: 0.92, ns: 1.1 }); /* the photo is dark red-brown (lin .077,.041,.021): lift + balance -> warm terracotta, not maroon */
  MATS.brickWall = texMat('red_brick_03', 2.2, { color: 0xffffff, rough: 0.88, vc: true, ns: 0.9 });
  MATS.plaster = texMat('painted_plaster_wall', 3, { color: 0xffffff, rough: 0.8, vc: true, ns: 0.4 });
  MATS.roofClay = texMat('clay_roof_tiles_02', 2.0, { color: lin('#ff8a5a'), rough: 0.7, vc: true });
  MATS.roofGrey = texMat('grey_roof_tiles', 2.0, { color: lin('#8a92b0'), rough: 0.7, vc: true });
  MATS.curb = new THREE.MeshPhysicalMaterial({ color: lin('#8c8782'), roughness: 0.85, specularIntensity: 0.25 });
  MATS.cobble = texMat('cobblestone_floor_01', 2, { color: lin('#d8c0a8'), rough: 0.9 });
  MATS.trim = new THREE.MeshStandardMaterial({ color: lin('#efe4d0'), roughness: 0.6, vertexColors: true }); MATS.trim.userData.ink = true;
  MATS.paint = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.5, specularIntensity: 0.5, vertexColors: true }); MATS.paint.userData.ink = true;
  MATS.glass = new THREE.MeshStandardMaterial({ color: lin('#1a3458'), roughness: 0.18, metalness: 0.3, envMapIntensity: 0.7, emissive: lin('#ffb24a'), emissiveIntensity: 0 });
  MATS.stone = new THREE.MeshStandardMaterial({ color: lin('#f4ead8'), roughness: 0.75, vertexColors: true }); MATS.stone.userData.ink = true;
  MATS.water = new THREE.MeshStandardMaterial({ color: lin('#1aa0ff'), roughness: 0.08, metalness: 0.1, envMapIntensity: 1.8, transparent: true, opacity: 0.92 });
  MATS.dark = new THREE.MeshStandardMaterial({ color: lin('#1a1820'), roughness: 0.6 });
  MATS.flower = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, vertexColors: true, flatShading: true });
}
mats();
export const GRP = { town: new THREE.Group(), before: new THREE.Group(), after: new THREE.Group(), night: new THREE.Group(), far: new THREE.Group() };
for (const g of Object.values(GRP)) scene.add(g);
// ------------------------------------------------------------------ ground: grass, roads, sidewalks, plaza
function ground() {
  const g = new THREE.Mesh(planeUV(3000, 3000, 6), MATS.grass); g.position.y = -0.06; g.receiveShadow = true; noInk(g); GRP.town.add(g);
  const road = (x0, z0, x1, z1, mat, y = 0) => { const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0); const m = new THREE.Mesh(planeUV(w, d, 4), mat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; noInk(m); return m; };
  // town paved base under everything near the roads (sidewalks), roads on top
  const arms = [[-P - 140, -P, 'x'], [P, P + 140, 'x'], [-P - 140, -P, 'z'], [P, LAY.SROAD_END + 300, 'z']];
  for (const [a, b, ax] of arms) {
    for (const s of [-1, 1]) { const i0 = s * (CW + BK), i1 = s * RC; const sw = ax === 'x' ? road(a, Math.min(i0, i1), b, Math.max(i0, i1), MATS.pave, 0.15) : road(Math.min(i0, i1), a, Math.max(i0, i1), b, MATS.pave, 0.15); GRP.town.add(sw); }   // sidewalks only beside the road, never over it
    const cw = ax === 'x' ? road(a, -CW, b, CW, MATS.asphalt, 0.005) : road(-CW, a, CW, b, MATS.asphalt, 0.005); GRP.town.add(cw);
    for (const s of [-1, 1]) { const bk = ax === 'x' ? road(a, s > 0 ? CW : -CW - BK, b, s > 0 ? CW + BK : -CW, MATS.bike, 0.006) : road(s > 0 ? CW : -CW - BK, a, s > 0 ? CW + BK : -CW, b, MATS.bike, 0.006); GRP.town.add(bk);
      // curb faces (vertical strips) between bike lane and raised sidewalk
      const cg = boxUV(new THREE.BoxGeometry(ax === 'x' ? b - a : 0.18, 0.16, ax === 'x' ? 0.18 : b - a), ax === 'x' ? b - a : 0.18, 0.16, ax === 'x' ? 0.18 : b - a); const cm = new THREE.Mesh(cg, MATS.curb); cm.position.set(ax === 'x' ? (a + b) / 2 : s * (CW + BK + 0.09), 0.075, ax === 'x' ? s * (CW + BK + 0.09) : (a + b) / 2); cm.receiveShadow = true; noInk(cm); GRP.town.add(cm); } }
  // side street + supermarket access + highway
  GRP.town.add(road(-120, LAY.XST - CW, 120, LAY.XST + CW, MATS.asphalt, 0.006)); GRP.town.add(road(-120, LAY.XST - CW - 2.4, 120, LAY.XST - CW, MATS.pave, 0.12)); GRP.town.add(road(-120, LAY.XST + CW, LAY.LOT.x0 - 1, LAY.XST + CW + 2.4, MATS.pave, 0.12));
}
ground();
// plaza BEFORE: asphalt plus, raised corner pavements with curbs (curbs can sink to 0)
export const BEFORE = { curbs: [], corners: [] };
function plazaBefore() {
  const asph = new THREE.Mesh(planeUV(2 * P, 2 * CW + 2 * BK, 4), MATS.asphalt); asph.position.set(0, 0.006, 0); noInk(asph); asph.receiveShadow = true; GRP.before.add(asph);
  const asph2 = new THREE.Mesh(planeUV(2 * CW + 2 * BK, 2 * P, 4), MATS.asphalt); asph2.position.set(0, 0.0065, 0); noInk(asph2); asph2.receiveShadow = true; GRP.before.add(asph2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = new THREE.Group(); c.position.set(sx * (CW + BK + (P - CW - BK) / 2), 0, sz * (CW + BK + (P - CW - BK) / 2)); const w = P - CW - BK;
    const top = new THREE.Mesh(planeUV(w, w, 2.2), MATS.pave); top.position.y = 0.162; /* above the curb slab top (0.15): was z-fighting -> pale patches */ top.receiveShadow = true; noInk(top); c.add(top);
    const curb = new THREE.Mesh(boxUV(new THREE.BoxGeometry(w + 0.02, 0.16, w + 0.02), w, 0.16, w), MATS.curb); curb.position.y = 0.07; curb.receiveShadow = true; noInk(curb); c.add(curb);
    c.userData.sink = 0; GRP.before.add(c); BEFORE.corners.push(c); }
}
plazaBefore();
// plaza AFTER: flat herringbone brick, revealed outward from the fountain (uR = radius)
export const AFTER = { uR: { value: 999 }, uC: { value: new THREE.Vector2(0, 0) } };
function plazaAfter() {
  const m = MATS.plaza.clone(); m.onBeforeCompile = (sh) => { sh.uniforms.uR = AFTER.uR; sh.uniforms.uC = AFTER.uC; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform float uR; uniform vec2 uC;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat rr = length(vWP.xz - uC); if (rr > uR) discard;\n'); };
  m.customProgramCacheKey = () => 'plazaR';
  const sq = new THREE.Mesh(planeUV(2 * P + 0.4, 2 * P + 0.4, 1.3), m); sq.position.y = 0.162; sq.receiveShadow = true; noInk(sq); GRP.after.add(sq);
  // a darker cobbled drive ring round the fountain + the four roads continuing into the square: you can still read where cars go
  const cm = MATS.cobble.clone(); cm.color = lin('#8a7a70'); cm.onBeforeCompile = m.onBeforeCompile; cm.customProgramCacheKey = () => 'plazaR2';
  const ring = new THREE.Mesh(new THREE.RingGeometry(6.4, 10.8, 96, 1).rotateX(-Math.PI / 2), cm); { const uv = ring.geometry.attributes.uv, pos = ring.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 2, pos.getZ(i) / 2); } ring.position.y = 0.166; ring.receiveShadow = true; noInk(ring); GRP.after.add(ring);
  for (const [x, z, w, d] of [[0, -18.6, 7.2, 15.6], [0, 18.6, 7.2, 15.6], [18.6, 0, 15.6, 7.2], [-18.6, 0, 15.6, 7.2]]) { const r = new THREE.Mesh(planeUV(w, d, 2), cm); r.position.set(x, 0.165, z); r.receiveShadow = true; noInk(r); GRP.after.add(r); }
  const edge = new THREE.MeshStandardMaterial({ color: lin('#a89c90'), roughness: 0.85 }); edge.onBeforeCompile = m.onBeforeCompile; edge.customProgramCacheKey = () => 'plazaR3';
  for (const rr of [6.4, 10.8]) { const e = new THREE.Mesh(new THREE.RingGeometry(rr - 0.12, rr + 0.12, 120).rotateX(-Math.PI / 2), edge); e.position.y = 0.168; noInk(e); GRP.after.add(e); }
  // a darker brick ring that hints at the old corner lines (subtle), and granite edging around the square
}
plazaAfter();
// ------------------------------------------------------------------ Dutch row houses (procedural, merged)
const BRICKS = ['#ffffff', '#ffd2c0', '#ff9c84', '#d0786a', '#ffbfa0', '#e8a090'];
const PLASTERS = ['#ffe680', '#7fe0d8', '#fff4e0', '#ffb0c8', '#a8d8ff', '#ffd0a0'];
const DOORS = ['#0a7a3a', '#1a3ad8', '#d8102e', '#0a8a8a', '#7a1fb0', '#2a2a3a', '#ff7a00'];
const SHOPS = [['BAKKERIJ', '#d8102e'], ['FIETSEN', '#1a5ad8'], ['KAAS', '#ffb800'], ['BLOEMEN', '#00a060'], ['APOTHEEK', '#00a060'], ['CAFÉ', '#7a1fb0'], ['BOEKEN', '#1a3a8a'], ['IJS', '#ff3a8a'], ['SLAGER', '#c4102a'], ['VIS', '#0a8ac8']];
export const SIGNMESHES = [];
const signCache = {};
function shopSign(name, col) { const k = name + col; if (signCache[k]) return signCache[k]; return signCache[k] = new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(512, 128, (g) => { g.fillStyle = col; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#fff6e0'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 112); g.fillStyle = '#fffaf0'; g.font = '900 78px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 256, 68); }) }); }
const awnCache = {};
function awning(col) { if (awnCache[col]) return awnCache[col]; return awnCache[col] = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide, map: canvasTex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fffaf0' : col; g.fillRect(i * 32, 0, 32, 64); } g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(0, 52, 256, 12); }) }); }
// gable outline (local x across facade, y up from H): returns points from left to right
function gablePts(type, w, H) { const h = w * 0.62; const pts = [];
  if (type === 'step') { const n = 4; for (let i = 0; i <= n; i++) { const x = -w / 2 + i * (w / 2 - w * 0.12) / n; const y = H + i * h / n; pts.push([x, y - (i ? h / n : 0)], [x, y]); } pts.push([-w * 0.12, H + h + 0.5], [w * 0.12, H + h + 0.5]); for (let i = n; i >= 0; i--) { const x = w / 2 - i * (w / 2 - w * 0.12) / n; const y = H + i * h / n; pts.push([x, y], [x, y - (i ? h / n : 0)]); } return pts; }
  if (type === 'bell') { const nw = w * 0.42; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([-w / 2 + (w / 2 - nw / 2) * (1 - Math.cos(u * Math.PI / 2)), H + h * 0.75 * Math.sin(u * Math.PI / 2) * u]); } pts.push([-nw / 2, H + h * 1.05]); for (let i = 0; i <= 8; i++) { const a = Math.PI - i * Math.PI / 8; pts.push([Math.cos(a) * nw / 2, H + h * 1.05 + Math.sin(a) * nw * 0.35]); } for (let i = 10; i >= 0; i--) { const u = i / 10; pts.push([w / 2 - (w / 2 - nw / 2) * (1 - Math.cos(u * Math.PI / 2)), H + h * 0.75 * Math.sin(u * Math.PI / 2) * u]); } return pts; }
  if (type === 'neck') { const nw = w * 0.38; pts.push([-w / 2, H], [-w / 2 + 0.4, H + 0.6], [-nw / 2, H + h * 0.55], [-nw / 2, H + h * 1.05], [0, H + h * 1.35], [nw / 2, H + h * 1.05], [nw / 2, H + h * 0.55], [w / 2 - 0.4, H + 0.6], [w / 2, H]); return pts; }
  if (type === 'flat') { pts.push([-w / 2, H], [-w / 2, H + 1.1], [w / 2, H + 1.1], [w / 2, H]); return pts; }
  pts.push([-w / 2, H], [0, H + h * 0.95], [w / 2, H]); return pts; }
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const HOUSES = [];
// x,z = facade centre at ground; ry = rotation so local +z (facade normal) faces outward to the street
export function house(A, x, z, ry, w, o = {}) { const r = rng(o.seed || (Math.abs(x * 31 + z * 17) | 0) + 11); const floors = o.floors || (2 + Math.floor(r() * 2.3)); const H = 3.6 + (floors - 1) * 3.05; const d = o.depth || LAY.HD;
  const type = o.gable || ['step', 'bell', 'neck', 'tri', 'step', 'bell', 'flat'][Math.floor(r() * 7)]; const plasterHouse = o.plaster ?? r() < 0.28; const wallMat = plasterHouse ? MATS.plaster : MATS.brickWall; const wallCol = plasterHouse ? PLASTERS[Math.floor(r() * PLASTERS.length)] : BRICKS[Math.floor(r() * BRICKS.length)];
  const base = M4(x, 0, z, ry); const L = (lx, ly, lz, rry = 0) => base.clone().multiply(M4(lx, ly, lz, rry));
  // facade with gable (extruded outline)
  const pts = [[-w / 2, 0], ...gablePts(type, w, H), [w / 2, 0]]; const sh = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
  const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 1 }); fg.translate(0, 0, -0.4); const fuv = fg.attributes.uv; for (let i = 0; i < fuv.count; i++) fuv.setXY(i, fuv.getX(i), fuv.getY(i));
  A.add(fg, wallMat, L(0, 0, 0), wallCol);
  // body behind the facade
  const bodyH = H + (type === 'flat' ? 1.0 : 0); A.add(boxUV(new THREE.BoxGeometry(w - 0.06, bodyH, d - 0.4), w, bodyH, d), wallMat, L(0, bodyH / 2, -0.4 - (d - 0.4) / 2), wallCol);
  // roof: ridge runs back from the gable (gable roofs), or flat
  if (type !== 'flat') { const hr = w * 0.55; const rs = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.15, 0), new THREE.Vector2(0, hr), new THREE.Vector2(w / 2 + 0.15, 0)]); const rg = new THREE.ExtrudeGeometry(rs, { depth: d - 0.5, bevelEnabled: false }); const ruv = rg.attributes.uv; for (let i = 0; i < ruv.count; i++) ruv.setXY(i, ruv.getX(i) * 0.6, ruv.getY(i) * 0.6);
    A.add(rg, r() < 0.7 ? MATS.roofClay : MATS.roofGrey, L(0, H - 0.05, -d + 0.05), '#ffffff');
    if (r() < 0.6) A.add(RB(0.6, 1.6, 0.6, 0.05), MATS.brickWall, L((r() - 0.5) * w * 0.4, H + hr * 0.7, -d * 0.6), '#d08070'); }
  // trims: cornice line at H, plinth
  A.add(RB(w + 0.1, 0.22, 0.24), MATS.trim, L(0, H - 0.05, 0.08), '#ffffff'); A.add(RB(w + 0.06, 0.4, 0.14), MATS.stone, L(0, 0.2, 0.05), '#a8a0b0');
  // windows on upper floors
  const nW = Math.max(1, Math.round(w / 2.3)); const shut = r() < 0.35 ? DOORS[Math.floor(r() * DOORS.length)] : null;
  for (let f = 1; f < floors; f++) { const y = 3.6 + (f - 1) * 3.05 + 1.45; for (let i = 0; i < nW; i++) { const wx = -w / 2 + w * (i + 0.5) / nW; win(A, L, wx, y, 1.05, 1.75, shut); } }
  // gable window(s)
  if (type !== 'flat') { const gy = H + w * 0.62 * (type === 'tri' ? 0.32 : 0.42); if (type === 'step' || type === 'tri') win(A, L, 0, gy, 0.9, 1.3, null); else { A.add(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 24).rotateX(Math.PI / 2), MATS.trim, L(0, gy + 0.6, 0.06), '#ffffff'); A.add(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 24).rotateX(Math.PI / 2), MATS.glass, L(0, gy + 0.6, 0.1)); } }
  // ground floor: shop or residential
  const shop = o.shop ?? (r() < 0.55); const door = DOORS[Math.floor(r() * DOORS.length)];
  if (shop) { const sw = Math.min(w - 1.8, 4.2); A.add(RB(sw + 0.3, 2.5, 0.16), MATS.trim, L(-w / 2 + 0.6 + sw / 2, 1.75, 0.08), '#ffffff'); A.add(new THREE.BoxGeometry(sw, 2.2, 0.06), MATS.glass, L(-w / 2 + 0.6 + sw / 2, 1.75, 0.14));
    A.add(RB(0.08, 2.2, 0.1), MATS.trim, L(-w / 2 + 0.6 + sw / 2, 1.75, 0.18), '#ffffff');
    A.add(RB(1.15, 2.4, 0.12), MATS.paint, L(w / 2 - 0.95, 1.2, 0.1), door); A.add(new THREE.BoxGeometry(0.85, 0.8, 0.04), MATS.glass, L(w / 2 - 0.95, 1.85, 0.17));
    const [nm, sc] = SHOPS[Math.floor(r() * SHOPS.length)]; const sg = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(sw + 0.4, 3.6), 0.9), shopSign(nm, sc)); sg.applyMatrix4(L(-w / 2 + 0.6 + sw / 2, 3.22, 0.2)); noInk(sg); GRP.town.add(sg); SIGNMESHES.push(sg);
    if (r() < 0.75) { const aw = new THREE.Mesh(new THREE.PlaneGeometry(sw + 0.6, 1.4), awning(['#d8102e', '#00a060', '#1a5ad8', '#ff7a00', '#7a1fb0'][Math.floor(r() * 5)])); aw.applyMatrix4(L(-w / 2 + 0.6 + sw / 2, 2.85, 0.65).multiply(new THREE.Matrix4().makeRotationX(-1.05))); aw.castShadow = true; noInk(aw); GRP.town.add(aw); } }
  else { A.add(RB(1.15, 2.4, 0.12), MATS.paint, L(0.2, 1.2, 0.1), door); A.add(RB(1.5, 0.18, 0.5), MATS.stone, L(0.2, 0.09, 0.3), '#c8c0d0'); A.add(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), MATS.glass, L(0.2, 2.42, 0.13)); win(A, L, -w / 2 + 1.1, 1.7, 1.05, 1.6, shut); if (w > 5.5) win(A, L, w / 2 - 1.1, 1.7, 1.05, 1.6, shut); }
  HOUSES.push({ x, z, ry, w, H, type });
}
function win(A, L, x, y, w, h, shut) { A.add(RB(w + 0.2, h + 0.2, 0.14), MATS.trim, L(x, y, 0.06), '#ffffff'); A.add(new THREE.BoxGeometry(w - 0.06, h - 0.06, 0.05), MATS.glass, L(x, y, 0.1));
  A.add(new THREE.BoxGeometry(0.07, h, 0.08), MATS.trim, L(x, y, 0.13), '#ffffff'); A.add(new THREE.BoxGeometry(w, 0.07, 0.08), MATS.trim, L(x, y + h * 0.15, 0.13), '#ffffff');
  A.add(RB(w + 0.4, 0.16, 0.24), MATS.stone, L(x, y + h / 2 + 0.2, 0.08), '#f4ead8'); A.add(RB(w + 0.3, 0.1, 0.26), MATS.stone, L(x, y - h / 2 - 0.13, 0.1), '#f4ead8');
  if (shut) for (const s of [-1, 1]) { A.add(RB(w * 0.52, h + 0.1, 0.08), MATS.paint, L(x + s * (w * 0.76 + 0.12), y, 0.08), shut); }
  if (y > 3 && ((x * 13.7 + y * 7.1) % 1 + 1) % 1 < 0.45) { A.add(RB(w + 0.1, 0.26, 0.34), MATS.paint, L(x, y - h / 2 - 0.3, 0.3), '#6a3a1e'); const fc = ['#ff3a5a', '#ffd23a', '#ff7ac8', '#ffffff', '#ff6a1a'][Math.floor(((x + y) * 3.3 % 5 + 5) % 5)];
    for (let k = 0; k < 5; k++) A.add(new THREE.IcosahedronGeometry(0.13, 0), MATS.flower, L(x - w / 2 + 0.1 + k * (w / 4.2), y - h / 2 - 0.08 + (k % 2) * 0.05, 0.32), k % 2 ? fc : '#3a9a2a'); } }
// rows of houses along a facade line from a to b (world, along the street), facing direction ry
export function row(A, ax, az, bx, bz, ry, o = {}) { const len = Math.hypot(bx - ax, bz - az); const ux = (bx - ax) / len, uz = (bz - az) / len; let s = 0; const r = rng(o.seed || 7); const skip = o.skip || [];
  while (s < len - 3.8) { let w = 5.2 + r() * 2.6; if (len - s - w < 4.2) w = len - s; const cx = ax + ux * (s + w / 2), cz = az + uz * (s + w / 2); if (!skip.some(([a, b]) => s + w / 2 > a && s + w / 2 < b)) house(A, cx, cz, ry, w - 0.04, { seed: Math.floor(r() * 1e6) + 1, ...(o.house || {}) }); s += w; } }
// ------------------------------------------------------------------ special buildings with real window openings (camera flies through)
export const SPECIAL = {};
function opening(A, L, x, y, w, h) { // frame around a hole
  A.add(RB(w + 0.36, 0.2, 0.5), MATS.stone, L(x, y + h / 2 + 0.1, -0.15), '#f4ead8'); A.add(RB(w + 0.3, 0.14, 0.56), MATS.stone, L(x, y - h / 2 - 0.07, -0.12), '#f4ead8');
  for (const s of [-1, 1]) A.add(RB(0.16, h, 0.5), MATS.trim, L(x + s * (w / 2 + 0.08), y, -0.15), '#ffffff'); }
function specialBuilding(A, x, z, ry, w, o) { const H = o.H; const base = M4(x, 0, z, ry); const L = (lx, ly, lz, rry = 0) => base.clone().multiply(M4(lx, ly, lz, rry));
  const pts = [[-w / 2, 0], ...gablePts(o.gable, w, H), [w / 2, 0]]; const sh = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
  for (const op of o.open) { const hp = new THREE.Path(); hp.moveTo(op.x - op.w / 2, op.y - op.h / 2); hp.lineTo(op.x + op.w / 2, op.y - op.h / 2); hp.lineTo(op.x + op.w / 2, op.y + op.h / 2); hp.lineTo(op.x - op.w / 2, op.y + op.h / 2); hp.closePath(); sh.holes.push(hp); }
  const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: false }); fg.translate(0, 0, -0.4); A.add(fg, o.mat, L(0, 0, 0), o.col);
  // side + back walls + roof as separate boxes (hollow so interiors can live inside)
  for (const s of [-1, 1]) A.add(boxUV(new THREE.BoxGeometry(0.4, H, o.d - 0.4), 0.4, H, o.d), o.mat, L(s * (w / 2 - 0.2), H / 2, -0.4 - (o.d - 0.4) / 2), o.col);
  A.add(boxUV(new THREE.BoxGeometry(w, H, 0.4), w, H, 0.4), o.mat, L(0, H / 2, -o.d + 0.2), o.col);
  const hr = Math.min(w * 0.5, 4.2); const rs = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.2, 0), new THREE.Vector2(0, hr), new THREE.Vector2(w / 2 + 0.2, 0)]); const rg = new THREE.ExtrudeGeometry(rs, { depth: o.d - 0.5, bevelEnabled: false }); const ruv = rg.attributes.uv; for (let i = 0; i < ruv.count; i++) ruv.setXY(i, ruv.getX(i) * 0.6, ruv.getY(i) * 0.6);
  A.add(rg, o.roof, L(0, H - 0.05, -o.d + 0.05), '#ffffff'); A.add(new THREE.BoxGeometry(w - 0.6, 0.3, o.d - 0.8), MATS.dark, L(0, H - 0.2, -o.d / 2));
  A.add(RB(w + 0.14, 0.26, 0.3), MATS.trim, L(0, H - 0.05, 0.1), '#ffffff'); A.add(RB(w + 0.06, 0.4, 0.14), MATS.stone, L(0, 0.2, 0.05), '#a8a0b0');
  for (const op of o.open) opening(A, L, op.x, op.y, op.w, op.h); for (const wn of (o.wins || [])) win(A, L, wn[0], wn[1], wn[2] || 1.05, wn[3] || 1.75, o.shut);
  return { base, L, H, w, d: o.d }; }
function townHall(A) { const x = -(P + RC) / 2, z = -P, w = P - RC; // facing +z (south) onto the square
  const o = { H: 10.4, d: 14, gable: 'flat', mat: MATS.brickWall, col: '#ff9c84', roof: MATS.roofGrey, shut: '#0a5a3a',
    open: [{ x: -4.6, y: 2.0, w: 2.4, h: 2.4 }, { x: 4.6, y: 2.0, w: 2.4, h: 2.4 }, { x: 0, y: 6.0, w: 1.9, h: 2.3 }],
    wins: [[-4.6, 6.0], [4.6, 6.0], [-6.9, 6.0, 0.9], [6.9, 6.0, 0.9], [-2.4, 6.0, 0.9], [2.4, 6.0, 0.9], [-6.9, 2.0, 0.9], [6.9, 2.0, 0.9]] };
  const b = specialBuilding(A, x, z, 0, w, o); SPECIAL.hall = b; const L = b.L;
  // grand door + steps + balcony under the mayor's window
  A.add(RB(2.0, 3.0, 0.2), MATS.paint, L(0, 1.65, 0.1), '#0a5a3a'); A.add(new THREE.CylinderGeometry(1.0, 1.0, 0.18, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), MATS.glass, L(0, 3.15, 0.13));
  for (let i = 0; i < 3; i++) A.add(RB(3.6 - i * 0.4, 0.16, 1.4 - i * 0.35), MATS.stone, L(0, 0.08 + i * 0.16, 0.7 - i * 0.18), '#e8e0d8');
  A.add(RB(3.2, 0.2, 1.2), MATS.stone, L(0, 4.7, 0.6), '#f4ead8'); for (let i = 0; i < 9; i++) A.add(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 10), MATS.trim, L(-1.45 + i * 0.36, 5.2, 1.12), '#ffffff'); A.add(RB(3.2, 0.1, 0.1), MATS.trim, L(0, 5.68, 1.12), '#ffffff');
  for (const s of [-1, 1]) for (const yy of [2.0, 6.0]) A.add(RB(0.5, 3.2, 0.3), MATS.stone, L(s * 8.45, yy, 0.12), '#f4ead8');
  // clock tower on the roof ridge
  const T = (lx, ly, lz) => L(lx, ly, lz); A.add(boxUV(new THREE.BoxGeometry(4.2, 5.2, 4.2), 4.2, 5.2, 4.2), MATS.brickWall, T(0, 10.4 + 2.6, -4.5), '#ff9c84'); A.add(RB(4.5, 0.3, 4.5), MATS.trim, T(0, 15.7, -4.5), '#ffffff');
  A.add(boxUV(new THREE.BoxGeometry(3.4, 3.0, 3.4), 3.4, 3, 3.4), MATS.plaster, T(0, 17.3, -4.5), '#fff4e0'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const m = L(0, 17.4, -4.5).multiply(M4(Math.sin(a) * 1.72, 0, Math.cos(a) * 1.72, a)); A.add(RB(0.8, 1.6, 0.1), MATS.dark, m); }
  A.add(new THREE.ConeGeometry(2.6, 6.5, 8), MATS.roofGrey, T(0, 18.8 + 3.25, -4.5), '#6a7ab0'); A.add(new THREE.SphereGeometry(0.35, 16, 10), MATS.paint, T(0, 25.4, -4.5), '#ffcf3a'); A.add(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8), MATS.paint, T(0, 26.2, -4.5), '#ffcf3a');
  const clockM = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#1a1820'; g.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 5 : 10; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.stroke(); } }), transparent: true, roughness: 0.5 });
  SPECIAL.clock = []; const hand = (len, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len).translate(0, len / 2, 0.01), new THREE.MeshBasicMaterial({ color: 0x1a1820 })); noInk(m); return m; };
  for (const fz of [2.11]) { const cf = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), clockM); cf.applyMatrix4(L(0, 13.0, -4.5 + fz)); noInk(cf); GRP.town.add(cf); const hh = hand(0.85, 0.16), mm = hand(1.25, 0.1); hh.applyMatrix4(L(0, 13.0, -4.5 + fz + 0.02)); mm.applyMatrix4(L(0, 13.0, -4.5 + fz + 0.03)); GRP.town.add(hh, mm); SPECIAL.clock.push([hh, mm]); }
  // Dutch flag
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6, 16, 4), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7, map: canvasTex(96, 64, (g) => { g.fillStyle = '#c4102a'; g.fillRect(0, 0, 96, 22); g.fillStyle = '#ffffff'; g.fillRect(0, 21, 96, 22); g.fillStyle = '#1a3ad8'; g.fillRect(0, 42, 96, 22); }) }));
  fl.geometry.translate(1.2, 0, 0); fl.applyMatrix4(L(-7.2, 9.6, 1.6)); noInk(fl); GRP.town.add(fl); SPECIAL.flag = fl; A.add(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 8), MATS.trim, L(-7.2, 8.6, 1.6).multiply(M4(0, 0, 0, 0, 1, 1, 1, -0.5)), '#ffffff');
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.9), shopSign('STADHUIS', '#18224a')); sg.applyMatrix4(L(0, 3.95, 0.2)); noInk(sg); GRP.town.add(sg); }
function hansOffice(A) { const x = P, z = -(P + RC) / 2, w = P - RC; // east edge, facing -x (west) onto the square
  const o = { H: 7.8, d: 12, gable: 'step', mat: MATS.brickWall, col: '#ffd2c0', roof: MATS.roofClay, shut: '#1a3ad8',
    open: [{ x: 0, y: 5.4, w: 2.4, h: 2.1 }], wins: [[-5.2, 5.4], [5.2, 5.4], [-2.8, 5.4, 0.9], [2.8, 5.4, 0.9], [-5.2, 1.9], [5.2, 1.9]] };
  const b = specialBuilding(A, x, z, -Math.PI / 2, w, o); SPECIAL.office = b; const L = b.L;
  A.add(RB(1.3, 2.5, 0.14), MATS.paint, L(0, 1.25, 0.1), '#1a3ad8'); A.add(RB(2.0, 0.16, 0.6), MATS.stone, L(0, 0.08, 0.32), '#c8c0d0');
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.8), shopSign('VERKEER', '#ff6a00')); sg.applyMatrix4(L(0, 3.2, 0.2)); noInk(sg); GRP.town.add(sg); }
// ------------------------------------------------------------------ layout
export const TOWN_MESHES = [];
function layout() { const A = new Acc(); const D = P + LAY.HD; const L1 = 108;
  townHall(A); hansOffice(A);
  // square edges (skip the two special buildings)
  row(A, RC, -P, P, -P, 0, { seed: 101 }); row(A, -P, P, -RC, P, Math.PI, { seed: 102 }); row(A, RC, P, P, P, Math.PI, { seed: 103 });
  row(A, P, RC, P, P, -Math.PI / 2, { seed: 104 }); row(A, -P, -P, -P, -RC, Math.PI / 2, { seed: 105 }); row(A, -P, RC, -P, P, Math.PI / 2, { seed: 106 });
  // the four streets
  row(A, -RC, -D, -RC, -D - L1, Math.PI / 2, { seed: 201 }); row(A, RC, -D, RC, -D - L1, -Math.PI / 2, { seed: 202 });
  row(A, -RC, D, -RC, D + 90, Math.PI / 2, { seed: 203 }); row(A, RC, D, RC, LAY.SROAD_END - 2, -Math.PI / 2, { seed: 204 });
  row(A, D, -RC, D + L1, -RC, 0, { seed: 205 }); row(A, D, RC, D + L1, RC, Math.PI, { seed: 206 });
  row(A, -D, -RC, -D - L1, -RC, 0, { seed: 207 }); row(A, -D, RC, -D - L1, RC, Math.PI, { seed: 208 });
  // second-line streets for aerial views (parallel to the main roads, 30 m behind)
  for (const s of [-1, 1]) { row(A, s * 44, -D, s * 44, -D - L1, s < 0 ? Math.PI / 2 : -Math.PI / 2, { seed: 300 + s, house: { shop: false } }); row(A, -D, s * 44, -D - L1, s * 44, s < 0 ? 0 : Math.PI, { seed: 310 + s, house: { shop: false } }); row(A, D, -44, D + L1, -44, 0, { seed: 320, house: { shop: false } }); }
  TOWN_MESHES.push(...A.build(GRP.town, { ink: true })); }
layout();
// ------------------------------------------------------------------ trees (stylized lime trees: trunk + clustered canopy), instanced
export const TREES = [];
function trees() { const pts = []; const r = rng(55);
  const addLine = (ax, az, bx, bz, step) => { const L = Math.hypot(bx - ax, bz - az); for (let s = step / 2; s < L; s += step) pts.push([ax + (bx - ax) * s / L, az + (bz - az) * s / L, 0.85 + r() * 0.3]); };
  for (const s of [-1, 1]) { addLine(s * 6.9, -P - 14, s * 6.9, -P - 110, 11); addLine(-P - 14, s * 6.9, -P - 110, s * 6.9, 11); addLine(P + 14, s * 6.9, P + 110, s * 6.9, 11); addLine(-6.9 * s, P + 14, -6.9 * s, P + 50, 11); }
  addLine(-6.9, 72, -6.9, 210, 10); for (let i = 0; i < 9; i++) pts.push([LAY.LOT.x0 + 6 + i * 9.5, LAY.LOT.z0 - 1.6, 0.9]);
  for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, d = 150 + r() * 500; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(z - LAY.HWY) < 22) continue; if (Math.abs(x) < 14 || Math.abs(z) < 14) continue; pts.push([x, z, 1 + r() * 0.6]); }
  const trunkG = new THREE.CylinderGeometry(0.16, 0.24, 3.2, 8).translate(0, 1.6, 0); const canG = (() => { const parts = []; const rr = rng(9); for (let i = 0; i < 7; i++) { const g = new THREE.IcosahedronGeometry(1.2 + rr() * 0.7, 1); g.translate((rr() - 0.5) * 2.2, 3.9 + rr() * 1.8, (rr() - 0.5) * 2.2); parts.push(g); } return mergeGeometries(parts.map(g => g.toNonIndexed())); })();
  canG.computeVertexNormals(); const trunk = new THREE.InstancedMesh(trunkG, new THREE.MeshStandardMaterial({ color: lin('#6a3a1a'), roughness: 0.9 }), pts.length); const can = new THREE.InstancedMesh(canG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, flatShading: true }), pts.length);
  const C = new THREE.Color(); pts.forEach(([x, z, s], i) => { const m = M4(x, 0, z, r() * 6, s, s, s); trunk.setMatrixAt(i, m); can.setMatrixAt(i, m); can.setColorAt(i, C.setHSL(0.28 + r() * 0.07, 0.62 + r() * 0.2, 0.2 + r() * 0.09)); TREES.push([x, z, s]); });
  for (const m of [trunk, can]) { m.castShadow = true; m.receiveShadow = true; noInk(m); GRP.town.add(m); } }
trees();
// ------------------------------------------------------------------ cartoon cumulus clouds (big puffy spheres, soft-lit)
export const CLOUDS = new THREE.Group(); scene.add(CLOUDS); CLOUDS.visible = false;
function clouds() { const r = rng(77); const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: lin('#c8dcff'), emissiveIntensity: 0.12, flatShading: false }); noInk(mat);
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 260 + r() * 900; const g = new THREE.Group(); g.position.set(Math.cos(a) * d, 140 + r() * 140, Math.sin(a) * d); const sc = 14 + r() * 18;
    for (let k = 0; k < 9; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat); const u = (k / 8 - 0.5); s.position.set(u * 4.2 * sc / 10 + (r() - 0.5) * 0.6, (1 - Math.abs(u) * 1.6) * 0.9 * sc / 10 + r() * 0.3, (r() - 0.5) * 1.6); s.scale.setScalar((1.1 + r() * 0.9 - Math.abs(u)) * sc / 10); s.scale.y *= 0.82; noInk(s); g.add(s); }
    g.scale.setScalar(10); g.rotation.y = r() * 6; CLOUDS.add(g); } }
clouds();
// ------------------------------------------------------------------ countryside: polder fields, ditches, windmills
export const MILLS = [];
function countryside() { const r = rng(91); const A = new Acc(); const field = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, vertexColors: true }); const water = MATS.water;
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 1800, z = (r() - 0.5) * 1800; if (Math.abs(x) < 170 && Math.abs(z) < 260) continue; const w = 60 + r() * 90, d = 40 + r() * 70; const c = ['#4ac020', '#7ad030', '#3aa828', '#c8d040', '#58c030', '#ffd030'][Math.floor(r() * 6)];
    A.add(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), field, M4(x, -0.01 + r() * 0.005, z, r() < 0.5 ? 0 : 0.3), c); A.add(new THREE.PlaneGeometry(w, 2.2).rotateX(-Math.PI / 2), water, M4(x, 0.0, z + d / 2 + 1.1)); }
  A.build(GRP.far, { shadow: false });
  for (const [x, z, ry] of [[-280, -260, 0.6], [330, -420, -0.4], [-520, 160, 1.2]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; GRP.far.add(g);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 5.2, 14, 8), new THREE.MeshStandardMaterial({ color: lin('#5a3a2a'), roughness: 0.8, flatShading: true })); body.position.y = 7; const cap = new THREE.Mesh(new THREE.ConeGeometry(4.0, 5, 8), new THREE.MeshStandardMaterial({ color: lin('#2a2a3a'), roughness: 0.7, flatShading: true })); cap.position.y = 16.2;
    const rot = new THREE.Group(); rot.position.set(0, 15.2, 4.2); for (let k = 0; k < 4; k++) { const sail = new THREE.Mesh(new THREE.BoxGeometry(1.6, 11, 0.15), new THREE.MeshStandardMaterial({ color: lin('#fff6e8'), roughness: 0.8 })); sail.position.y = 6; const arm = new THREE.Group(); arm.rotation.z = k * Math.PI / 2; arm.add(sail); rot.add(arm); }
    for (const m of [body, cap]) { m.castShadow = true; noInk(m); g.add(m); } rot.traverse(noInkObj); g.add(rot); MILLS.push(rot); } }
function noInkObj(o) { if (o.isMesh) o.userData.outlineParameters = { visible: false }; }
countryside();
