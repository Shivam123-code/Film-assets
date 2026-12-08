// Modern toy-like town vehicles (bevelled clear-coat, big wheels): hatchback, van, city bus, box truck, scooter, bicycle, stroller, shopping cart.
// Car.place(path, s, o): s = arc position of the middle between the axles. Bike.place(path, s): pedals turn with distance.
import * as THREE from 'three';
import { scene } from '/web/world.js';
import { Kit, MAT, paint, V } from '/web/kit.js';
import { canvasTex } from '/web/town.js';
const lin = h => new THREE.Color(h);
MAT.glassD = new THREE.MeshPhysicalMaterial({ color: lin('#d4e8f2'), roughness: 0.08, transparent: true, opacity: 0.16, envMapIntensity: 0.45, depthWrite: false });
MAT.rubber = new THREE.MeshStandardMaterial({ color: lin('#1c1c22'), roughness: 0.8 }); MAT.hub = new THREE.MeshStandardMaterial({ color: lin('#e4e8f0'), metalness: 0.9, roughness: 0.22 });
MAT.head = new THREE.MeshStandardMaterial({ color: lin('#f4f0e0'), emissive: lin('#fff2c0'), emissiveIntensity: 0.25, roughness: 0.2 }); MAT.tailL = new THREE.MeshStandardMaterial({ color: lin('#c8101a'), emissive: lin('#ff2010'), emissiveIntensity: 0.3, roughness: 0.3 }); MAT.blinker = new THREE.MeshStandardMaterial({ color: lin('#e88a00'), emissive: lin('#ff9a00'), emissiveIntensity: 0.25, roughness: 0.3 });
export function setVehLights(night) { MAT.head.emissiveIntensity = 0.25 + 2.6 * night; MAT.tailL.emissiveIntensity = 0.3 + 1.6 * night; }
MAT.seatM = new THREE.MeshStandardMaterial({ color: lin('#3a3a48'), roughness: 0.7 }); MAT.plastic = paint(0x2a2a34, { roughness: 0.5 });
function wheel(r, w) { const k = new Kit(); k.lathe([[r * 0.55, -w / 2], [r * 0.9, -w / 2], [r, -w * 0.3], [r, w * 0.3], [r * 0.9, w / 2], [r * 0.55, w / 2]], MAT.rubber, 0, 0, 0, 28, [Math.PI / 2, 0, 0]);
  k.add(new THREE.CylinderGeometry(r * 0.6, r * 0.6, w * 0.9, 24), MAT.hub, [0, 0, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 5; i++) k.box(r * 0.5, 0.05, 0.06, MAT.plastic, Math.cos(i * 1.2566) * r * 0.32, Math.sin(i * 1.2566) * r * 0.32, w * 0.47, [0, 0, i * 1.2566], 0.01);
  k.sphere(r * 0.18, MAT.plastic, 0, 0, w * 0.46, [1, 1, 0.5]); return k; }
const W1 = wheel(0.34, 0.24), W2 = wheel(0.46, 0.32);
const lights = (k, xf, xb, y, w, tall = false) => { for (const s of [-1, 1]) { k.add(new THREE.CircleGeometry(0.13, 20), MAT.head, [xf + 0.01, y, s * w], [0, Math.PI / 2, 0]); k.add(new THREE.TorusGeometry(0.14, 0.025, 8, 24), MAT.chrome, [xf, y, s * w], [0, Math.PI / 2, 0]);
  k.box(0.05, tall ? 0.3 : 0.16, 0.18, MAT.tailL, xb - 0.01, y + (tall ? 0.2 : 0), s * w, [0, 0, 0], 0.02); k.box(0.05, 0.08, 0.12, MAT.blinker, xf - 0.02, y - 0.16, s * (w + 0.08), [0, 0, 0], 0.02); } };
export const TYPES2 = {
  hatch: { wb: 2.5, axles: [1.25, -1.25], track: 0.78, len: 3.9, wr: 0.34, seat: [-0.05, 0.55, -0.34], build(k, P) {
    k.box(3.8, 0.62, 1.72, P, 0, 0.62, 0, [0, 0, 0], 0.26); k.box(0.9, 0.12, 1.6, P, 1.45, 0.96, 0, [0, 0, 0.08], 0.06);
    // cabin: pillars + roof + glass all round
    k.box(2.0, 0.1, 1.5, P, -0.35, 1.62, 0, [0, 0, 0], 0.05); for (const s of [-1, 1]) { k.beam(V(0.85, 0.95, s * 0.72), V(0.4, 1.6, s * 0.7), 0.07, 0.07, P); k.beam(V(-1.55, 0.95, s * 0.74), V(-1.3, 1.6, s * 0.7), 0.12, 0.12, P); k.box(0.07, 0.62, 0.06, P, -0.35, 1.28, s * 0.73, [0, 0, 0], 0.02);
      k.box(1.95, 0.6, 0.02, MAT.glassD, -0.38, 1.29, s * 0.74, [0, 0, 0], 0.005); k.box(0.42, 0.04, 0.1, MAT.chrome, 0.0, 0.92, s * 0.87, [0, 0, 0], 0.02); }
    k.box(0.02, 0.62, 1.38, MAT.glassD, 0.63, 1.28, 0, [0, 0, -0.62], 0.005); k.box(0.02, 0.6, 1.36, MAT.glassD, -1.45, 1.28, 0, [0, 0, 0.35], 0.005);
    k.box(0.5, 0.42, 1.3, MAT.seatM, -0.35, 0.78, 0, [0, 0, 0], 0.08); k.box(0.12, 0.5, 1.3, MAT.seatM, -0.6, 1.08, 0, [0, 0, 0.12], 0.05); k.box(0.3, 0.2, 1.4, MAT.plastic, 0.55, 0.98, 0, [0, 0, 0], 0.05); k.add(new THREE.TorusGeometry(0.16, 0.025, 8, 24), MAT.plastic, [0.3, 1.1, -0.34], [0, Math.PI / 2, 0.4]);
    k.box(0.16, 0.2, 1.74, MAT.plastic, 1.92, 0.42, 0, [0, 0, 0], 0.06); k.box(0.16, 0.2, 1.74, MAT.plastic, -1.92, 0.42, 0, [0, 0, 0], 0.06); k.box(0.06, 0.16, 0.8, MAT.plastic, 1.98, 0.62, 0, [0, 0, 0], 0.03);
    lights(k, 1.9, -1.92, 0.72, 0.62); } },
  van: { wb: 3.1, axles: [1.55, -1.55], track: 0.86, len: 5.0, wr: 0.36, seat: [1.1, 0.75, -0.42], logo: 'van', build(k, P) {
    k.box(4.9, 2.05, 1.9, P, -0.05, 1.37, 0, [0, 0, 0], 0.22); k.box(0.7, 0.9, 1.86, P, 2.35, 0.82, 0, [0, 0, 0], 0.18);
    for (const s of [-1, 1]) { k.box(1.0, 0.7, 0.02, MAT.glassD, 1.65, 1.75, s * 0.96, [0, 0, 0], 0.005); } k.box(0.02, 0.8, 1.7, MAT.glassD, 2.33, 1.8, 0, [0, 0, -0.35], 0.005);
    k.box(0.5, 0.42, 1.4, MAT.seatM, 1.25, 0.95, 0, [0, 0, 0], 0.06); k.box(0.12, 0.6, 1.4, MAT.seatM, 1.0, 1.3, 0, [0, 0, 0.1], 0.04);
    k.box(0.18, 0.24, 1.94, MAT.plastic, 2.68, 0.45, 0, [0, 0, 0], 0.06); k.box(0.18, 0.24, 1.94, MAT.plastic, -2.52, 0.45, 0, [0, 0, 0], 0.06); lights(k, 2.66, -2.52, 0.85, 0.7, true); } },
  bus: { wb: 6.0, axles: [3.4, -2.6], track: 1.02, len: 11.6, wr: 0.48, seat: [4.6, 0.95, -0.6], logo: 'bus', build(k, P) {
    const C2 = paint(0xfff4e0); k.box(11.5, 1.2, 2.55, P, 0, 1.15, 0, [0, 0, 0], 0.3); k.box(11.4, 1.3, 2.5, C2, 0, 2.35, 0, [0, 0, 0], 0.34); k.box(11.2, 0.25, 2.4, P, 0, 3.08, 0, [0, 0, 0], 0.12);
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) k.box(1.15, 1.0, 0.03, MAT.glassD, 4.4 - i * 1.32, 2.35, s * 1.26, [0, 0, 0], 0.01); k.box(0.03, 1.2, 2.3, MAT.glassD, 5.76, 2.25, 0, [0, 0, 0], 0.01);
    for (const x of [4.9, 0.6]) k.box(1.1, 2.2, 0.04, MAT.plastic, x, 1.6, 1.26, [0, 0, 0], 0.02); k.box(0.2, 0.28, 2.58, MAT.plastic, 5.8, 0.5, 0, [0, 0, 0], 0.06); k.box(0.2, 0.28, 2.58, MAT.plastic, -5.8, 0.5, 0, [0, 0, 0], 0.06);
    k.box(0.06, 0.32, 1.6, paint(0x1a1a22), 5.79, 2.95, 0, [0, 0, 0], 0.02); lights(k, 5.78, -5.8, 0.85, 0.95, true); } },
  truck: { wb: 4.2, axles: [2.3, -1.9], track: 0.96, len: 7.4, wr: 0.46, seat: [2.6, 1.0, -0.45], logo: 'truck', build(k, P) {
    k.box(2.0, 2.3, 2.3, P, 2.65, 1.7, 0, [0, 0, 0], 0.26); k.box(0.02, 0.95, 2.0, MAT.glassD, 3.66, 2.25, 0, [0, 0, -0.2], 0.01); for (const s of [-1, 1]) k.box(0.9, 0.8, 0.02, MAT.glassD, 2.75, 2.25, s * 1.16, [0, 0, 0], 0.01);
    k.box(0.6, 0.5, 1.8, MAT.seatM, 2.55, 1.2, 0, [0, 0, 0], 0.06); k.box(5.0, 2.9, 2.45, MAT.white, -0.95, 2.1, 0, [0, 0, 0], 0.14); k.box(5.6, 0.36, 1.8, MAT.black, 0.3, 0.62, 0, [0, 0, 0], 0.08);
    k.box(0.2, 0.3, 2.3, MAT.plastic, 3.7, 0.55, 0, [0, 0, 0], 0.06); lights(k, 3.68, -3.47, 0.9, 0.85, true); } },
};
const logos = { van: canvasTex(1024, 384, (g) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 1024, 384); g.fillStyle = '#ffffff'; g.font = '900 120px Nunito'; g.fillText('BLOEMEN', 70, 170); g.fillStyle = '#ffd21a'; g.font = '900 72px Nunito'; g.fillText('fresh daily', 80, 270); for (let i = 0; i < 4; i++) { g.fillStyle = ['#ff3a8a', '#ffd21a', '#ff7a00', '#ffffff'][i]; g.beginPath(); g.arc(760 + i * 60, 220 - (i % 2) * 40, 40, 0, 7); g.fill(); } }),
  bus: canvasTex(2048, 256, (g) => { g.clearRect(0, 0, 2048, 256); g.fillStyle = '#ffffff'; g.font = '900 150px Nunito'; g.fillText('LIJN 7  ·  CENTRUM', 120, 190); }),
  truck: canvasTex(1024, 512, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#e8102e'; g.font = '900 150px Nunito'; g.fillText('KAAS', 80, 230); g.fillStyle = '#ffb800'; g.beginPath(); g.moveTo(640, 360); g.lineTo(960, 360); g.lineTo(960, 160); g.closePath(); g.fill(); g.fillStyle = '#ff9a00'; for (const [x, y] of [[880, 300], [930, 240], [840, 330]]) { g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); } g.fillStyle = '#1a3ad8'; g.font = '800 64px Nunito'; g.fillText('since 1902', 90, 360); }) };
export class Car { constructor(type, col, o = {}) { this.T = TYPES2[type]; this.type = type; this.grp = new THREE.Group(); this.body = new THREE.Group(); this.grp.add(this.body); scene.add(this.grp);
    const P = paint(new THREE.Color(col)); const k = new Kit(); this.T.build(k, P); k.build(this.body, { thick: 0.0026 }); this.paintMat = P;
    if (this.T.logo) { const L = this.T.logo, t = logos[L]; const dims = { van: [3.2, 1.2, -0.3, 1.5, 0.96], bus: [8.0, 1.0, 0, 1.18, 1.28], truck: [4.6, 2.3, -0.95, 2.1, 1.235] }[L];
      for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(dims[0], dims[1]), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, transparent: L !== 'truck' })); m.position.set(dims[2], dims[3], s * (dims[4] + 0.005)); m.rotation.y = s > 0 ? 0 : Math.PI; m.userData.outlineParameters = { visible: false }; this.body.add(m); } }
    const WK = this.T.wr > 0.4 ? W2 : W1; this.wheels = []; for (const ax of this.T.axles) for (const s of [-1, 1]) { const w = new THREE.Group(); WK.build(w, { thick: 0.002 }); w.position.set(ax, this.T.wr, s * this.T.track * 1.04); if (s < 0) w.rotation.y = Math.PI; this.grp.add(w); this.wheels.push(w); }
    this.brakeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.2), new THREE.MeshBasicMaterial({ color: 0xff3a2a, toneMapped: false })); this.brakeL.visible = false; this.body.add(this.brakeL); this.brakeL.position.set(-this.T.len / 2 - 0.04, 0.9, 0);
    this.grp.traverse(m => { if (m.isMesh && !m.userData.outlineParameters) m.userData.outlineParameters = { visible: false }; m.castShadow = true; }); this.grp.visible = false; }
  place(path, s, o = {}) { const wb = this.T.wb; const f = path.at(s + wb / 2), r = path.at(s - wb / 2); const fwd = f.clone().sub(r).normalize(); const right = new THREE.Vector3().crossVectors(fwd, V(0, 1, 0)).normalize(); const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    const m = new THREE.Matrix4().makeBasis(fwd, up, right); m.setPosition(f.clone().add(r).multiplyScalar(0.5).add(V(0, o.y || 0, 0))); this.grp.matrixAutoUpdate = false; this.grp.matrix.copy(m); this.grp.matrixWorldNeedsUpdate = true;
    const br = o.brake || 0; this.body.position.set(0, -br * 0.05, 0); this.body.rotation.z = -br * 0.04 + (o.pitch || 0); this.body.rotation.x = o.roll || 0;
    this.wheels.forEach((w, i) => { const sgn = i % 2 ? 1 : -1; w.rotation.set(0, sgn < 0 ? Math.PI : 0, 0); w.rotateZ(-(s / this.T.wr) * (sgn < 0 ? -1 : 1)); if (o.steer && i < 2) w.rotateY(o.steer); });
    this.brakeL.visible = br > 0.15; this.grp.visible = true; this.mat = m; return m; }
  hide() { this.grp.visible = false; } }
