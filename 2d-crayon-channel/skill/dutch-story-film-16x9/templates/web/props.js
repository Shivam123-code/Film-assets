// Crossing furniture (BEFORE), fountain + square furniture (AFTER), night works, interiors, supermarket lot, highway.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { scene, load } from '/web/world.js';
import { LAY, GRP, MATS, canvasTex, planeUV, Acc, V, texMat, SPECIAL } from '/web/town.js';
const { P, RC, CW, BK } = LAY;
const lin = h => new THREE.Color(h);
const noInk = o => { o.traverse?.(m => { if (m.isMesh) m.userData.outlineParameters = { visible: false }; }); if (o.isMesh) o.userData.outlineParameters = { visible: false }; return o; };
const paint = (c, o = {}) => { const m = new THREE.MeshPhysicalMaterial({ color: lin(c), roughness: 0.48, clearcoat: 0.3, clearcoatRoughness: 0.35, ...o }); m.userData.ink = true; return m; };
const RB = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, Math.min(w, h, d) * 0.3));
const mesh = (geo, mat, x = 0, y = 0, z = 0, ink = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; m.userData.outlineParameters = { visible: ink && mat.userData.ink === true, thickness: 0.002 }; return m; };
// ================================================================== road markings: one big canvas for the square + arms
export const MARK = { u: { uWipe: { value: 0 } } };
function markCanvas(g, S, ox, oz, scale) { // draws all BEFORE markings; world (x,z) -> canvas ((x-ox)*scale, (z-oz)*scale)
  const X = x => (x - ox) * scale, Z = z => (z - oz) * scale, m = v => v * scale;
  g.clearRect(0, 0, S, S); g.lineCap = 'butt';
  const white = '#d9d4c8', yellow = '#e8b818';
  // zebra crossings on all four arms (at 9.6..13.2 from centre)
  const zebra = (ax) => { for (const s of [-1, 1]) for (let i = -CW + 0.2; i < CW; i += 0.9) { g.fillStyle = white; if (ax === 'z') g.fillRect(X(i), Z(s > 0 ? 9.6 : -13.2), m(0.5), m(3.6)); else g.fillRect(X(s > 0 ? 9.6 : -13.2), Z(i), m(3.6), m(0.5)); } };
  zebra('z'); zebra('x');
  // stop lines + shark teeth
  g.fillStyle = white; for (const s of [-1, 1]) { g.fillRect(X(s > 0 ? -CW : 0), Z(s * 14.2 - 0.2 * (s > 0 ? 0 : 1)), m(CW), m(0.4)); g.fillRect(X(s * 14.2 - (s > 0 ? 0 : 0.4)), Z(s > 0 ? 0 : -CW), m(0.4), m(CW)); }
  // lane centre lines (yellow, double) and lane dashes (white) out to the edge of the square
  for (const s of [-1, 1]) { g.fillStyle = yellow; for (const o of [-0.16, 0.08]) { g.fillRect(X(o), Z(s > 0 ? 14.6 : -P - 30), m(0.1), m(P + 30 - 14.6)); g.fillRect(X(s > 0 ? 14.6 : -P - 30), Z(o), m(P + 30 - 14.6), m(0.1)); }
    g.fillStyle = white; for (let d = 15; d < P + 30; d += 3) { for (const e of [-CW + 0.12, CW - 0.24]) { g.fillRect(X(e), Z(s * d - (s < 0 ? 1.5 : 0)), m(0.12), m(1.5)); g.fillRect(X(s * d - (s < 0 ? 1.5 : 0)), Z(e), m(1.5), m(0.12)); } } }
  // turn arrows painted in each approach lane
  const arrow = (x, z, rot, kind) => { g.save(); g.translate(X(x), Z(z)); g.rotate(rot); g.fillStyle = white; g.beginPath(); const L = m(4.2), w = m(0.3);
    g.rect(-w / 2, -L / 2 + m(1.4), w, L - m(1.4)); if (kind === 'S' || kind === 'SL' || kind === 'SR') { g.moveTo(0, -L / 2); g.lineTo(m(0.6), -L / 2 + m(1.4)); g.lineTo(-m(0.6), -L / 2 + m(1.4)); }
    if (kind === 'L' || kind === 'SL') { g.rect(-m(1.2), -m(0.15), m(1.2), w); g.moveTo(-m(1.9), 0); g.lineTo(-m(1.15), -m(0.65)); g.lineTo(-m(1.15), m(0.65)); }
    if (kind === 'R' || kind === 'SR') { g.rect(0, -m(0.15), m(1.2), w); g.moveTo(m(1.9), 0); g.lineTo(m(1.15), -m(0.65)); g.lineTo(m(1.15), m(0.65)); } g.fill(); g.restore(); };
  arrow(-1.7, -19, Math.PI, 'SL'); arrow(1.7, 19, 0, 'SL'); arrow(19, -1.7, -Math.PI / 2, 'SR'); arrow(-19, 1.7, Math.PI / 2, 'SR');
  // bike symbols on the red lanes
  g.strokeStyle = white; g.lineWidth = m(0.12); for (const [x, z] of [[-CW - BK / 2, 18], [CW + BK / 2, -18], [18, CW + BK / 2], [-18, -CW - BK / 2]]) { for (const dx of [-0.45, 0.45]) { g.beginPath(); g.arc(X(x + dx), Z(z), m(0.35), 0, 7); g.stroke(); } g.beginPath(); g.moveTo(X(x - 0.45), Z(z)); g.lineTo(X(x), Z(z - 0.5)); g.lineTo(X(x + 0.45), Z(z)); g.stroke(); }
}
function markings() { const S = 4096, ext = P + 30, scale = S / (2 * ext); const tex = canvasTex(S, S, (g) => markCanvas(g, S, -ext, -ext, scale)); tex.anisotropy = 16;
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.9, specularIntensity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  mat.onBeforeCompile = (sh) => { sh.uniforms.uWipe = MARK.u.uWipe; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP2;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP2 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP2; uniform float uWipe;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat nz = fract(sin(dot(floor(vWP2.xz * 1.7), vec2(12.9898, 78.233))) * 43758.5453); if (length(vWP2.xz) / 60.0 + nz * 0.35 < uWipe * 1.4 - 0.05) discard;\n'); };
  mat.customProgramCacheKey = () => 'markWipe'; const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * ext, 2 * ext).rotateX(-Math.PI / 2), mat); m.position.y = 0.014; m.receiveShadow = true; noInk(m); GRP.before.add(m); MARK.mesh = m; MARK.tex = tex; MARK.draw = markCanvas; }
