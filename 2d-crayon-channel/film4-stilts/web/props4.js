// Story props: explainers (crust like pottery, bouncing drops, the dry house plant), palace build stages, the square drawn in the sand,
// held props (jar, cup, stick, bag), the rescue rope, the door raft, the merchant's bed, terrace lanterns.
import * as THREE from 'three';
import { scene } from '/web/world.js';
import { M, cx, halfW, ground, BED, PALACE, GRP, ELDER_HOUSES, canvasTex } from '/web/desert.js';
import { Kit, V } from '/web/kit.js';
import { HELD } from '/web/rc/rig.js';
const rr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(777);
const kitG = (k, g, o = {}) => k.build(g, { thick: 0.0024, ...o });
// ---------------------------------------------------------------- explainer 1: baked crust like pottery (a patch of cracked plates) + a pottery shard
export const CRUST = new THREE.Group(); scene.add(CRUST); CRUST.visible = false;
export const CRUST_AT = V(-6, BED, -9);   // in the bed just north of the elder's house
{ CRUST.position.copy(CRUST_AT); const cells = [];
  for (let i = 0; i < 60; i++) cells.push([rr(), rr()]);
  // baked mud: voronoi plates with dark cracks, each plate darker at its centre and curled (lighter) at its rim
  const S = 4.4, R = 512, cv = document.createElement('canvas'); cv.width = cv.height = R; const g2 = cv.getContext('2d'), im = g2.createImageData(R, R), bm = g2.createImageData(R, R);
  for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const u = x / R, v = y / R; let b = 9, b2 = 9;
    for (const c of cells) for (const ox of [-1, 0, 1]) for (const oy of [-1, 0, 1]) { const d = (c[0] + ox - u) ** 2 + (c[1] + oy - v) ** 2; if (d < b) { b2 = b; b = d; } else if (d < b2) b2 = d; }
    const e = Math.sqrt(b2) - Math.sqrt(b), crack = e < 0.012 ? 1 : 0, rim = Math.min(1, e / 0.06), i4 = (y * R + x) * 4, n = 0.9 + 0.1 * Math.sin(x * 0.7 + y * 0.31) * Math.sin(y * 0.53);
    const col = crack ? [62, 34, 20] : [(150 + 40 * (1 - rim)) * n, (88 + 24 * (1 - rim)) * n, (52 + 14 * (1 - rim)) * n];
    im.data[i4] = col[0]; im.data[i4 + 1] = col[1]; im.data[i4 + 2] = col[2]; const rr0 = Math.hypot(u - 0.5, v - 0.5); im.data[i4 + 3] = 255 * Math.max(0, Math.min(1, (0.5 - rr0) / 0.07));
    const h = crack ? 0 : 120 + 120 * (1 - rim) * 0.5 + 60 * (1 - rim); bm.data[i4] = bm.data[i4 + 1] = bm.data[i4 + 2] = h; bm.data[i4 + 3] = 255; }
  g2.putImageData(im, 0, 0); const cv2 = document.createElement('canvas'); cv2.width = cv2.height = R; cv2.getContext('2d').putImageData(bm, 0, 0);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const bt = new THREE.CanvasTexture(cv2);
  const geo = new THREE.CircleGeometry(S / 2, 64); geo.rotateX(-Math.PI / 2);
  const plateM = new THREE.MeshStandardMaterial({ map: tx, bumpMap: bt, bumpScale: 6, roughness: 0.95, transparent: true, depthWrite: false }); const pm = new THREE.Mesh(geo, plateM); pm.position.y = 0.025; CRUST.add(pm);
  const sk = new Kit(); sk.add(new THREE.SphereGeometry(0.42, 18, 10, 0, 1.6, 0.6, 1.1), M.pot, [1.6, 0.05, 1.3], [0.2, 0.6, 0]); sk.add(new THREE.SphereGeometry(0.4, 18, 10, 0, 1.6, 0.6, 1.1), M.adobe[2], [1.6, 0.05, 1.3], [0.2, 0.6, 0]);
  kitG(sk, CRUST); CRUST.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
