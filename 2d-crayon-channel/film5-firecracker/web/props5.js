// Film 5 props: held props for the cut-out cast, the pole + nitro drum, the torpedo, the explainer candle with its flame layer,
// the fire-triangle lines, the explainer shock sphere.
import * as THREE from 'three';
import { scene } from '/web/world.js';
import { M, ground, W0, CAMP } from '/web/field.js';
import { Kit, V } from '/web/kit.js';
import { HELD } from '/web/rc/rig.js';
const kitG = (k, g, o = {}) => k.build(g, { thick: 0.0024, ...o });
const heldMesh = (() => { const cache = {}; return (name, build) => { if (!cache[name]) { const g = new THREE.Group(); build(g); cache[name] = g; } return cache[name].clone(); }; })();
HELD.nozzle = (h) => h.add(heldMesh('nozzle', g => { const k = new Kit(); k.add(new THREE.CylinderGeometry(0.03, 0.06, 0.34, 10), M.brass, [0, 0.12, 0.02], [0, 0, -0.6]); k.add(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 10), M.canvasD, [-0.12, -0.12, 0.02], [0, 0, -0.6]); kitG(k, g); }));
HELD.wrench = (h) => h.add(heldMesh('wrench', g => { const k = new Kit(); k.box(0.05, 0.5, 0.04, M.brass, 0, -0.18, 0.02, [0, 0, 0], 0.012); k.add(new THREE.TorusGeometry(0.07, 0.025, 6, 12, Math.PI * 1.5), M.brass, [0, 0.1, 0.02]); kitG(k, g); }));
HELD.bucket = (h) => h.add(heldMesh('bucket', g => { const k = new Kit(); k.cylY(0.13, 0.1, 0.22, M.wood, 0, -0.16, 0.02, 12); k.add(new THREE.TorusGeometry(0.12, 0.01, 4, 12, Math.PI), M.iron, [0, -0.05, 0.02]); kitG(k, g); }));
HELD.match = (h) => h.add(heldMesh('match', g => { const k = new Kit(); k.box(0.012, 0.12, 0.012, M.woodL, 0, 0.02, 0.02, [0, 0, 0], 0.003); k.sphere(0.018, M.red, 0, 0.09, 0.02); kitG(k, g); }));
HELD.nitro = (h) => h.add(heldMesh('nitro', g => { const k = new Kit(); k.cylY(0.17, 0.17, 0.32, M.red, 0, -0.24, 0.04, 16); k.cylY(0.18, 0.18, 0.035, M.iron, 0, -0.11, 0.04, 16); k.cylY(0.18, 0.18, 0.035, M.iron, 0, -0.37, 0.04, 16); k.cylY(0.175, 0.175, 0.09, M.cream, 0, -0.24, 0.04, 16); k.cylY(0.03, 0.03, 0.05, M.iron, 0.07, -0.06, 0.04, 8); k.beam(V(0.07, -0.05, 0.04), V(0.13, 0.07, 0.06), 0.018, 0.018, M.black, 0.005); kitG(k, g); }));
// ---------------------------------------------------------------- the long pole with the nitro drum hanging off its end (placed from Gus's hands each frame)
export const POLE = new THREE.Group(); scene.add(POLE); POLE.visible = false;
export const POLE_LEN = 6.2;
export const DRUM = new THREE.Group(); POLE.add(DRUM);
{ const k = new Kit(); k.beam(V(0, 0, 0), V(POLE_LEN, 0, 0), 0.08, 0.08, M.woodL, 0.03); k.build(POLE);
  const d = new Kit(); d.cylY(0.34, 0.34, 0.62, M.red, 0, -0.95, 0, 18); for (const y of [-0.72, -1.18]) d.add(new THREE.TorusGeometry(0.345, 0.025, 6, 20), M.iron, [0, y, 0], [Math.PI / 2, 0, 0]);
  d.beam(V(0, 0, 0), V(0, -0.64, 0), 0.02, 0.02, M.rope, 0.01); d.box(0.24, 0.07, 0.24, M.white, 0, -0.62, 0, [0, 0, 0], 0.02); d.build(DRUM); DRUM.position.set(POLE_LEN, 0, 0); }