markings();
// ================================================================== traffic lights (lamp materials shared per phase so the app can cycle them)
const LENS = { '#ff1a10': ['#ffd8b8', '#ff3a14', '#c80e06', '#5a0603'], '#ffb000': ['#fff0b8', '#ffb000', '#c87000', '#5a3000'], '#20ff60': ['#d0ffcc', '#2cf060', '#00a836', '#00521c'], '#ff2a20': ['#ffd8b8', '#ff3a14', '#c80e06', '#5a0603'], '#30ff70': ['#d0ffcc', '#2cf060', '#00a836', '#00521c'] };
const lensTex = (c) => { const st = LENS[c]; if (!st) return null; return canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, st[0]); gr.addColorStop(0.32, st[1]); gr.addColorStop(0.8, st[2]); gr.addColorStop(1, st[3]); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }); };
const lampMat = (c) => { const t = lensTex(c); return new THREE.MeshStandardMaterial({ color: lin('#202028'), emissive: t ? new THREE.Color(1, 1, 1) : lin(c), emissiveMap: t, emissiveIntensity: 0.06, roughness: 0.25 }); };
export const LAMPS = { A: { r: lampMat('#ff1a10'), y: lampMat('#ffb000'), g: lampMat('#20ff60') }, B: { r: lampMat('#ff1a10'), y: lampMat('#ffb000'), g: lampMat('#20ff60') }, arrow: lampMat('#20ff60'), pedR: lampMat('#ff2a20'), pedG: lampMat('#30ff70'), beep: lampMat('#ff8a00'), X: { r: lampMat('#ff1a10'), y: lampMat('#ffb000'), g: lampMat('#20ff60') } };
export const POLES = []; // each: group with userData.fly for the removal animation
const POLE = paint('#2a2c38', { roughness: 0.4 }), HOUSING = paint('#16161c'), BACK = paint('#ffd21a'), WHITE = paint('#f6f6f0');
function head(set, arrowLamp) { const h = new THREE.Group(); h.add(mesh(RB(0.62, 1.95, 0.5, 0.12), BACK, 0, 0, -0.08)); h.add(mesh(RB(0.44, 1.7, 0.42, 0.1), HOUSING, 0, 0, 0));
  [['r', 0.52], ['y', 0], ['g', -0.52]].forEach(([k, y]) => { h.add(mesh(new THREE.CircleGeometry(0.17, 24), set[k], 0, y, 0.215, false)); const v = mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.24, 24, 1, true, -Math.PI / 2, Math.PI), HOUSING, 0, y + 0.06, 0.3); v.rotation.x = Math.PI / 2; v.rotation.y = Math.PI; h.add(v); });
  if (arrowLamp) { const a = mesh(new THREE.CircleGeometry(0.15, 24), arrowLamp, 0.45, -0.52, 0.215, false); h.add(mesh(RB(0.4, 0.42, 0.42, 0.1), HOUSING, 0.45, -0.52, 0)); h.add(a); }
  return h; }
function signTex(kind) { return canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.lineJoin = 'round';
  if (kind === '30') { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 30; g.strokeStyle = '#e8102e'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.fillStyle = '#111'; g.font = '900 112px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('30', 128, 136); }
  if (kind === 'yield') { g.fillStyle = '#e8102e'; g.beginPath(); g.moveTo(10, 24); g.lineTo(246, 24); g.lineTo(128, 236); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(52, 46); g.lineTo(204, 46); g.lineTo(128, 182); g.closePath(); g.fill(); }
  if (kind === 'watch') { g.fillStyle = '#ffd21a'; g.beginPath(); g.roundRect(8, 8, 240, 240, 26); g.fill(); g.lineWidth = 12; g.strokeStyle = '#111'; g.stroke(); g.fillStyle = '#111'; g.font = '900 46px Nunito'; g.textAlign = 'center'; g.fillText('WATCH', 128, 78); g.fillText('FOR', 128, 128); g.fillText('SIGNS!', 128, 178);
    g.beginPath(); g.ellipse(128, 215, 34, 16, 0, 0, 7); g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(128, 215, 9, 0, 7); g.fill(); }
  if (kind === 'keepR' || kind === 'keepL') { g.fillStyle = '#1a50d8'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke(); g.save(); g.translate(128, 128); g.rotate(kind === 'keepR' ? Math.PI / 4 : -Math.PI / 4); g.fillStyle = '#fff'; g.fillRect(-14, -20, 28, 90); g.beginPath(); g.moveTo(-46, -16); g.lineTo(46, -16); g.lineTo(0, -76); g.closePath(); g.fill(); g.restore(); }
  if (kind === 'noentry') { g.fillStyle = '#e8102e'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(40, 108, 176, 40); }
  if (kind === 'ped') { g.fillStyle = '#1a50d8'; g.fillRect(8, 8, 240, 240); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(128, 30); g.lineTo(228, 220); g.lineTo(28, 220); g.closePath(); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(132, 96, 14, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(128, 112); g.lineTo(118, 160); g.lineTo(96, 200); g.moveTo(118, 160); g.lineTo(146, 198); g.moveTo(124, 128); g.lineTo(150, 150); g.stroke(); }
  if (kind === 'bike') { g.fillStyle = '#1a50d8'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 12; for (const x of [78, 178]) { g.beginPath(); g.arc(x, 150, 38, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(78, 150); g.lineTo(118, 100); g.lineTo(168, 100); g.lineTo(178, 150); g.moveTo(118, 100); g.lineTo(128, 150); g.lineTo(168, 100); g.stroke(); }
  if (kind === 'slow') { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(128, 12); g.lineTo(246, 228); g.lineTo(10, 228); g.closePath(); g.fill(); g.lineWidth = 22; g.strokeStyle = '#e8102e'; g.stroke(); g.fillStyle = '#111'; g.font = '900 40px Nunito'; g.textAlign = 'center'; g.fillText('SLOW', 128, 180); g.font = '900 72px Nunito'; g.fillText('!', 128, 140); }
  if (kind === 'camera') { g.fillStyle = '#1a50d8'; g.fillRect(8, 8, 240, 240); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(46, 92, 130, 86, 14); g.fill(); g.beginPath(); g.moveTo(176, 118); g.lineTo(220, 96); g.lineTo(220, 174); g.lineTo(176, 152); g.closePath(); g.fill(); g.fillStyle = '#1a50d8'; g.beginPath(); g.arc(110, 135, 26, 0, 7); g.fill(); }
}); }
const SIGNMAT = {}; const signMat = k => SIGNMAT[k] || (SIGNMAT[k] = new THREE.MeshStandardMaterial({ map: signTex(k), transparent: true, alphaTest: 0.5, roughness: 0.45, side: THREE.DoubleSide }));
export const SIGNS = [];
export function sign(kind, x, z, ry, h = 2.6, size = 0.9, grp = GRP.before) { const g = new THREE.Group(); g.position.set(x, 0.15, z); g.rotation.y = ry;
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 10), POLE, 0, h / 2, 0)); const p = mesh(new THREE.PlaneGeometry(size, size), signMat(kind), 0, h, 0.06, false); g.add(p); const b = mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ color: lin('#9aa0aa'), roughness: 0.5, side: THREE.DoubleSide }), 0, h, 0.05, false); b.rotation.y = Math.PI; g.add(b);
  grp.add(g); SIGNS.push(g); g.userData.home = g.position.clone(); return g; }
export function lightPole(x, z, ry, set, o = {}) { const g = new THREE.Group(); g.position.set(x, 0.15, z); g.rotation.y = ry; const hh = o.h || 3.2;
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, hh, 12), POLE, 0, hh / 2, 0)); for (let i = 0; i < 3; i++) g.add(mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.18, 12), WHITE, 0, 0.4 + i * 0.5, 0));
  const hd = head(set, o.arrow ? LAMPS.arrow : null); hd.position.set(0, hh - 0.6, 0.3); g.add(hd);
  if (o.ped) { const ph = new THREE.Group(); ph.add(mesh(RB(0.36, 0.7, 0.3, 0.08), HOUSING)); ph.add(mesh(new THREE.CircleGeometry(0.11, 20), LAMPS.pedR, 0, 0.16, 0.155, false)); ph.add(mesh(new THREE.CircleGeometry(0.11, 20), LAMPS.pedG, 0, -0.16, 0.155, false)); ph.position.set(0, 2.0, o.ped); ph.rotation.y = o.ped < 0 ? Math.PI : 0; g.add(ph); }
  if (o.beep) { const bx = new THREE.Group(); bx.add(mesh(RB(0.26, 0.4, 0.16, 0.05), paint('#ffd21a'))); bx.add(mesh(new THREE.CircleGeometry(0.06, 16), LAMPS.beep, 0, 0.08, 0.085, false)); bx.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), paint('#1a1a20'), 0, -0.07, 0.085)); bx.children[2].rotation.x = Math.PI / 2; bx.position.set(0.12, 1.15, o.beep); bx.rotation.y = o.beep < 0 ? Math.PI : 0; g.add(bx); POLES.beepBox = POLES.beepBox || []; POLES.beepBox.push(bx); }
  if (o.gantry) { const L = o.gantry; g.add(mesh(new THREE.CylinderGeometry(0.12, 0.15, 6.2, 12), POLE, 0, 3.1, 0)); const arm = mesh(new THREE.CylinderGeometry(0.09, 0.09, Math.abs(L), 10), POLE, L / 2, 6.0, 0); arm.rotation.z = Math.PI / 2; g.add(arm);
    for (const ax of [L * 0.45, L * 0.85]) { const h2 = head(set, LAMPS.arrow); h2.position.set(ax, 5.0, 0.25); g.add(h2); } g.add(mesh(RB(Math.abs(L) * 0.5, 0.5, 0.06), paint('#1a50d8'), L * 0.62, 6.45, 0.1)); }
  GRP.before.add(g); POLES.push(g); g.userData.home = g.position.clone(); return g; }