// raindrops bouncing off the crust: instanced drops on parabolic hops
const DN = 90, dropM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshStandardMaterial({ color: '#8ac8ff', roughness: 0.15, transparent: true, opacity: 0.9 }), DN); dropM.userData.outlineParameters = { visible: false }; dropM.frustumCulled = false; scene.add(dropM); dropM.visible = false;
const DS = []; for (let i = 0; i < DN; i++) DS.push([(rr() - 0.5) * 3.6, (rr() - 0.5) * 3.6, rr(), rr() * 6.28]);
const dm = new THREE.Matrix4();
export function setDrops(on, t) { dropM.visible = on; if (!on) return;
  for (let i = 0; i < DN; i++) { const [x, z, ph, a] = DS[i], u = (t * 0.9 + ph) % 1; let y, dx = 0, dz = 0, s = 1;
    if (u < 0.45) { y = 2.4 * (1 - u / 0.45); s = 1; }                                   // falling
    else { const v = (u - 0.45) / 0.55; y = 0.07 + 0.55 * 4 * v * (1 - v); dx = Math.cos(a) * v * 0.5; dz = Math.sin(a) * v * 0.5; s = 1 - v * 0.4; }   // bounce off the crust
    dm.compose(V(CRUST_AT.x + x + dx, CRUST_AT.y + y, CRUST_AT.z + z + dz), new THREE.Quaternion(), V(s, s * (u < 0.45 ? 2.2 : 1), s)); dropM.setMatrixAt(i, dm); }
  dropM.instanceMatrix.needsUpdate = true; }
// ---------------------------------------------------------------- explainer 2: the bone-dry house plant (pot on the elder's porch); water slides off the top and out the bottom
export const PLANT = new THREE.Group(); scene.add(PLANT); PLANT.visible = false;
{ const k = new Kit(); k.lathe([[0, 0], [0.22, 0], [0.32, 0.5], [0.36, 0.52], [0.36, 0.56], [0, 0.56]], M.pot, 0, 0, 0, 22); k.cylY(0.31, 0.31, 0.04, M.adobe[1], 0, 0.5, 0, 22);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; k.beam(V(0, 0.52, 0), V(Math.cos(a) * 0.25, 0.95 + rr() * 0.2, Math.sin(a) * 0.25), 0.03, 0.03, M.woodL, 0.01); k.sphere(0.06, M.adobe[3], Math.cos(a) * 0.25, 0.97, Math.sin(a) * 0.25, [1.4, 0.5, 0.8]); }
  k.box(0.6, 0.08, 0.6, M.woodD, 0, -0.04, 0, [0, 0, 0], 0.02); kitG(k, PLANT); }
const waterMat = new THREE.MeshStandardMaterial({ color: '#7ab8f0', roughness: 0.2, transparent: true, opacity: 0.85 });
const SHEET = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.015, 24), waterMat); SHEET.position.y = 0.535; PLANT.add(SHEET);
const POUR = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1, 10), waterMat); PLANT.add(POUR);
const OVER = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1, 10), waterMat); PLANT.add(OVER);
const OUT = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1, 10), waterMat); PLANT.add(OUT);
const JUG = new THREE.Group(); PLANT.add(JUG); { const k = new Kit(); k.lathe([[0, 0], [0.14, 0], [0.2, 0.18], [0.15, 0.36], [0.07, 0.42], [0.09, 0.47], [0, 0.47]], M.pot, 0, 0, 0, 16); k.beam(V(0.08, 0.42, 0), V(0.24, 0.5, 0), 0.05, 0.05, M.pot, 0.02); kitG(k, JUG); }
[SHEET, POUR, OVER, OUT].forEach(m => m.userData.outlineParameters = { visible: false });
/** place the plant at world p; u: 0 = dry, then jug tips and pours (u 0..1): the water slides off the top and pours out the bottom */
export function setPlant(on, p, u, t) { PLANT.visible = on; if (!on) return; PLANT.position.copy(p);
  JUG.position.set(-0.35, 1.05, 0); JUG.rotation.z = -Math.min(1, u * 3) * 1.6;
  const pour = u > 0.15; POUR.visible = pour; POUR.position.set(-0.08, 0.82, 0); POUR.scale.set(1, 0.55, 1);
  const top = Math.min(1, Math.max(0, (u - 0.2) / 0.25)); SHEET.visible = top > 0; SHEET.scale.set(top, 1, top);
  const over = u > 0.42; OVER.visible = over; OVER.position.set(0.37, 0.28, 0); OVER.scale.set(1, 0.56, 1); OVER.rotation.z = 0.12 + 0.04 * Math.sin(t * 20);
  const out = u > 0.5; OUT.visible = out; OUT.position.set(0, -0.35, 0); OUT.scale.set(1, 0.65 * Math.min(1, (u - 0.5) * 6), 1); }
