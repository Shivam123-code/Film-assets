// Night storm machinery: lightning flicker behind the peaks, storm clouds + rain curtains over the mountains, glowing streams that
// gather down the slopes into the canyon (explainer), all deterministic in t.
import * as THREE from 'three';
import { scene } from '/web/world.js';
import { cx, halfW, ground } from '/web/desert.js';
const rr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(5150);
const add = (o) => { o.userData.outlineParameters = { visible: false }; scene.add(o); return o; };
// ---------------------------------------------------------------- lightning: a glowing flash card + a branching bolt behind the peaks
function boltTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
  const path = (x, y, len, w, depth) => { let px = x, py = y; g.beginPath(); g.moveTo(px, py); const pts = []; for (let i = 0; i < 12; i++) { px += (rr() - 0.5) * 60; py += len / 12; g.lineTo(px, py); pts.push([px, py]); }
    g.strokeStyle = 'rgba(200,220,255,0.35)'; g.lineWidth = w * 3.5; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = w; g.stroke(); if (depth > 0) for (const [bx, by] of pts.filter((_, i) => i % 4 === 2)) path(bx, by, len * 0.35, w * 0.55, depth - 1); };
  path(128, 0, 980, 9, 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(210,225,255,0.95)'); gr.addColorStop(0.35, 'rgba(150,170,255,0.45)'); gr.addColorStop(1, 'rgba(120,140,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const addMat = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
const BOLTS = []; for (let i = 0; i < 3; i++) { const b = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 4), addMat(boltTex()))); b.visible = false; BOLTS.push(b); }
const GLOW = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), addMat(glowTex()))); GLOW.visible = false;
/** flashes: [[t, x, z, size, withBolt]] ; returns the strongest flash level at t (0..1) for sky/grade */
export function lightning(t, flashes, cam) {
  let k = 0; GLOW.visible = false; BOLTS.forEach(b => b.visible = false); let bi = 0;
  for (const [t0, x, z, size, bolt] of flashes) { const a = t - t0; if (a < 0 || a > 0.45) continue;
    const e = (a < 0.05 ? a / 0.05 : Math.exp(-(a - 0.05) * 9)) * (a > 0.12 && a < 0.16 ? 0.35 : 1) * (a > 0.2 && a < 0.26 ? 1.6 : 1); k = Math.max(k, Math.min(1, e));
    GLOW.visible = true; GLOW.position.set(x, 90 + size * 0.2, z); GLOW.scale.setScalar(size * (1.4 + e)); GLOW.quaternion.copy(cam.quaternion); GLOW.material.opacity = Math.min(1, e);
    if (bolt && bi < BOLTS.length) { const b = BOLTS[bi++]; b.visible = e > 0.25; b.position.set(x + bi * 30, 140, z + 20); b.scale.set(size * 0.35, size * 0.35, 1); b.quaternion.copy(cam.quaternion); b.material.opacity = Math.min(1, e * 1.3); } }
  return k;
}
// ---------------------------------------------------------------- storm clouds + rain curtains over the mountains
export const STORM = new THREE.Group(); scene.add(STORM); STORM.visible = false;
{ const m = new THREE.MeshStandardMaterial({ color: '#3a3c58', roughness: 1, flatShading: true, transparent: true, opacity: 0.96 });
  for (let i = 0; i < 70; i++) { const x = -700 + rr() * 1400, z = -1150 - rr() * 500, s = 60 + rr() * 90; const c = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), m); c.position.set(x, 330 + rr() * 90, z); c.scale.set(1.6, 0.55, 1.1); c.userData.outlineParameters = { visible: false }; STORM.add(c); }
  const rainT = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d'); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(190,205,255,${0.15 + rr() * 0.35})`; g.lineWidth = 1 + rr() * 1.5; const x = rr() * 128, y = rr() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 40 + rr() * 50); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  STORM.userData.rainT = rainT;
  for (let i = 0; i < 16; i++) { const x = -650 + i * 85 + rr() * 30, z = -1120 - rr() * 380; const r = new THREE.Mesh(new THREE.PlaneGeometry(90, 340), new THREE.MeshBasicMaterial({ map: rainT, transparent: true, depthWrite: false, opacity: 0.55, color: '#aab8e8', fog: false }));
    r.position.set(x, 170, z); r.rotation.y = (rr() - 0.5) * 0.6; r.userData.outlineParameters = { visible: false }; r.userData.rain = true; STORM.add(r); } }