// ------------------------------------------------------------------ bicycle (rider card mounts at the saddle)
const FRAME_COLS = {};
export class Bike { constructor(col, o = {}) { this.grp = new THREE.Group(); scene.add(this.grp); const P = paint(new THREE.Color(col)); const k = new Kit(); const R = 0.34;
    const tube = (a, b, r = 0.025, m = P) => k.beam(V(...a), V(...b), r * 2, r * 2, m, r * 0.9);
    tube([0.55, R, 0], [0.05, R + 0.42, 0]); tube([0.05, R + 0.42, 0], [-0.12, R + 0.02, 0]); tube([-0.12, R + 0.02, 0], [0.5, R + 0.5, 0]); tube([0.5, R + 0.5, 0], [0.05, R + 0.42, 0]); tube([-0.55, R, 0], [-0.12, R + 0.02, 0]); tube([-0.55, R, 0], [-0.05, R + 0.5, 0]);
    tube([0.55, R, 0], [0.5, R + 0.62, 0], 0.022, MAT.chrome); tube([0.44, R + 0.66, -0.26], [0.44, R + 0.66, 0.26], 0.02, MAT.chrome); k.box(0.26, 0.07, 0.12, MAT.plastic, -0.08, R + 0.58, 0, [0, 0, 0], 0.03); tube([-0.05, R + 0.5, 0], [-0.08, R + 0.56, 0], 0.02, MAT.chrome);
    if (o.basket) k.box(0.32, 0.22, 0.36, paint(0x8a5a2a), 0.68, R + 0.58, 0, [0, 0, 0], 0.03); k.box(0.5, 0.04, 0.16, P, -0.4, R + 0.32, 0, [0, 0, 0], 0.02);
    k.build(this.grp, { thick: 0.0018 }); this.wheels = []; for (const x of [0.55, -0.55]) { const w = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(R - 0.02, 0.035, 8, 32), MAT.rubber); w.add(t); for (let i = 0; i < 12; i++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, R * 2 - 0.08, 4), MAT.hub); sp.rotation.z = i * Math.PI / 12; w.add(sp); } w.position.set(x, R, 0); this.grp.add(w); this.wheels.push(w); }
    this.crank = new THREE.Group(); this.crank.position.set(-0.12, R + 0.02, 0); for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.17, 0.03).translate(0, -0.085, 0), MAT.chrome); arm.position.z = s * 0.08; arm.rotation.z = s > 0 ? 0 : Math.PI; this.crank.add(arm); } this.grp.add(this.crank);
    this.grp.traverse(m => { if (m.isMesh) { m.castShadow = true; if (!m.userData.outlineParameters) m.userData.outlineParameters = { visible: false }; } }); this.grp.visible = false; this.wb = 1.1; }
  place(path, s, o = {}) { const f = path.at(s + 0.55), r = path.at(s - 0.55); const fwd = f.clone().sub(r).normalize(); const right = new THREE.Vector3().crossVectors(fwd, V(0, 1, 0)).normalize(); const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    const lean = o.lean || 0; const m = new THREE.Matrix4().makeBasis(fwd, up, right); m.setPosition(f.clone().add(r).multiplyScalar(0.5)); if (lean) m.multiply(new THREE.Matrix4().makeRotationX(lean)); this.grp.matrixAutoUpdate = false; this.grp.matrix.copy(m); this.grp.matrixWorldNeedsUpdate = true;
    for (const w of this.wheels) w.rotation.z = -s / 0.34; this.phase = s / 2.1 * Math.PI * 2; this.crank.rotation.z = -this.phase; this.grp.visible = true; this.mat = m; return m; }
  hide() { this.grp.visible = false; } }
