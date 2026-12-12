// The flash flood: a water ribbon along the riverbed. A wall of brown water runs south (+z) down the bed, then the flood
// level settles and (by morning) drops. Debris (trees, rocks, bushes) rides the front and the surface. Deterministic in t.
import * as THREE from 'three';
import { scene } from '/web/world.js';
import { cx, halfW, BED, ground, M, canvasTex } from '/web/desert.js';
import { Kit, V } from '/web/kit.js';

const NZ = 520, NX = 26, Z0 = -720, Z1 = 300;
const geo = new THREE.PlaneGeometry(1, 1, NX - 1, NZ - 1); geo.rotateX(-Math.PI / 2);
const P = geo.attributes.position, uvA = geo.attributes.uv, colA = new Float32Array(P.count * 3); geo.setAttribute('color', new THREE.BufferAttribute(colA, 3));
const foamT = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#d6bc98'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { const x = Math.random() * w, y = Math.random() * h, L = 20 + Math.random() * 90, a = (Math.random() - 0.5) * 0.4;
    g.strokeStyle = `rgba(${235 + Math.random() * 20},${225 + Math.random() * 25},${205 + Math.random() * 30},${0.35 + Math.random() * 0.4})`; g.lineWidth = 2 + Math.random() * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L * 0.5 * Math.sin(a), y + L * 0.5, x + L * Math.sin(a) * 0.3, y + L); g.stroke(); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(240,220,190,${0.15 + Math.random() * 0.3})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 10, 2 + Math.random() * 5, Math.random() * 3, 0, 7); g.fill(); }
}, [1, 1]);
foamT.wrapS = foamT.wrapT = THREE.RepeatWrapping;
const mat = new THREE.MeshStandardMaterial({ map: foamT, vertexColors: true, roughness: 0.28, metalness: 0.0, color: '#ffffff', side: THREE.DoubleSide, envMapIntensity: 0.35 });
export const WATER = new THREE.Mesh(geo, mat); WATER.frustumCulled = false; WATER.receiveShadow = true; WATER.castShadow = false; WATER.userData.outlineParameters = { visible: false };
scene.add(WATER); WATER.visible = false;
// per-column river frame (z rows): centre + half-width
const rows = []; for (let j = 0; j < NZ; j++) { const z = Z0 + (Z1 - Z0) * j / (NZ - 1); rows.push({ z, c: cx(z), w: halfW(z) * 1.75 }); }
const brown = new THREE.Color('#b08250'), crestC = new THREE.Color('#fff8ec'), deep = new THREE.Color('#8a6038');
window.FLOODCOL = { brown, crestC, deep };   // thumbnail staging can retint the water
/** flood state at time t: front z (south edge), crest height above the bed, level behind it (relative to BED) */
export const FLOOD = { on: false, front: Z0, level: 3.0, crest: 5.2, flow: 0, k: 1 };
/** set the flood for this frame. front: z of the leading edge; level: water height above BED behind the front;
 *  crest: wall height above BED; t: time (flow animation). */
export function setFlood(on, front, level, crest, t) {
  FLOOD.on = on; WATER.visible = on; if (!on) { updateFoam(t); hideDebris(); return; } FLOOD.front = front; FLOOD.level = level; FLOOD.crest = crest;
  for (let j = 0; j < NZ; j++) {
    const r = rows[j], d = front - r.z;   // d > 0 behind the front (upstream)
    let h, f = 0;
    if (d < -1.5) h = -1.6;                                         // ahead of the front: no water (sunk under the sand)
    else if (d < 0) { const u = (d + 1.5) / 1.5; h = -1.6 + u * (crest + 1.6) * 0.92; f = 0.14; }   // the near-vertical face (brown with streaks)
    else if (d < 14) { const u = d / 14; h = crest + (level - crest) * (u * u * (3 - 2 * u)) + 0.25 * Math.sin(d * 1.3 + t * 6); f = d < 3.5 ? 0.95 : 0.6 * (1 - u); }   // white crest, settling
    else { h = level + 0.18 * Math.sin(r.z * 0.21 + t * 3.1) + 0.1 * Math.sin(r.z * 0.57 - t * 4.3); f = 0.12 * Math.max(0, Math.sin(r.z * 0.13 + t)); }
    for (let i = 0; i < NX; i++) {
      const u = i / (NX - 1) * 2 - 1, x = r.c - u * r.w, k = j * NX + i;   // (x mirrored: keeps the triangle winding facing up)
      const edge = 1 - Math.pow(Math.abs(u), 6) * 0.25;
      P.setXYZ(k, x, BED + h * edge + (d >= 0 ? 0.12 * Math.sin(x * 0.7 + t * 5 + r.z * 0.3) : 0), r.z);
      const c = brown.clone().lerp(crestC, Math.min(1, f * (0.75 + 0.25 * Math.sin(x * 2.1 + r.z + t * 9)))).lerp(deep, 0.15 * (1 - f));
      colA[k * 3] = c.r; colA[k * 3 + 1] = c.g; colA[k * 3 + 2] = c.b;
      uvA.setXY(k, u * r.w / 9, r.z / 9 - t * 0.9);   // texture flows downstream
    }
  }
  P.needsUpdate = true; uvA.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  updateDebris(t); updateFoam(t);
}
/** water surface height at (x, z) (world y) or null if dry */
export function waterY(x, z, t) {
  if (!FLOOD.on) return null; const d = FLOOD.front - z; if (d < -0.5) return null;
  const h = d < 14 ? FLOOD.crest + (FLOOD.level - FLOOD.crest) * (Math.min(1, d / 14) ** 2 * (3 - 2 * Math.min(1, d / 14))) : FLOOD.level + 0.18 * Math.sin(z * 0.21 + t * 3.1) + 0.1 * Math.sin(z * 0.57 - t * 4.3);
  return BED + h;
}
// ---------------------------------------------------------------- debris: uprooted trees, rocks, bushes, planks
const DEB = []; const rr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(909);
function tree() { const g = new THREE.Group(), k = new Kit(); k.beam(V(-2.6, 0, 0), V(2.6, 0, 0), 0.36, 0.36, M.trunk, 0.1);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; k.beam(V(2.5, 0, 0), V(3.6 + Math.cos(a) * 0.3, Math.sin(a) * 1.6, Math.cos(a) * 1.6), 0.6, 0.06, M.palm, 0.02); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; k.beam(V(-2.6, 0, 0), V(-3.2, Math.sin(a) * 0.7, Math.cos(a) * 0.7), 0.09, 0.09, M.woodD, 0.03); }
  k.build(g, { thick: 0.003 }); return g; }