export function setStorm(on, t) { STORM.visible = on; if (on) STORM.userData.rainT.offset.y = -t * 2.2; }
// ---------------------------------------------------------------- streams: glowing water lines running down the slopes, merging into the canyon (reveal by progress)
export const STREAMS = new THREE.Group(); scene.add(STREAMS); STREAMS.visible = false;
const SLINES = [];
const DRAPE = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0); scene.updateMatrixWorld(true); const GROUND = []; scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry && o.geometry.attributes.position.count > 2000) { let q = o, ok = true; while (q) { if (q === STORM || q === STREAMS) ok = false; q = q.parent; } if (ok) GROUND.push(o); } });
{ const mat = new THREE.MeshBasicMaterial({ color: '#6ab4ff', toneMapped: false, transparent: true, opacity: 0.9, fog: false });
  const mouth = new THREE.Vector3(cx(-700), 2, -700);
  for (let i = 0; i < 22; i++) { const sx = -800 + rr() * 1600, sz = -1150 - rr() * 300, top = new THREE.Vector3(sx, 160 + rr() * 140, sz);
    const join = new THREE.Vector3(mouth.x + (sx - mouth.x) * 0.35 + (rr() - 0.5) * 60, 30, -880 - rr() * 60);
    const pts = []; for (let k = 0; k <= 24; k++) { const u = k / 24; const p = top.clone().lerp(join, Math.min(1, u * 1.6)).lerp(mouth, Math.max(0, u * 1.6 - 0.6) / 1.0); p.x += Math.sin(u * 9 + i) * 14 * (1 - u); p.y = Math.max(p.y * (1 - u * 0.2), 2 + (1 - u) * 160 * Math.pow(1 - u, 1.4)); pts.push(p); }
    for (const p of pts) { DRAPE.set(new THREE.Vector3(p.x, 3000, p.z), DOWN); const h = DRAPE.intersectObjects(GROUND, false)[0]; if (h) p.y = h.point.y + 1.6; }   // hug the mountain faces
    const curve = new THREE.CatmullRomCurve3(pts); const geo = new THREE.TubeGeometry(curve, 120, 2.0 + (i % 4 === 0 ? 1.6 : 0), 5, false); const m = new THREE.Mesh(geo, mat); m.userData.outlineParameters = { visible: false };
    geo.setDrawRange(0, 0); STREAMS.add(m); SLINES.push({ m, delay: rr() * 0.25 }); }
  // the trunk river down the canyon into the bed (thicker), drawn last
  const tp = []; for (let k = 0; k <= 40; k++) { const z = -700 + k * 12; tp.push(new THREE.Vector3(cx(z), -0.2 + 2.5, z)); }
  const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp), 160, 9, 6, false); const tm = new THREE.Mesh(tg, mat); tm.userData.outlineParameters = { visible: false }; tg.setDrawRange(0, 0); STREAMS.add(tm); SLINES.push({ m: tm, delay: 0.55, trunk: true });
}
/** u: 0..1 progress of the streams being "drawn" down the mountains (trunk river last) */
export function setStreams(on, u) { STREAMS.visible = on; if (!on) return; for (const s of SLINES) { const k = Math.min(1, Math.max(0, (u - s.delay) / (s.trunk ? 0.45 : 0.5))); const n = s.m.geometry.index ? s.m.geometry.index.count : s.m.geometry.attributes.position.count; s.m.geometry.setDrawRange(0, Math.floor(n * k / 6) * 6); } }