function crossingFurniture() { const c = CW + BK + 0.6; // pole positions on the corner pavements, facing approaching traffic
  // southbound traffic (moving +z, coming from -z) sees poles at z = -c; phase A = N/S, phase B = E/W
  lightPole(-c, -14.6, Math.PI, LAMPS.A, { arrow: 1, ped: -0.2, beep: 0.18 }); lightPole(c, 14.6, 0, LAMPS.A, { arrow: 1, ped: -0.2, beep: 0.18 });
  lightPole(14.6, -c, Math.PI / 2, LAMPS.B, { arrow: 1, ped: -0.2 }); lightPole(-14.6, c, -Math.PI / 2, LAMPS.B, { arrow: 1, ped: -0.2 });
  lightPole(-c, -16.2, Math.PI, LAMPS.A, { gantry: -4.6 }); lightPole(c, 16.2, 0, LAMPS.A, { gantry: -4.6 });
  lightPole(c, c, -Math.PI / 2, LAMPS.B, { h: 3.4 }); lightPole(-c, -c, Math.PI / 2, LAMPS.B, { h: 3.4 });
  // the sign forest
  const sc = c + 0.7; [['30', -sc, -18.4, Math.PI], ['yield', -sc - 0.9, -18.6, Math.PI], ['watch', -sc - 1.8, -19.2, Math.PI - 0.2], ['yield', sc, 18.4, 0], ['keepR', sc + 0.9, 18.6, 0], ['ped', sc + 1.8, 13.8, 0], ['bike', 18.4, -sc, Math.PI / 2], ['noentry', 18.6, -sc - 0.9, Math.PI / 2], ['yield', -18.4, sc, -Math.PI / 2], ['30', -18.6, sc + 0.9, -Math.PI / 2], ['watch', -19.2, sc + 1.8, -Math.PI / 2 + 0.2], ['keepL', -sc, -8.8, Math.PI]].forEach(([k, x, z, ry], i) => sign(k, x, z, ry, 2.4 + (i % 3) * 0.35));
}
crossingFurniture();
// pedestrian guard railings around the corners (leave gaps at the zebras)
export const RAILS = [];
function railings() { const RAIL = paint('#e8eef8', { roughness: 0.35 }); RAIL.userData.ink = true; const RED = paint('#e8102e');
  const seg = (x0, z0, x1, z1) => { const g = new THREE.Group(); const L = Math.hypot(x1 - x0, z1 - z0); g.position.set((x0 + x1) / 2, 0.15, (z0 + z1) / 2); g.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    for (const y of [0.45, 1.0]) g.add(mesh(RB(L, 0.07, 0.07, 0.03), y > 0.9 ? RED : RAIL, 0, y, 0)); for (let s = -L / 2; s <= L / 2 + 0.01; s += 1.2) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), RAIL, s, 0.5, 0)); for (let s = -L / 2 + 0.3; s < L / 2; s += 0.3) g.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 6), RAIL, s, 0.72, 0));
    GRP.before.add(g); RAILS.push(g); g.userData.home = g.position.clone(); };
  const e = CW + BK + 0.35; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { seg(sx * e, sz * 14, sx * e, sz * (P - 1)); seg(sx * 14, sz * e, sx * (P - 1), sz * e); seg(sx * e, sz * e, sx * e, sz * 9.2); seg(sx * e, sz * e, sx * 9.2, sz * e); } }
railings();
// ================================================================== fountain (AFTER) — basin + animated arcing jets (deterministic droplets)
export const FOUNT = { on: 1 };
function fountain() { const g = new THREE.Group(); GRP.after.add(g); const stone = new THREE.MeshStandardMaterial({ color: lin('#d6c4a8'), roughness: 0.75 }); stone.userData.ink = true;
  const rim = mesh(new THREE.LatheGeometry([[4.2, 0], [4.6, 0], [4.7, 0.35], [4.6, 0.62], [4.3, 0.66], [4.15, 0.5]].map(([a, b]) => new THREE.Vector2(a, b)), 72), stone, 0, 0.16, 0); g.add(rim);
  const inner = mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.3, 72), new THREE.MeshStandardMaterial({ color: lin('#2a7ac8'), roughness: 0.4 }), 0, 0.2, 0, false); g.add(inner);
  const wmat = MATS.water.clone(); wmat.normalMap = (() => { const t = canvasTex(256, 256, (c) => { const im = c.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const a = Math.sin(x * 0.15) * Math.cos(y * 0.11) + Math.sin((x + y) * 0.07); const i = (y * 256 + x) * 4; im.data[i] = 128 + a * 40; im.data[i + 1] = 128 + Math.cos(x * 0.13 - y * 0.09) * 40; im.data[i + 2] = 255; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); }, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })();
  const water = mesh(new THREE.CircleGeometry(4.18, 72).rotateX(-Math.PI / 2), wmat, 0, 0.62, 0, false); g.add(water); FOUNT.water = water; FOUNT.wtex = wmat.normalMap;
  const ped = mesh(new THREE.LatheGeometry([[0.9, 0], [0.7, 0.4], [0.45, 1.1], [1.4, 1.3], [1.5, 1.45], [0.35, 1.5], [0.25, 2.2], [0.6, 2.35], [0.12, 2.5]].map(([a, b]) => new THREE.Vector2(a, b)), 40), stone, 0, 0.5, 0); g.add(ped);
  const dg = new THREE.SphereGeometry(0.07, 8, 6); const dm = new THREE.MeshStandardMaterial({ color: lin('#c8e8ff'), emissive: lin('#7ac8ff'), emissiveIntensity: 0.12, roughness: 0.1, transparent: true, opacity: 0.85 });
  FOUNT.N = 1400; FOUNT.drops = new THREE.InstancedMesh(dg, dm, FOUNT.N); FOUNT.drops.frustumCulled = false; noInk(FOUNT.drops); g.add(FOUNT.drops); FOUNT.grp = g; }
fountain();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
export function updateFountain(t, on = 1) { if (!FOUNT.grp.visible) return; FOUNT.wtex.offset.set(t * 0.03, t * 0.021); let n = 0; const jets = [];
  jets.push({ o: [0, 3.0, 0], v: [0, 6.2, 0], spread: 0.25, k: 260, life: 1.25 }); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; jets.push({ o: [Math.cos(a) * 4.05, 0.85, Math.sin(a) * 4.05], v: [-Math.cos(a) * 1.55, 3.4, -Math.sin(a) * 1.55], spread: 0.08, k: 110, life: 0.9 }); }
  for (const [ji, j] of jets.entries()) { for (let i = 0; i < j.k && n < FOUNT.N; i++) { const ph = (t / j.life + i / j.k * 7.13 + ji * 0.37) % 1; const u = ph * j.life; const hs = Math.sin(i * 12.9898 + ji * 78.233) * 43758.5453; const r1 = hs - Math.floor(hs), r2 = (hs * 7.1) % 1;
      const vx = j.v[0] + (r1 - 0.5) * j.spread * 2, vz = j.v[2] + (r2 - 0.5) * j.spread * 2, vy = j.v[1] * (0.92 + 0.16 * r1) * on; const y = j.o[1] + vy * u - 4.9 * u * u; if (y < 0.6 || on < 0.05) continue;
      _p.set(j.o[0] + vx * u, y, j.o[2] + vz * u); const sp = Math.hypot(vx, vy - 9.8 * u, vz); _s.set(1, 1 + sp * 0.18, 1); _q.setFromUnitVectors(V(0, 1, 0), V(vx, vy - 9.8 * u, vz).normalize()); _m.compose(_p, _q, _s); FOUNT.drops.setMatrixAt(n++, _m); } }
  FOUNT.drops.count = n; FOUNT.drops.instanceMatrix.needsUpdate = true; }