/** hands = world point of the hands, aim = world point the pole points at (horizontal), sway = small swing of the drum */
export function setPole(on, hands, aim, sway = 0) { POLE.visible = on; if (!on) return; POLE.position.copy(hands); POLE.rotation.set(0, Math.atan2(-(aim.z - hands.z), aim.x - hands.x), 0.05); DRUM.rotation.set(sway * 0.4, 0, sway); }
export function drumWorld() { POLE.updateMatrixWorld(true); return V(0, -0.95, 0).applyMatrix4(DRUM.matrixWorld); }
// ---------------------------------------------------------------- the torpedo (well-shooting shell) lowered into W0, on a line from the crown block
export const TORP = new THREE.Group(); scene.add(TORP); TORP.visible = false;
{ const k = new Kit(); k.cylY(0.12, 0.12, 1.2, M.brass, 0, -0.6, 0, 12); k.add(new THREE.ConeGeometry(0.12, 0.25, 12), M.brass, [0, -1.32, 0], [Math.PI, 0, 0]); k.build(TORP); }
export const TLINE = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 5), M.rope); scene.add(TLINE); TLINE.visible = false; TLINE.userData.outlineParameters = { visible: false };
export function setTorpedo(on, depth) { TORP.visible = TLINE.visible = on; if (!on) return; const top = V(W0.x, W0.y + 21, W0.z), y = W0.y + 9 - depth; TORP.position.set(W0.x, y, W0.z); const L = top.y - y; TLINE.position.set(W0.x, y + L / 2, W0.z); TLINE.scale.set(1, L, 1); }
// ---------------------------------------------------------------- the explainer candle (on a crate at the camp) and its glowing flame layer
export const XC = V(-24.5, 0, 23.5); XC.y = ground(XC.x, XC.z);
export const XCANDLE = new THREE.Group(); XCANDLE.position.copy(XC); scene.add(XCANDLE);
{ const k = new Kit(); k.box(0.9, 0.8, 0.7, M.plank, 0, 0.4, 0, [0, 0.3, 0], 0.04); k.cylY(0.05, 0.05, 0.28, M.cream, 0, 0.94, 0, 14); k.cylY(0.12, 0.12, 0.02, M.brass, 0, 0.81, 0, 16); k.cylY(0.006, 0.006, 0.05, M.black, 0, 1.1, 0, 5); k.build(XCANDLE); }
export const XFLAME_AT = V(XC.x, XC.y + 1.11, XC.z);
const layerM = new THREE.MeshBasicMaterial({ color: '#7ad8ff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.BackSide });
export const XLAYER = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), layerM); XLAYER.scale.set(0.05, 0.12, 0.05); XLAYER.userData.outlineParameters = { visible: false }; XLAYER.userData.noProbe = true; scene.add(XLAYER); XLAYER.visible = false;
export function setLayer(on, at, k) { XLAYER.visible = on && k > 0.01; if (!XLAYER.visible) return; XLAYER.position.copy(at).add(V(0, 0.06, 0)); layerM.opacity = 0.55 * k; }
// ---------------------------------------------------------------- the fire triangle (three glowing edges) around the burning well
const triM = new THREE.MeshBasicMaterial({ color: '#ffd84a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
export const TRI = new THREE.Group(); scene.add(TRI); TRI.visible = false; export const TRI_P = [];
export function buildTri(center, r, y) { for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; TRI_P.push(V(center.x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85 + r * 0.6, center.z)); }
  for (let i = 0; i < 3; i++) { const a = TRI_P[i], b = TRI_P[(i + 1) % 3], m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, a.distanceTo(b), 8), triM); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); m.userData.outlineParameters = { visible: false }; m.userData.noProbe = true; m.userData.i = i; TRI.add(m); } }
export function setTri(t, t0, on) { TRI.visible = on; if (!on) return; TRI.children.forEach(m => { const u = Math.min(1, Math.max(0, (t - t0 - m.userData.i * 0.55) / 0.4)); m.scale.set(1, Math.max(0.001, u), 1); }); triM.opacity = 0.9; }
// ---------------------------------------------------------------- explainer shock sphere (the "breath into a blast")
const shockM = new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, wireframe: false });
export const SHOCK = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), shockM); SHOCK.userData.outlineParameters = { visible: false }; SHOCK.userData.noProbe = true; scene.add(SHOCK); SHOCK.visible = false;
export function setShock(t, t0, at, dur = 1.6) { const a = t - t0; SHOCK.visible = a > 0 && a < dur; if (!SHOCK.visible) return; const u = a / dur; SHOCK.position.copy(at); SHOCK.scale.setScalar(1 + 16 * Math.pow(u, 0.6)); shockM.opacity = 0.32 * (1 - u); }