// ------------------------------------------------------------------ scooter (moped) with a long ladder strapped to the rider's shoulder
export class Scooter { constructor(col) { this.grp = new THREE.Group(); scene.add(this.grp); const P = paint(new THREE.Color(col)); const k = new Kit();
    k.box(1.2, 0.3, 0.42, P, -0.05, 0.42, 0, [0, 0, 0], 0.12); k.box(0.5, 0.5, 0.44, P, -0.35, 0.62, 0, [0, 0, 0], 0.16); k.box(0.62, 0.12, 0.34, MAT.seatM, -0.3, 0.9, 0, [0, 0, 0], 0.05); k.beam(V(0.5, 0.4, 0), V(0.42, 1.12, 0), 0.08, 0.08, P); k.beam(V(0.42, 1.12, -0.32), V(0.42, 1.12, 0.32), 0.04, 0.04, MAT.chrome);
    k.add(new THREE.CircleGeometry(0.09, 16), MAT.head, [0.47, 1.0, 0], [0, Math.PI / 2, 0]); k.build(this.grp, { thick: 0.002 });
    const ld = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ color: lin('#e8b060'), roughness: 0.7 }); for (const z of [-0.2, 0.2]) { const r = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.07, 0.06), wood); r.position.z = z; ld.add(r); } for (let x = -2.4; x <= 2.4; x += 0.4) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.42), wood); r.position.x = x; ld.add(r); }
    ld.position.set(-0.1, 1.95, 0.32); ld.rotation.z = 0.04; this.grp.add(ld); this.ladder = ld;
    this.wheels = []; for (const x of [0.52, -0.55]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 10, 24), MAT.rubber); w.position.set(x, 0.29, 0); this.grp.add(w); this.wheels.push(w); }
    this.grp.traverse(m => { if (m.isMesh) { m.castShadow = true; if (!m.userData.outlineParameters) m.userData.outlineParameters = { visible: false }; } }); this.grp.visible = false; }
  place(path, s, o = {}) { const f = path.at(s + 0.55), r = path.at(s - 0.55); const fwd = f.clone().sub(r).normalize(); const right = new THREE.Vector3().crossVectors(fwd, V(0, 1, 0)).normalize(); const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    const m = new THREE.Matrix4().makeBasis(fwd, up, right); m.setPosition(f.clone().add(r).multiplyScalar(0.5)); this.grp.matrixAutoUpdate = false; this.grp.matrix.copy(m); this.grp.matrixWorldNeedsUpdate = true; for (const w of this.wheels) w.rotation.z = -s / 0.29; this.ladder.rotation.z = 0.04 + 0.02 * Math.sin(s * 3); this.grp.visible = true; this.mat = m; return m; }
  hide() { this.grp.visible = false; } }