// ================================================================== street furniture (glTF) — shared by both states where sensible
export const FURN = {};
async function furniture() { const lamp = await load('street_lamp_02'); const bench = await load('painted_wooden_bench'); const planter = await load('planter_box_01'); const bin = await load('metal_trash_can'); const terr = await load('outdoor_table_chair_set_01'); const camM = await load('security_camera_01');
  const place = (src, grp, x, z, ry, s = 1, y = 0.16) => { const o = src.clone(); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); grp.add(o); return o; };
  const bb = new THREE.Box3().setFromObject(lamp); const lh = bb.max.y - bb.min.y; const ls = 5.2 / lh;
  for (const s of [-1, 1]) for (let d = P + 8; d < P + 110; d += 16) { place(lamp, GRP.town, s * 6.4, -d, 0, ls); place(lamp, GRP.town, -d, s * 6.4, 0, ls); place(lamp, GRP.town, d, s * 6.4, 0, ls); if (d < 60) place(lamp, GRP.town, s * 6.4, d, 0, ls); }
  for (const [x, z] of [[-22, -22], [22, -22], [-22, 22], [22, 22], [-12, -20], [12, 20], [20, -12], [-20, 12]]) place(lamp, GRP.after, x, z, 0, ls);
  for (const [x, z, ry] of [[-17, -23.5, 0], [-12, 23.5, Math.PI], [23.5, 15, -Math.PI / 2], [-23.5, -14, Math.PI / 2], [14, 14.5, Math.PI], [-14, -14.5, 0]]) place(bench, GRP.after, x, z, ry, 1);
  for (const [x, z] of [[-23, -9.6], [23, 9.6], [-9.6, 23], [9.6, -23]]) place(planter, GRP.after, x, z, 0, 1.4);
  for (const [x, z] of [[-23.6, -15.5], [21, -9]]) place(bin, GRP.after, x, z, 0, 1);
  for (const [x, z, ry] of [[14, 22.5, 0], [18.5, 22.5, 0.4], [22.6, 18, 0.2], [22.6, 13.5, 0.9]]) place(terr, GRP.after, x, z, ry, 1);
  FURN.camera = place(camM, GRP.before, -(CW + BK + 0.6), -14.6, 0, 3.0, 4.2); FURN.camera.visible = false;
  // parasols over the café terrace
  for (const [x, z, c] of [[16.2, 22.4, '#e8102e'], [22.4, 15.8, '#00a060']]) { const p = new THREE.Group(); p.position.set(x, 0.16, z); p.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), paint('#f6f6f0'), 0, 1.3, 0)); const top = mesh(new THREE.ConeGeometry(1.9, 0.7, 12, 1, true), paint(c, { side: THREE.DoubleSide }), 0, 2.55, 0); p.add(top); GRP.after.add(p); }
  // café sign + lights strings could go here
  FURN.ready = true; }
await furniture();
// planter trees in the AFTER square (bigger, lush)
function squareTrees() { const can = new THREE.MeshStandardMaterial({ color: lin('#2a8a2a'), roughness: 0.75, flatShading: true }); const tr = new THREE.MeshStandardMaterial({ color: lin('#6a3a1a'), roughness: 0.9 });
  for (const [x, z] of [[-23, -9.6], [23, 9.6], [-9.6, 23], [9.6, -23], [-21.5, 21.5], [21.5, -21.5]]) { const g = new THREE.Group(); g.position.set(x, 0.6, z); g.add(mesh(new THREE.CylinderGeometry(0.15, 0.2, 2.8, 8), tr, 0, 1.4, 0, false)); for (let i = 0; i < 6; i++) { const s = mesh(new THREE.IcosahedronGeometry(1.0 + (i % 3) * 0.35, 1), can, Math.sin(i * 2.1) * 1.0, 3.2 + (i % 2) * 0.9, Math.cos(i * 2.1) * 1.0, false); g.add(s); } noInk(g); GRP.after.add(g); } }
squareTrees();
// ================================================================== night works: barriers, flood lights, rubble, brick pallets
export const NIGHT = {};
async function nightWorks() { const bar = await load('concrete_road_barrier'); const fl = await load('flood_lights');
  const bb = new THREE.Box3().setFromObject(bar); const bs = 1.0 / Math.max(0.01, bb.max.y - bb.min.y);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const o = bar.clone(); o.position.set(Math.cos(a) * 24, 0.16, Math.sin(a) * 24); o.rotation.y = -a + Math.PI / 2; o.scale.setScalar(bs); GRP.night.add(o); }
  const fb = new THREE.Box3().setFromObject(fl); const fs = 4.2 / Math.max(0.01, fb.max.y - fb.min.y); NIGHT.flood = [];
  for (const [x, z] of [[-14, -14], [14, 14], [14, -14], [-14, 14]]) { const o = fl.clone(); o.position.set(x, 0.16, z); o.scale.setScalar(fs); o.lookAt(0, 0.16, 0); GRP.night.add(o); const sp = new THREE.SpotLight(0xfff2d0, 40, 60, 0.7, 0.6, 1.2); sp.position.set(x * 0.95, 4.4, z * 0.95); sp.target.position.set(0, 0, 0); GRP.night.add(sp, sp.target); NIGHT.flood.push(sp);
    }
  const rub = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.35, 0), new THREE.MeshStandardMaterial({ color: lin('#4a4a58'), roughness: 0.9, flatShading: true }), 260); let n = 0; const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(5);
  for (const [cx, cz] of [[-5, -10], [6, 9], [11, -4], [-9, 6]]) for (let i = 0; i < 60; i++) { const m = new THREE.Matrix4().compose(V(cx + (r() - 0.5) * 3, 0.15 + r() * 0.6 * (1 - Math.hypot(r() - 0.5, 0)), cz + (r() - 0.5) * 3), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, 0)), V(1, 0.6, 1).multiplyScalar(0.6 + r())); rub.setMatrixAt(n++, m); }
  rub.count = n; noInk(rub); rub.castShadow = true; GRP.night.add(rub); NIGHT.rubble = rub;
  const brickM = texMat('red_brick_pavers', 0.6, { color: lin('#ffb090') }); for (const [x, z] of [[-17, 4], [-17, 6.2], [17, -4], [4, 17]]) { const p = mesh(RB(1.6, 1.0, 1.6, 0.05), brickM, x, 0.66, z, false); GRP.night.add(p); GRP.night.add(mesh(RB(1.7, 0.14, 1.7, 0.03), new THREE.MeshStandardMaterial({ color: lin('#a87a4a') }), x, 0.1, z, false)); }
  // torn asphalt patches (dark) the workers are breaking up
  for (const [x, z, w, d] of [[-4, -8, 5, 4], [5, 7, 4, 5], [9, -3, 4, 3], [-8, 5, 3, 4]]) { const pm = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: lin('#3a2a22'), roughness: 1 }), x, 0.02, z, false); GRP.night.add(pm); }
}
await nightWorks();
GRP.night.visible = false;
// ================================================================== interiors (rooms behind the real window openings)
export const ROOMS = {};
function room(b, cx, x0, x1, z1, y0, y1, wallCol, floorMat, o = {}) { // local coords of the building: x across facade, z inward negative
  const g = new THREE.Group(); g.applyMatrix4(b.L(0, 0, 0)); GRP.town.add(g); const W = x1 - x0, D = -z1 - 0.42, Hh = y1 - y0;
  const wall = new THREE.MeshStandardMaterial({ color: lin(wallCol), roughness: 0.85 }); const ceil = new THREE.MeshStandardMaterial({ color: lin('#fff8ee'), roughness: 0.9 });
  const fl = new THREE.Mesh(planeUV(W, D, 1.4), floorMat); fl.position.set((x0 + x1) / 2, y0, -0.42 - D / 2); fl.receiveShadow = true; g.add(fl);
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(Math.PI / 2), ceil); ce.position.set((x0 + x1) / 2, y1, -0.42 - D / 2); g.add(ce);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh), wall); back.position.set((x0 + x1) / 2, (y0 + y1) / 2, z1); g.add(back);
  for (const [x, ry] of [[x0, Math.PI / 2], [x1, -Math.PI / 2]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(D, Hh), wall); s.position.set(x, (y0 + y1) / 2, -0.42 - D / 2); s.rotation.y = ry; g.add(s); }
  // inner skin of the facade with the opening(s) cut out
  const sh = new THREE.Shape([new THREE.Vector2(x0, y0), new THREE.Vector2(x1, y0), new THREE.Vector2(x1, y1), new THREE.Vector2(x0, y1)]); for (const op of o.holes || []) { const h = new THREE.Path(); h.moveTo(op.x - op.w / 2, op.y - op.h / 2); h.lineTo(op.x + op.w / 2, op.y - op.h / 2); h.lineTo(op.x + op.w / 2, op.y + op.h / 2); h.lineTo(op.x - op.w / 2, op.y + op.h / 2); h.closePath(); sh.holes.push(h); }
  const fs = new THREE.Mesh(new THREE.ShapeGeometry(sh), wall); fs.position.z = -0.41; fs.rotation.y = 0; fs.material = wall.clone(); fs.material.side = THREE.BackSide; g.add(fs);
  const skirt = new THREE.MeshStandardMaterial({ color: lin('#5a3a22'), roughness: 0.6 }); for (const [x, z, w, ry] of [[(x0 + x1) / 2, z1 + 0.03, W, 0], [x0 + 0.03, -0.42 - D / 2, D, Math.PI / 2], [x1 - 0.03, -0.42 - D / 2, D, -Math.PI / 2]]) { const k = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.18), skirt); k.position.set(x, y0 + 0.09, z); k.rotation.y = ry; g.add(k); }
  const lamp = new THREE.PointLight(0xffd8a0, o.lamp ?? 9, 16, 1.3); lamp.position.set(cx, y1 - 0.6, -0.42 - D * 0.45); g.add(lamp); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffe8b8, toneMapped: false })); bulb.position.copy(lamp.position); g.add(bulb);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.36, 24, 1, true), paint(o.shade || '#0a7a3a', { side: THREE.DoubleSide })); shade.position.copy(lamp.position).add(V(0, 0.12, 0)); g.add(shade); g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), paint('#222'), lamp.position.x, y1 - 0.25, lamp.position.z));
  g.traverse(m => { if (m.isMesh) { m.receiveShadow = true; if (!m.userData.outlineParameters) m.userData.outlineParameters = { visible: false }; } }); return { g, lamp, x0, x1, z1, y0, y1 }; }