function rock() { const g = new THREE.Group(), k = new Kit(); k.add(new THREE.DodecahedronGeometry(0.35 + rr() * 0.3, 0), M.rock2 || M.wood, [0, 0, 0], [rr(), rr(), rr()]); k.build(g); return g; }
function bush() { const g = new THREE.Group(), k = new Kit(); for (let i = 0; i < 5; i++) k.sphere(0.45 + rr() * 0.3, i % 2 ? M.greenD : M.green, (rr() - 0.5) * 1.2, (rr() - 0.5) * 0.4, (rr() - 0.5) * 1.2, [1, 0.7, 1]);
  for (let i = 0; i < 4; i++) k.beam(V(0, -0.3, 0), V((rr() - 0.5) * 2, -0.9, (rr() - 0.5) * 2), 0.05, 0.05, M.woodD, 0.02); k.build(g); return g; }
for (let i = 0; i < 34; i++) { const kind = i % 4 === 0 ? 'tree' : i % 4 === 1 ? 'rock' : 'bush'; const o = kind === 'tree' ? tree() : kind === 'rock' ? rock() : bush();
  scene.add(o); o.visible = false; DEB.push({ o, kind, lag: (i < 12 ? rr() * 6 : 6 + rr() * 60), u: (rr() - 0.5) * 1.3, spin: (rr() - 0.5) * 0.8, ph: rr() * 6.28 }); }
function updateDebris(t) {
  for (const d of DEB) {
    const z = FLOOD.front - 1.0 - d.lag; if (z < Z0 + 10) { d.o.visible = false; continue; }
    const c = cx(z), x = c + d.u * halfW(z), y = waterY(x, z, t); if (y == null) { d.o.visible = false; continue; }
    d.o.visible = true; const sink = d.kind === 'rock' ? (d.lag < 4 ? 0.2 : -0.5) : 0.15;
    d.o.position.set(x, y + sink + 0.25 * Math.sin(t * 2.1 + d.ph), z);
    d.o.rotation.set(0.3 * Math.sin(t * 1.3 + d.ph), d.ph + t * d.spin, d.kind === 'tree' ? 0.25 * Math.sin(t * 2 + d.ph) : t * d.spin * 2);
  }
}
// foam puffs churning along the crest of the wall (instanced white blobs)
const FN = 900, foamGeo = new THREE.IcosahedronGeometry(1, 1), foamM = new THREE.InstancedMesh(foamGeo, new THREE.MeshStandardMaterial({ color: '#fbf4e8', roughness: 0.9 }), FN); foamM.frustumCulled = false; foamM.userData.outlineParameters = { visible: false };
scene.add(foamM); foamM.visible = false; const fm = new THREE.Matrix4(), fq = new THREE.Quaternion(), FS = []; for (let i = 0; i < FN; i++) FS.push([rr(), rr(), rr(), rr()]);
export function updateFoam(t) {
  if (!FLOOD.on) { foamM.visible = false; return; } foamM.visible = true;
  for (let i = 0; i < FN; i++) { const [a, b, c, e] = FS[i], back = (b * b) * 7, z = FLOOD.front - back, u = (a * 2 - 1) * 0.95, x = cx(z) + u * halfW(z) * 1.05, y0 = waterY(x, z, t);
    if (y0 == null) { fm.makeScale(0, 0, 0); foamM.setMatrixAt(i, fm); continue; }
    const ph = (t * (0.9 + c) + e * 6.28) % 1, s = (0.05 + 0.14 * c) * (0.5 + 0.7 * Math.sin(Math.PI * ph));
    fq.setFromEuler(new THREE.Euler(e * 6, t * (0.5 + a), 0)); fm.compose(V(x, y0 + 0.2 + ph * 0.9, z + ph * 1.2), fq, V(s, s * 0.8, s)); foamM.setMatrixAt(i, fm); }
  foamM.instanceMatrix.needsUpdate = true;
}
export function hideDebris() { for (const d of DEB) d.o.visible = false; }