// ---------------------------------------------------------------- palace build stages (floor -> fountain -> walls -> dressing): each part rises / pops in
const PST = []; GRP.palace.traverse(o => { if (o.userData.stage !== undefined) PST.push(o); });
/** times: [t0 floor, t1 fountain, t2 walls, t3 dressing]; before the first stage the palace is hidden */
export function setPalaceBuild(t, times) { const show = t >= times[0] - 0.01; GRP.palace.visible = show; if (!show) return;
  for (const o of PST) { const ts = times[o.userData.stage], u = Math.min(1, Math.max(0, (t - ts) / 0.55)); o.visible = u > 0; const e = u < 1 ? 1 - Math.pow(1 - u, 3) * (1 + 1.7 * (1 - u)) * 0 : 1;
    o.scale.set(o.userData.stage === 0 ? 1 : 1, Math.max(0.001, o.userData.stage === 0 ? 1 : (u < 1 ? (1 - Math.pow(1 - u, 3)) * (1 + 0.12 * Math.sin(u * Math.PI)) : 1)), 1); if (o.userData.stage === 0) o.scale.set(Math.max(0.001, 1 - Math.pow(1 - u, 3)), 1, Math.max(0.001, 1 - Math.pow(1 - u, 3))); void e; } }
// ---------------------------------------------------------------- the square drawn in the sand with the walking stick (progress 0..1 around the perimeter)
export const SQUARE = new THREE.Group(); scene.add(SQUARE); SQUARE.visible = false;
const SQW = PALACE.W + 1.2, SQD = PALACE.D + 1.2, groove = new THREE.MeshStandardMaterial({ color: '#8a6a48', roughness: 1 });
const SQ_SEG = [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]].map(([a, b]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 0.14), groove); m.userData.outlineParameters = { visible: false }; SQUARE.add(m); return { a, b, m }; });
SQUARE.position.set(PALACE.x, BED + 0.015, PALACE.z);
export function squareTip(u) { const per = 2 * (SQW + SQD); let d = u * per; for (const s of SQ_SEG) { const L = Math.abs(s.a[0] - s.b[0]) * SQW / 2 + Math.abs(s.a[1] - s.b[1]) * SQD / 2; if (d <= L) { const k = d / L; return V(PALACE.x + (s.a[0] + (s.b[0] - s.a[0]) * k) * SQW / 2, BED, PALACE.z + (s.a[1] + (s.b[1] - s.a[1]) * k) * SQD / 2); } d -= L; } return V(PALACE.x - SQW / 2, BED, PALACE.z + SQD / 2); }
export function setSquare(on, u) { SQUARE.visible = on; if (!on) return; const per = 2 * (SQW + SQD); let d = u * per;
  for (const s of SQ_SEG) { const L = Math.abs(s.a[0] - s.b[0]) * SQW / 2 + Math.abs(s.a[1] - s.b[1]) * SQD / 2, k = Math.min(1, Math.max(0, d / L)); d -= L;
    const A = V(s.a[0] * SQW / 2, 0, s.a[1] * SQD / 2), B = V(s.b[0] * SQW / 2, 0, s.b[1] * SQD / 2), E = A.clone().lerp(B, k); s.m.visible = k > 0.001;
    s.m.position.copy(A.clone().add(E).multiplyScalar(0.5)); s.m.scale.set(Math.max(0.001, A.distanceTo(E)), 1, 1); s.m.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x); } }