const placeIn = async (name, grp, x, y, z, ry = 0, s = 1) => { const o = (await load(name)).clone(); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); grp.add(o); return o; };
// ---- Hans's office (first floor of the VERKEER building, window faces the square)
export const MODEL = { s: 1 / 64 };
async function hansRoom() { const b = SPECIAL.office; const R = room(b, 0, -4.6, 4.6, -9.4, 4.0, 7.3, '#8ae0c8', texMat('wood_floor', 1.6, { color: lin('#ffd0a0') }), { holes: [{ x: 0, y: 5.4, w: 2.4, h: 2.1 }], shade: '#1a5ad8', lamp: 10 }); ROOMS.office = R; const g = R.g;
  // model table in the middle of the room
  const tw = 1.9, th = 0.86; const wood = new THREE.MeshStandardMaterial({ color: lin('#a85a2a'), roughness: 0.55 }); wood.userData.ink = true; g.add(mesh(RB(tw + 0.12, 0.08, tw + 0.12, 0.03), wood, 0, 4.0 + th, -4.4)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(RB(0.08, th, 0.08, 0.02), wood, sx * (tw / 2 - 0.05), 4.0 + th / 2, -4.4 + sz * (tw / 2 - 0.05)));
  const mg = new THREE.Group(); mg.position.set(0, 4.0 + th + 0.04, -4.4); mg.rotation.y = Math.PI / 2; mg.scale.setScalar(MODEL.s); g.add(mg); MODEL.grp = mg; MODEL.room = g; buildModel(mg);
  // desk + chair + lamp at the back wall, Europe map, cabinet, plant, clock
  await placeIn('WoodenTable_02', g, -2.6, 4.0, -8.4, 0, 0.9); await placeIn('WoodenChair_01', g, -2.6, 4.0, -7.6, Math.PI, 1); await placeIn('desk_lamp_arm_01', g, -2.0, 4.0 + 0.78, -8.6, 0.6, 1.0);
  await placeIn('vintage_cabinet_01', g, 3.6, 4.0, -8.9, 0, 1); await placeIn('potted_plant_01', g, 3.9, 4.0, -1.0, 0, 1.2); await placeIn('wall_clock', g, -4.55, 6.6, -3.0, Math.PI / 2, 1.2);
  MODEL.map = canvasTex(1024, 640, drawEurope); const mp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.62), new THREE.MeshStandardMaterial({ map: MODEL.map, roughness: 0.7 })); mp.position.set(0.6, 5.9, -9.37); g.add(mp); g.add(mesh(RB(2.75, 1.77, 0.05, 0.02), wood, 0.6, 5.9, -9.41));
  const pin = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.9), new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasTex(512, 360, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 512, 360); c.fillStyle = '#ff6a00'; c.font = '900 54px Nunito'; c.fillText('SHARED', 60, 120); c.fillText('SPACE', 60, 190); c.fillStyle = '#1a3ad8'; c.font = '800 30px Nunito'; c.fillText('people > signs', 60, 260); }) })); pin.position.set(-4.57, 5.8, -6.2); pin.rotation.y = Math.PI / 2; g.add(pin);
  g.traverse(m => { if (m.isMesh && !m.userData.outlineParameters) m.userData.outlineParameters = { visible: false }; }); }