// ------------------------------------------------------------------ stroller (pram) + shopping cart
export function makeStroller(col) { const g = new THREE.Group(); const P = paint(new THREE.Color(col)); const k = new Kit(); k.box(0.75, 0.38, 0.5, P, 0, 0.62, 0, [0, 0, 0], 0.14); k.add(new THREE.SphereGeometry(0.34, 16, 10, 0, Math.PI, 0, Math.PI / 2), P, [-0.2, 0.78, 0], [0, 0, Math.PI / 2 - 0.2], [1, 1, 0.75]);
  k.beam(V(-0.35, 0.7, -0.2), V(-0.62, 1.12, -0.2), 0.03, 0.03, MAT.chrome); k.beam(V(-0.35, 0.7, 0.2), V(-0.62, 1.12, 0.2), 0.03, 0.03, MAT.chrome); k.beam(V(-0.62, 1.12, -0.24), V(-0.62, 1.12, 0.24), 0.045, 0.045, MAT.plastic);
  for (const x of [0.28, -0.28]) for (const z of [-0.24, 0.24]) k.add(new THREE.TorusGeometry(0.12, 0.03, 8, 20), MAT.rubber, [x, 0.15, z]); for (const x of [0.28, -0.28]) for (const z of [-0.22, 0.22]) k.beam(V(x, 0.15, z), V(x * 0.6, 0.48, z), 0.025, 0.025, MAT.chrome);
  k.build(g, { thick: 0.0018 }); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(g); g.visible = false; return g; }