// ---------------------------------------------------------------- held props for the RC rig (hand group: +Y up from the palm)
const heldMesh = (() => { const cache = {}; return (name, build) => { if (!cache[name]) { const g = new THREE.Group(); build(g); cache[name] = g; } return cache[name].clone(); }; })();
HELD.jar = (h) => h.add(heldMesh('jar', g => { const k = new Kit(); k.lathe([[0, 0], [0.09, 0], [0.13, 0.1], [0.1, 0.22], [0.05, 0.26], [0.06, 0.29], [0, 0.29]], M.pot, 0, -0.02, 0.02, 14); kitG(k, g); }));
HELD.cup = (h) => h.add(heldMesh('cup', g => { const k = new Kit(); k.lathe([[0, 0], [0.04, 0], [0.05, 0.07], [0.045, 0.075], [0, 0.07]], M.trim, 0, 0.0, 0.02, 12); k.cylY(0.04, 0.04, 0.01, M.woodD, 0, 0.065, 0.02, 10); kitG(k, g); }));
HELD.stick = (h) => h.add(heldMesh('stick', g => { const k = new Kit(); k.beam(V(0, 0.15, 0.01), V(0.02, -1.0, 0.01), 0.035, 0.035, M.woodD, 0.012); k.sphere(0.04, M.gold, 0, 0.16, 0.01); kitG(k, g); }));
HELD.grapes = (h) => h.add(heldMesh('grapes', g => { const k = new Kit(); for (let i = 0; i < 9; i++) k.sphere(0.022, M.cloth[4], (i % 3 - 1) * 0.03, -0.02 - Math.floor(i / 3) * 0.035, 0.02); kitG(k, g); }));
HELD.bags = (h) => h.add(heldMesh('bags', g => { const k = new Kit(); k.box(0.22, 0.26, 0.12, M.cloth[1], 0, -0.16, 0.02, [0, 0, 0], 0.05); k.sphere(0.06, M.green, 0.04, -0.02, 0.02); k.sphere(0.05, M.henR, -0.05, -0.01, 0.02); kitG(k, g); }));
HELD.rope = (h) => h.add(heldMesh('rope', g => { const k = new Kit(); k.torus(0.09, 0.02, M.rope, [0, -0.06, 0.02], [0, 0, 0]); kitG(k, g); }));
HELD.chisel = (h) => h.add(heldMesh('chisel', g => { const k = new Kit(); k.box(0.03, 0.22, 0.03, M.dark, 0, 0.05, 0.02, [0, 0, 0], 0.01); kitG(k, g); }));
HELD.hammer = (h) => h.add(heldMesh('hammer', g => { const k = new Kit(); k.box(0.03, 0.26, 0.03, M.woodL, 0, 0.08, 0.02, [0, 0, 0], 0.01); k.box(0.12, 0.06, 0.06, M.dark, 0, 0.22, 0.02, [0, 0, 0], 0.01); kitG(k, g); }));
// ---------------------------------------------------------------- rescue rope (from a hand to the merchant): a sagging tube rebuilt per frame
const ropeMat = M.rope; let ropeMesh = null;
export function setRope(on, a, b, sag = 0.4) { if (ropeMesh) { scene.remove(ropeMesh); ropeMesh.geometry.dispose(); ropeMesh = null; } if (!on) return;
  const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, p = a.clone().lerp(b, u); p.y -= sag * 4 * u * (1 - u); pts.push(p); }
  ropeMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.025, 6, false), ropeMat); ropeMesh.userData.outlineParameters = { visible: false }; scene.add(ropeMesh); }