export const EUROPE = { pins: [] };
function drawEurope(c, w, h, pins = []) { c.fillStyle = '#9fd8ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff2c8'; c.strokeStyle = '#5a4a2a'; c.lineWidth = 4;
  const land = [[[90, 640], [80, 470], [140, 400], [210, 380], [250, 300], [330, 260], [380, 290], [420, 250], [470, 230], [520, 250], [560, 210], [620, 200], [700, 150], [760, 60], [860, 40], [960, 90], [1024, 120], [1024, 640]], [[255, 130], [300, 70], [330, 120], [310, 200], [270, 230], [230, 210]], [[200, 210], [230, 190], [240, 240], [205, 250]]];
  for (const poly of land) { c.beginPath(); poly.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = '#ff9a3a'; c.beginPath(); c.ellipse(378, 262, 14, 18, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1a1220'; c.font = '900 30px Nunito'; c.fillText('EUROPE', 600, 420);
  for (const [x, y, k] of pins) { const r = 14 * k; if (r < 1) continue; c.fillStyle = '#e8102e'; c.beginPath(); c.arc(x, y - r * 1.4, r, 0, 7); c.fill(); c.strokeStyle = '#1a1220'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(x, y); c.lineTo(x - r * 0.6, y - r * 1.2); c.lineTo(x + r * 0.6, y - r * 1.2); c.closePath(); c.fillStyle = '#e8102e'; c.fill(); } }
export const PIN_SITES = [[378, 262, 0], [400, 300, 1], [420, 268, 1], [445, 240, 1], [360, 300, 1], [470, 290, 1], [520, 250, 1], [500, 320, 1], [300, 120, 2], [285, 175, 2], [315, 150, 2], [270, 200, 2], [215, 225, 2], [880, 520, 3], [980, 300, 3], [60, 560, 3]];
export function setPins(prog) { const pins = PIN_SITES.map(([x, y, grp], i) => [x, y, Math.max(0, Math.min(1, (prog * 4 - grp) * 1.6 - (i % 4) * 0.15))]); const key = pins.map(p => (p[2] * 10) | 0).join(); if (key === EUROPE.key) return; EUROPE.key = key; const c = MODEL.map.image.getContext('2d'); drawEurope(c, 1024, 640, pins); MODEL.map.needsUpdate = true; }
// the crossing model: same textures + same marking canvas as the real crossing, so the camera can dive in and out
function buildModel(mg) { const ext = 50; const asph = MATS.asphalt, pave = MATS.pave; MODEL.poles = []; MODEL.signs = []; MODEL.corners = []; MODEL.figs = [];
  const base = new THREE.Mesh(new THREE.BoxGeometry(2 * ext + 2, 3, 2 * ext + 2), new THREE.MeshStandardMaterial({ color: lin('#5ab84a'), roughness: 0.9 })); base.position.y = -1.6; mg.add(base);
  for (const [x, z, w, d] of [[0, 0, 2 * ext, 2 * (CW + BK)], [0, 0, 2 * (CW + BK), 2 * ext]]) { const m = new THREE.Mesh(planeUV(w, d, 4), asph); m.position.set(x, 0.006, z); mg.add(m); }
  const bk = MATS.bike; const L = ext - P, cL = (ext + P) / 2; for (const s of [-1, 1]) for (const e of [-1, 1]) { for (const [x, z, w, d] of [[e * cL, s * (CW + BK / 2), L, BK], [s * (CW + BK / 2), e * cL, BK, L]]) { const m = new THREE.Mesh(planeUV(w, d, 4), bk); m.position.set(x, 0.008, z); mg.add(m); } }   // red bike lanes only outside the plaza, like the real crossing
  { const sq = new THREE.Mesh(planeUV(2 * P, 2 * P, 1.3), MATS.plaza); sq.position.y = 0.17; sq.visible = false; mg.add(sq); MODEL.square = sq; }   // "one open square": grows from the centre during the model edit
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = ext - CW - BK; const cg = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, w), pave); m.position.set(sx * (CW + BK + w / 2), 0.0, sz * (CW + BK + w / 2)); cg.add(m); const top = new THREE.Mesh(planeUV(w, w, 2.2), pave); top.position.set(m.position.x, 0.151, m.position.z); cg.add(top); mg.add(cg); MODEL.corners.push(cg); }
  const mk = new THREE.Mesh(new THREE.PlaneGeometry(2 * (P + 30), 2 * (P + 30)).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: MARK.tex, transparent: true, depthWrite: false, roughness: 0.6 })); mk.position.y = 0.02; mg.add(mk); MODEL.marks = mk;
  // poles + heads (simplified) at the same spots as the real ones
  for (const p of POLES) { const q = new THREE.Group(); q.position.copy(p.position); q.rotation.y = p.rotation.y; q.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 3.4, 8).translate(0, 1.7, 0), new THREE.MeshStandardMaterial({ color: lin('#2a2c38') })));
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.8, 0.5), new THREE.MeshStandardMaterial({ color: lin('#16161c') })); hd.position.set(0, 2.9, 0.3); q.add(hd); for (const [y, c] of [[0.5, '#ff2a20'], [0, '#ffb000'], [-0.5, '#20ff60']]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), new THREE.MeshBasicMaterial({ color: lin(c), toneMapped: false })); l.position.set(0, 2.9 + y, 0.56); q.add(l); } mg.add(q); MODEL.poles.push(q); }
  for (const s of SIGNS) { const q = new THREE.Group(); q.position.copy(s.position); q.rotation.y = s.rotation.y; q.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.6, 6).translate(0, 1.3, 0), new THREE.MeshStandardMaterial({ color: lin('#9aa0aa') }))); const d = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), new THREE.MeshStandardMaterial({ color: lin(['#e8102e', '#1a50d8', '#ffd21a'][q.children.length % 3]), side: THREE.DoubleSide })); d.position.y = 2.7; q.add(d); mg.add(q); MODEL.signs.push(q); }
  // simple painted model houses all round + trees + a few cars
  const cols = ['#ff7a5a', '#ffd06a', '#7ad8ff', '#ff9ac8', '#a8f08a', '#ffffff', '#ffb070']; const hm = cols.map(c => new THREE.MeshStandardMaterial({ color: lin(c), roughness: 0.6 })); const roof = new THREE.MeshStandardMaterial({ color: lin('#d84a2a'), roughness: 0.6 }); let k = 0;
  const hs = (x, z, ry, w) => { const hh = 8 + (k % 3) * 2.5; const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = ry; q.add(new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, hh, 10).translate(0, hh / 2, -5), hm[k++ % hm.length])); const rs = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(0, w * 0.5), new THREE.Vector2(w / 2, 0)]); q.add(new THREE.Mesh(new THREE.ExtrudeGeometry(rs, { depth: 10, bevelEnabled: false }).translate(0, hh, -10), roof)); mg.add(q); };
  for (const s of [-1, 1]) for (let d = 3; d < ext - 3; d += 6.5) { if (d > RC - 3 && d < P + 1) continue; }
  for (let i = 0; i < 3; i++) { const x = RC + 3 + i * 5.8; hs(x, -P, 0, 5.8); hs(-x, -P, 0, 5.8); hs(x, P, Math.PI, 5.8); hs(-x, P, Math.PI, 5.8); hs(P, x, -Math.PI / 2, 5.8); hs(P, -x, -Math.PI / 2, 5.8); hs(-P, x, Math.PI / 2, 5.8); hs(-P, -x, Math.PI / 2, 5.8); }
  for (const s of [-1, 1]) for (let d = P + 14; d < ext; d += 6.2) { hs(s * RC, -d, s > 0 ? -Math.PI / 2 : Math.PI / 2, 6.2); hs(s * RC, d, s > 0 ? -Math.PI / 2 : Math.PI / 2, 6.2); hs(-d, s * RC, s > 0 ? Math.PI : 0, 6.2); hs(d, s * RC, s > 0 ? Math.PI : 0, 6.2); }
  const tm = new THREE.MeshStandardMaterial({ color: lin('#2a9a2a'), roughness: 0.8, flatShading: true }); for (const s of [-1, 1]) for (let d = 20; d < ext; d += 9) for (const [x, z] of [[s * 6.9, -d], [s * 6.9, d], [-d, s * 6.9], [d, s * 6.9]]) { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(2.0, 0), tm); t.position.set(x, 4, z); mg.add(t); }
  const cc = ['#e8102e', '#1a5ad8', '#ffd000', '#00b070']; [[-1.7, -24, 0], [1.7, 30, 0], [24, 1.7, 1], [-36, -1.7, 1]].forEach(([x, z, r], i) => { const c = new THREE.Mesh(new THREE.BoxGeometry(r ? 4.2 : 1.8, 1.4, r ? 1.8 : 4.2).translate(0, 0.7, 0), new THREE.MeshStandardMaterial({ color: lin(cc[i]), roughness: 0.3 })); c.position.set(x, 0, z); mg.add(c); });
  const figC = ['#ff3a3a', '#ffd000', '#2a8aff', '#00c070', '#ff7a00', '#c040ff']; for (let i = 0; i < 18; i++) { const a = i * 2.39, r = 6 + (i * 37 % 13); const f = new THREE.Mesh(i % 3 === 0 ? new THREE.BoxGeometry(4.0, 1.5, 1.8).translate(0, 0.75, 0) : new THREE.CapsuleGeometry(0.45, 1.0, 4, 8).translate(0, 0.95, 0), new THREE.MeshStandardMaterial({ color: lin(figC[i % 6]), roughness: 0.4 })); f.position.set(Math.cos(a) * r, 0.16, Math.sin(a) * r); f.rotation.y = a; f.visible = false; mg.add(f); MODEL.figs.push(f); }
  mg.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; m.userData.outlineParameters = { visible: false }; } }); }