export function makeCart() { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: lin('#d8dce8'), metalness: 0.8, roughness: 0.25 }); const k = new Kit();
  for (const [a, b] of [[[0.45, 0.45, -0.3], [0.45, 1.0, -0.33]], [[0.45, 0.45, 0.3], [0.45, 1.0, 0.33]], [[-0.45, 0.45, -0.3], [-0.5, 1.0, -0.33]], [[-0.45, 0.45, 0.3], [-0.5, 1.0, 0.33]], [[0.45, 1.0, -0.33], [-0.5, 1.0, -0.33]], [[0.45, 1.0, 0.33], [-0.5, 1.0, 0.33]], [[0.45, 0.45, -0.3], [-0.45, 0.45, -0.3]], [[0.45, 0.45, 0.3], [-0.45, 0.45, 0.3]], [[-0.5, 1.0, -0.33], [-0.5, 1.0, 0.33]], [[0.45, 1.0, -0.33], [0.45, 1.0, 0.33]]]) k.beam(V(...a), V(...b), 0.025, 0.025, m);
  for (let x = -0.4; x <= 0.4; x += 0.1) { k.beam(V(x, 0.45, -0.3), V(x, 1.0, -0.33), 0.01, 0.01, m); k.beam(V(x, 0.45, 0.3), V(x, 1.0, 0.33), 0.01, 0.01, m); } k.beam(V(-0.62, 1.12, -0.28), V(-0.62, 1.12, 0.28), 0.04, 0.04, paint(0xe8102e)); k.beam(V(-0.5, 1.0, -0.28), V(-0.62, 1.12, -0.28), 0.02, 0.02, m); k.beam(V(-0.5, 1.0, 0.28), V(-0.62, 1.12, 0.28), 0.02, 0.02, m);
  for (const x of [0.4, -0.4]) for (const z of [-0.26, 0.26]) { k.beam(V(x, 0.45, z), V(x, 0.1, z), 0.02, 0.02, m); k.add(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 12), MAT.rubber, [x, 0.07, z], [Math.PI / 2, 0, 0]); }
  k.build(g, { thick: 0.0016, ink: false }); scene.add(g); return g; }