// ---------------------------------------------------------------- the door raft (the palace's front door, floating) and the merchant's bed
export const RAFT = new THREE.Group(); scene.add(RAFT); RAFT.visible = false;
{ const k = new Kit(); k.box(1.2, 0.12, 2.3, M.door[0], 0, 0, 0, [0, 0, 0], 0.03); k.box(1.32, 0.1, 2.42, M.gold, 0, -0.03, 0, [0, 0, 0], 0.03); k.sphere(0.06, M.gold, 0.4, 0.08, 0.2); kitG(k, RAFT); }
const inkedM = (c) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }); m.userData.ink = true; return m; };
export const BED_ = new THREE.Group(); GRP.palace.add(BED_);
{ const k = new Kit(), wd = M.woodD, silk = inkedM('#5a2468'), red = inkedM('#a3202e'), cream = inkedM('#e6c48e');
  k.box(2.5, 0.42, 1.9, wd, 0, 0.21, 0, [0, 0, 0], 0.08); k.box(2.56, 0.08, 1.96, M.gold, 0, 0.44, 0, [0, 0, 0], 0.03);           // carved base + gold rim
  k.box(2.3, 0.26, 1.7, silk, 0.05, 0.6, 0, [0, 0, 0], 0.12);                                                                       // mattress
  k.box(1.5, 0.08, 1.78, red, 0.42, 0.75, 0, [0, 0, 0], 0.04); k.box(0.06, 0.09, 1.8, M.gold, -0.33, 0.76, 0, [0, 0, 0], 0.02);     // blanket with gold hem
  k.sphere(0.34, cream, -0.82, 0.86, -0.42, [0.75, 0.45, 1.05]); k.sphere(0.34, cream, -0.82, 0.86, 0.42, [0.75, 0.45, 1.05]); k.cylZ(0.14, 1.5, red, -0.55, 0.82, 0, 12);
  k.box(0.14, 1.5, 1.9, wd, -1.22, 0.95, 0, [0, 0, 0], 0.06); k.lathe([[0, 0], [0.18, 0], [0.14, 0.12], [0.05, 0.22], [0, 0.26]], M.gold, -1.22, 1.7, 0, 12);   // headboard + gold finial
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.cylY(0.065, 0.075, 2.3, wd, sx * 1.2, 1.15, sz * 0.9, 10); k.sphere(0.09, M.gold, sx * 1.2, 2.34, sz * 0.9); }
  k.box(2.5, 0.12, 1.9, red, 0, 2.28, 0, [0, 0, 0], 0.03); for (const sx of [-1, 1]) k.box(0.05, 0.16, 1.95, M.gold, sx * 1.25, 2.2, 0, [0, 0, 0], 0.02);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.34, 1.7, 0.05, silk, sx * 1.07, 1.4, sz * 0.96, [0, 0, sx * 0.04], 0.02);   // tied-back curtains at the posts
kitG(k, BED_); BED_.position.set(7.5, 0.12, -6.5); BED_.userData.stage = 3; PST.push(BED_); }   // bed in the north-east corner: he steps straight out through the arcade
PALACE.bed = V(PALACE.x + 7.5, BED + 0.12, PALACE.z - 6.5);
// terrace + porch lanterns (night glow, bloom)
export const LANTERNS = [];
function lantern(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const k = new Kit(); k.box(0.16, 0.24, 0.16, M.gold, 0, 0, 0, [0, 0, 0], 0.03); kitG(k, g);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: '#ffcf80', emissive: '#ffb040', emissiveIntensity: 0, roughness: 1 })); g.add(core); core.userData.outlineParameters = { visible: false }; LANTERNS.push(core); return g; }
lantern(GRP.palace, 7.2, 1.0, 3.2); lantern(GRP.palace, -6.5, 2.3, -3.6); lantern(GRP.palace, 0, 3.0, -2.8);
export function setLanterns(k) { for (const c of LANTERNS) c.material.emissiveIntensity = 3.2 * k; }