await hansRoom();
// ---- town hall: council chamber (ground floor) and mayor's office (first floor, behind the balcony window)
async function hallRooms() { const b = SPECIAL.hall;
  const C = room(b, 0, -8.3, 8.3, -12.8, 0.25, 4.0, '#ffe6a8', texMat('herringbone_parquet', 1.6, { color: lin('#ffcf9a') }), { holes: [{ x: -4.6, y: 2.0, w: 2.4, h: 2.4 }, { x: 4.6, y: 2.0, w: 2.4, h: 2.4 }], shade: '#c4102a', lamp: 12 }); ROOMS.council = C;
  const tbl = new THREE.MeshStandardMaterial({ color: lin('#7a3a1a'), roughness: 0.45 }); tbl.userData.ink = true; C.g.add(mesh(RB(7.0, 0.1, 1.8, 0.04), tbl, 0, 1.05, -6.2)); for (const x of [-3.2, 3.2]) C.g.add(mesh(RB(0.2, 0.8, 1.4, 0.03), tbl, x, 0.65, -6.2));
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) await placeIn('WoodenChair_01', C.g, -2.6 + i * 1.75, 0.25, -6.2 + s * 1.35, s > 0 ? Math.PI : 0, 1);
  // street maps pinned on the back wall + an easel map of the crossing
  ROOMS.councilMaps = []; for (const [x, k] of [[-4.5, 0], [0, 1], [4.5, 2]]) { const t = canvasTex(512, 384, (c) => { c.fillStyle = '#fff6dc'; c.fillRect(0, 0, 512, 384); c.strokeStyle = '#3a3a48'; c.lineWidth = 34; c.beginPath(); c.moveTo(256, 0); c.lineTo(256, 384); c.moveTo(0, 192); c.lineTo(512, 192); c.stroke(); c.fillStyle = '#e8102e'; for (let i = 0; i < 9 + k * 4; i++) { c.beginPath(); c.arc(200 + (i * 37) % 120, 140 + (i * 53) % 110, 9, 0, 7); c.fill(); } c.fillStyle = '#1a1220'; c.font = '900 34px Nunito'; c.fillText(['CRASHES', 'MORE LIGHTS?', 'PLAN B'][k], 24, 50); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.65), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); m.position.set(x, 2.5, -12.76); C.g.add(m); ROOMS.councilMaps.push(m); }
  const M = room(b, 0, -3.6, 3.6, -8.8, 4.45, 8.0, '#a8d0ff', texMat('herringbone_parquet', 1.6, { color: lin('#ffc890') }), { holes: [{ x: 0, y: 6.0, w: 1.9, h: 2.3 }], shade: '#0a5a3a', lamp: 9 }); ROOMS.mayor = M;
  await placeIn('metal_office_desk', M.g, 0, 4.45, -5.8, 0, 1.0).catch(() => null); await placeIn('ArmChair_01', M.g, 0, 4.45, -7.2, 0, 1.0); await placeIn('WoodenChair_01', M.g, -0.6, 4.45, -4.3, Math.PI, 1); await placeIn('vintage_cabinet_01', M.g, -3.0, 4.45, -8.4, 0, 1); await placeIn('wall_clock', M.g, 3.55, 6.8, -5.5, -Math.PI / 2, 1.2);
  // a painting of a windmill, a Dutch flag on a stand, and the sacks of letters
  const paintT = canvasTex(400, 300, (c) => { const gr = c.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, '#2a6ae8'); gr.addColorStop(1, '#ffd08a'); c.fillStyle = gr; c.fillRect(0, 0, 400, 300); c.fillStyle = '#3aa82a'; c.fillRect(0, 210, 400, 90); c.fillStyle = '#5a3a2a'; c.beginPath(); c.moveTo(180, 220); c.lineTo(200, 110); c.lineTo(220, 220); c.fill(); c.strokeStyle = '#fff6e8'; c.lineWidth = 10; c.beginPath(); c.moveTo(140, 70); c.lineTo(260, 170); c.moveTo(260, 70); c.lineTo(140, 170); c.stroke(); });
  const pt = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.05), new THREE.MeshStandardMaterial({ map: paintT })); pt.position.set(1.6, 6.5, -8.76); M.g.add(pt);
  const sack = new THREE.MeshStandardMaterial({ color: lin('#c8a878'), roughness: 0.95 }); ROOMS.sacks = []; [[2.2, -2.2], [2.8, -3.2], [1.8, -3.4], [2.6, -4.3], [-2.6, -2.4], [-2.9, -3.5]].forEach(([x, z], i) => { const s = new THREE.Group(); s.position.set(x, 4.45, z); const body = mesh(new THREE.SphereGeometry(0.42, 16, 12), sack, 0, 0.42, 0, false); body.scale.set(1, 1.25, 0.9); s.add(body); const neck = mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.3, 10), sack, 0, 0.95, 0, false); s.add(neck);
    const lab = mesh(new THREE.PlaneGeometry(0.4, 0.22), new THREE.MeshStandardMaterial({ map: canvasTex(128, 64, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#e8102e'; c.font = '900 30px Nunito'; c.fillText('POST', 22, 44); }) }), 0, 0.5, 0.39, false); s.add(lab); s.userData.i = i; M.g.add(s); ROOMS.sacks.push(s); });
  M.g.traverse(m => { if (m.isMesh && !m.userData.outlineParameters) m.userData.outlineParameters = { visible: false }; }); C.g.traverse(m => { if (m.isMesh && !m.userData.outlineParameters) m.userData.outlineParameters = { visible: false }; }); }
await hallRooms();
// ================================================================== supermarket + parking lot, the green-light street, the highway
export const LOTCARS = [];
function supermarket() { const { LOT, STORE } = LAY; const lotW = LOT.x1 - LOT.x0, lotD = LOT.z1 - LOT.z0;
  const asphL = texMat('asphalt_02', 4, { color: lin('#6e6c80') }); const lot = new THREE.Mesh(planeUV(lotW, lotD, 4), asphL); lot.position.set((LOT.x0 + LOT.x1) / 2, 0.01, (LOT.z0 + LOT.z1) / 2); lot.receiveShadow = true; noInk(lot); GRP.town.add(lot);
  const lines = canvasTex(1024, 1024, (c) => { c.clearRect(0, 0, 1024, 1024); c.strokeStyle = '#ffffff'; c.lineWidth = 6; const sx = 1024 / lotW, sz = 1024 / lotD;
    for (const zr of [10, 34, 44, 58]) for (let x = 4; x < lotW - 4; x += 2.8) { c.beginPath(); c.moveTo(x * sx, zr * sz); c.lineTo(x * sx, (zr + 5) * sz); c.stroke(); }
    c.fillStyle = '#ffffff'; for (const [x, z, r] of [[20, 24, 0], [50, 24, Math.PI], [30, 50, 0]]) { c.save(); c.translate(x * sx, z * sz); c.rotate(r); c.fillRect(-6, -40, 12, 60); c.beginPath(); c.moveTo(-22, -40); c.lineTo(22, -40); c.lineTo(0, -70); c.fill(); c.restore(); } });
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(lotW, lotD).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: lines, transparent: true, depthWrite: false, roughness: 0.6 })); lm.position.set(lot.position.x, 0.02, lot.position.z); noInk(lm); GRP.town.add(lm);
  // the store: big box, glass front, red band with SUPERMARKET
  const A = new Acc(); const wallM = new THREE.MeshStandardMaterial({ color: lin('#f2eee6'), roughness: 0.7, vertexColors: true }); wallM.userData.ink = true; const sw = STORE.x1 - STORE.x0, sd = STORE.z1 - STORE.z0;
  A.add(new THREE.BoxGeometry(sw, 8, sd), wallM, new THREE.Matrix4().makeTranslation((STORE.x0 + STORE.x1) / 2, 4, (STORE.z0 + STORE.z1) / 2), '#ffffff'); A.build(GRP.town, { ink: true });
  const band = new THREE.Mesh(new THREE.PlaneGeometry(sw, 2.4), new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(2048, 128, (c) => { c.fillStyle = '#e0102a'; c.fillRect(0, 0, 2048, 128); c.fillStyle = '#ffffff'; c.font = '900 96px Nunito'; c.textAlign = 'center'; c.fillText('SUPERMARKET', 1024, 98); c.fillStyle = '#ffd21a'; for (const x of [300, 1748]) { c.beginPath(); c.arc(x, 64, 40, 0, 7); c.fill(); } }) })); band.position.set((STORE.x0 + STORE.x1) / 2, 6.6, STORE.z0 - 0.02); band.rotation.y = Math.PI; noInk(band); GRP.town.add(band);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(sw * 0.7, 3.6), MATS.glass); gl.position.set((STORE.x0 + STORE.x1) / 2, 2.0, STORE.z0 - 0.03); gl.rotation.y = Math.PI; noInk(gl); GRP.town.add(gl);
  const canopy = mesh(RB(sw * 0.75, 0.3, 4, 0.08), paint('#e0102a'), (STORE.x0 + STORE.x1) / 2, 4.1, STORE.z0 - 2); GRP.town.add(canopy); for (const x of [-0.3, 0.3]) GRP.town.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 4, 10), paint('#f6f6f0'), (STORE.x0 + STORE.x1) / 2 + x * sw * 0.7, 2, STORE.z0 - 3.8));
  // a cart corral
  const cartM = paint('#c8ccd8', { metalness: 0.6, roughness: 0.3 }); for (let i = 0; i < 6; i++) GRP.town.add(mesh(RB(1.0, 0.9, 0.6, 0.05), cartM, 40 + i * 0.5, 0.6, STORE.z0 - 4.5));
}
supermarket();
function sideStreetLights() { const z = LAY.XST, c = CW + BK + 0.6; lightPole(-c, z - CW - 1.4, Math.PI, LAMPS.X, { h: 3.4 }); lightPole(c, z + CW + 1.4, 0, LAMPS.X, { h: 3.4 }); lightPole(-c, z - CW - 2.6, Math.PI, LAMPS.X, { gantry: -4.6 });
  // these belong to the town (always present), not to the BEFORE crossing
  for (const p of POLES.splice(-3)) { GRP.before.remove(p); GRP.town.add(p); } }
sideStreetLights();
export const HWY = { z: LAY.HWY };
function highway() { const z = LAY.HWY, h = 3.0; const emb = new THREE.Mesh(new THREE.BoxGeometry(2400, h, 40), new THREE.MeshStandardMaterial({ color: lin('#4aa82e'), roughness: 0.9 })); emb.position.set(0, h / 2 - 0.05, z); noInk(emb); emb.receiveShadow = true; GRP.town.add(emb);
  const asphH = texMat('asphalt_02', 5, { color: lin('#6a6878') }); const rd = new THREE.Mesh(planeUV(2400, 26, 5), asphH); rd.position.set(0, h + 0.01, z); noInk(rd); rd.receiveShadow = true; GRP.town.add(rd);
  const lt = canvasTex(64, 2048, (c) => { c.clearRect(0, 0, 64, 2048); }, true); const lm = new THREE.MeshBasicMaterial({ color: 0xffffff }); for (const dz of [-6.2, -2.9, 2.9, 6.2]) for (let x = -1200; x < 1200; x += 12) { const d = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.18).rotateX(-Math.PI / 2), lm); d.position.set(x, h + 0.03, z + dz); noInk(d); GRP.town.add(d); }
  for (const dz of [-12.5, -0.3, 0.3, 12.5]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(2400, 0.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: dz * dz < 1 ? 0xffd21a : 0xffffff })); r.position.set(0, h + 0.03, z + dz); noInk(r); GRP.town.add(r); }
  const rail = paint('#d8dde8', { metalness: 0.6 }); for (const dz of [-13.4, 0, 13.4]) { GRP.town.add(mesh(new THREE.BoxGeometry(2400, 0.32, 0.12), rail, 0, h + 0.7, z + dz)); }
  HWY.y = h; }
highway();
// ================================================================ parked bikes in racks + bollards (instanced; cheap, very Dutch)
function parkedBikes() { const frameG = (() => { const k = []; const tube = (a, b, r = 0.025) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const g = new THREE.CylinderGeometry(r, r, A.distanceTo(B), 6); g.translate(0, A.distanceTo(B) / 2, 0); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()))); g.translate(A.x, A.y, A.z); k.push(g.toNonIndexed()); };
    tube([0.55, 0.34, 0], [0.05, 0.76, 0]); tube([0.05, 0.76, 0], [-0.12, 0.36, 0]); tube([-0.12, 0.36, 0], [0.5, 0.84, 0]); tube([-0.55, 0.34, 0], [-0.12, 0.36, 0]); tube([-0.55, 0.34, 0], [-0.05, 0.84, 0]); tube([0.55, 0.34, 0], [0.5, 0.98, 0]); tube([0.44, 1.0, -0.26], [0.44, 1.0, 0.26], 0.02);
    const seat = new THREE.BoxGeometry(0.26, 0.07, 0.12); seat.translate(-0.08, 0.9, 0); k.push(seat.toNonIndexed()); return mergeG(k); })();
  const wheelG = (() => { const a = new THREE.TorusGeometry(0.32, 0.035, 6, 20); const b = a.clone(); a.translate(0.55, 0.34, 0); b.translate(-0.55, 0.34, 0); return mergeG([a.toNonIndexed(), b.toNonIndexed()]); })();
  const spots = []; const rowB = (x0, z0, dx, dz, n, ry) => { for (let i = 0; i < n; i++) if ((i * 7) % 5 !== 3) spots.push([x0 + dx * i, z0 + dz * i, ry]); };
  for (const s of [-1, 1]) { rowB(s * 7.6, -P - 16, 0, -0.7, 14, Math.PI / 2); rowB(s * 7.6, P + 16, 0, 0.7, 10, Math.PI / 2); rowB(P + 16, s * 7.6, 0.7, 0, 14, 0); rowB(-P - 16, s * 7.6, -0.7, 0, 14, 0); }
  rowB(-24.6, -18, 0, 0.7, 10, 0); rowB(24.6, 12.5, 0, 0.7, 8, 0); rowB(-18.5, 24.6, 0.7, 0, 8, Math.PI / 2);
  const cols = ['#1a1a24', '#e8102e', '#1a5ad8', '#2a8a3a', '#f4f0e8', '#ff8a00', '#8a1fd0', '#2a2a3a', '#00a0c0']; const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.3 }); const wm = new THREE.MeshStandardMaterial({ color: 0x1c1c22, roughness: 0.8 });
  const F = new THREE.InstancedMesh(frameG, fm, spots.length), Wm = new THREE.InstancedMesh(wheelG, wm, spots.length); const C = new THREE.Color(); const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
  spots.forEach(([x, z, ry], i) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 0.15, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry + (r() - 0.5) * 0.15, 0.04 * (r() - 0.5))), new THREE.Vector3(1, 1, 1)); F.setMatrixAt(i, m); Wm.setMatrixAt(i, m); F.setColorAt(i, C.set(cols[Math.floor(r() * cols.length)])); });
  for (const m of [F, Wm]) { m.castShadow = true; m.receiveShadow = true; noInk(m); GRP.town.add(m); }
  // bollards along the edge of the square (both states) and at the road mouths
  const bp = []; for (let a = 0; a < 4; a++) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const d = RC + 0.8 + k * 1.4; const p = [s * d, P + 0.6]; bp.push(a === 0 ? p : a === 1 ? [p[0], -p[1]] : a === 2 ? [p[1], p[0]] : [-p[1], p[0]]); }
  const B = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.11, 0.9, 10).translate(0, 0.45, 0), new THREE.MeshStandardMaterial({ color: lin('#2a2c34'), roughness: 0.4, metalness: 0.4 }), bp.length); bp.forEach(([x, z], i) => B.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0.15, z))); B.castShadow = true; noInk(B); GRP.town.add(B); }
import { mergeGeometries as mergeG } from 'three/addons/utils/BufferGeometryUtils.js';
parkedBikes();
