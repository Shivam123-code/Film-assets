// Comic layer in 3D: crayon onomatopoeia pops, hand cards, fluttering newspaper, notebook, matchstick, chalk growth chart, explainer glows & arrows.
import * as THREE from 'three';
import { scene, camera } from '/web/world.js';
import { V, MAT } from '/web/kit.js';
import { canvasTex } from '/web/field.js';
const INK = '#1a1220';
function crayonOver(g, w, h, seed = 3, n = 260, a = 0.12) { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.save(); g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, L = 10 + r() * 30, an = -0.8 + r() * 0.3; g.strokeStyle = r() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a * 1.4})`; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); g.stroke(); } g.restore(); }
// ------------------------------------------------------------------------------------------- onomatopoeia
const wordCache = {};
export function wordTex(text, fill = '#ffd23a', fill2 = '#ff7a1a', font = 150) { const key = text + fill + fill2 + font; if (wordCache[key]) return wordCache[key];
  const c = document.createElement('canvas'); const g = c.getContext('2d'); g.font = `900 ${font}px Nunito`; const tw = g.measureText(text).width; c.width = Math.ceil(tw + 80); c.height = Math.ceil(font * 1.5);
  g.font = `900 ${font}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const cx = c.width / 2, cy = c.height / 2 + font * 0.06;
  g.strokeStyle = INK; g.lineWidth = font * 0.2; g.strokeText(text, cx + 5, cy + 7); g.strokeText(text, cx, cy);
  const gr = g.createLinearGradient(0, cy - font / 2, 0, cy + font / 2); gr.addColorStop(0, fill); gr.addColorStop(1, fill2); g.fillStyle = gr; g.fillText(text, cx, cy);
  crayonOver(g, c.width, c.height, text.length * 7 + 3, 340, 0.14); g.fillStyle = 'rgba(255,255,255,0.55)'; g.save(); g.globalCompositeOperation = 'source-atop'; g.fillRect(0, cy - font * 0.42, c.width, font * 0.12); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.aspect = c.width / c.height; return wordCache[key] = t; }
const POPS = []; const popPool = [];
// p: {t, text, pos: Vector3|fn(t), size (m height), life, rot, fill, fill2, depth}
export function pop(p) { POPS.push({ life: 0.9, rot: (Math.sin(p.t * 13.1) * 0.18), size: 0.6, ...p }); }
export function updatePops(t) { let n = 0; if (window.NOPOP) { popPool.forEach(m => m.visible = false); return; }
  for (const p of POPS) { const age = t - p.t; if (age < 0 || age > p.life) continue; let m = popPool[n]; if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthTest: true, depthWrite: false, toneMapped: false })); m.renderOrder = 30; m.userData.outlineParameters = { visible: false }; scene.add(m); popPool.push(m); }
    n++; const tex = wordTex(p.text, p.fill, p.fill2); m.material.map = tex; m.material.depthTest = !!p.depth; m.material.needsUpdate = true; m.visible = true;
    const u = Math.min(1, age / 0.22); const sc = (1 + 0.35 * Math.sin(u * Math.PI) * (1 - u) * 2.2) * (u < 1 ? 0.4 + 0.6 * u : 1) * (1 + age * 0.12); const fade = 1 - Math.max(0, (age - p.life + 0.25) / 0.25);
    const pos = typeof p.pos === 'function' ? p.pos(t) : p.pos; m.position.copy(pos).add(V(0, age * (p.rise ?? 0.25), 0)); m.quaternion.copy(camera.quaternion); m.rotateZ(p.rot + Math.sin(age * 9) * 0.03);
    const dsc = Math.max(1, camera.position.distanceTo(m.position) / 7); m.scale.set(p.size * tex.aspect * sc * dsc, p.size * sc * dsc, 1); m.material.opacity = fade; }
  for (let i = n; i < popPool.length; i++) popPool[i].visible = false; }
// ------------------------------------------------------------------------------------------- hand cards (forearm + hand), vertical, billboarded about Y
export function handTex(kind, sleeve = '#cfe4f7', skin = '#fff1e2') { return canvasTex(320, 760, (g, w, h) => { g.lineJoin = g.lineCap = 'round'; const cx = 160;
  const arm = (x0, y0, x1, y1, wd) => { g.strokeStyle = INK; g.lineWidth = wd + 12; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = skin; g.lineWidth = wd; g.stroke(); };
  const sleeveRect = (x, wd) => { g.fillStyle = sleeve; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(x - wd / 2, -20, wd, 300, 20); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x - wd / 2 + 6, 240, wd - 12, 16); };
  if (kind === 'fold') { arm(70, 120, 120, 520, 70); arm(250, 120, 200, 520, 70); g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 6;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(92 + i * 36, 470 + (i % 2) * 6, 30, 170, 15); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(160, 520, 90, 64, 0, 0, 7); g.fill(); g.stroke();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(104 + i * 36, 520); g.lineTo(110 + i * 36, 590); g.lineWidth = 4; g.stroke(); } sleeveRect(70, 96); sleeveRect(250, 96); crayonOver(g, w, h, 9, 200, 0.08); return; }
  arm(cx, 180, cx, 560, 74); sleeveRect(cx, 110);
  g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 7;
  if (kind === 'fist') { g.beginPath(); g.roundRect(cx - 62, 520, 124, 150, 40); g.fill(); g.stroke(); g.lineWidth = 4; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(cx - 62 + i * 31, 600); g.lineTo(cx - 62 + i * 31, 668); g.stroke(); } g.beginPath(); g.ellipse(cx + 58, 560, 22, 40, 0.2, 0, 7); g.fillStyle = skin; g.fill(); g.lineWidth = 6; g.stroke(); }
  else if (kind === 'two') { g.beginPath(); g.roundRect(cx - 55, 500, 110, 110, 36); g.fill(); g.stroke(); for (const x of [-26, 10]) { g.beginPath(); g.roundRect(cx + x, 560, 34, 180, 17); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(cx - 52, 560, 22, 38, -0.3, 0, 7); g.fill(); g.stroke(); }
  else if (kind === 'palm') { g.beginPath(); g.roundRect(cx - 60, 500, 120, 130, 40); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(cx - 60 + i * 31, 590, 28, 140 - Math.abs(i - 1.5) * 18, 14); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(cx + 66, 540, 22, 46, 0.5, 0, 7); g.fill(); g.stroke(); }
  else if (kind === 'match') { g.beginPath(); g.roundRect(cx - 55, 500, 110, 120, 38); g.fill(); g.stroke(); g.strokeStyle = '#e8c088'; g.lineWidth = 14; g.beginPath(); g.moveTo(cx, 600); g.lineTo(cx, 740); g.stroke(); g.fillStyle = '#d8241a'; g.beginPath(); g.ellipse(cx, 742, 13, 18, 0, 0, 7); g.fill(); }
  crayonOver(g, w, h, kind.length * 5, 200, 0.08); }); }
export class HandCard { constructor(kind, sleeve, skin, len = 0.62) { this.tex = { [kind]: handTex(kind, sleeve, skin) }; this.sleeve = sleeve; this.skin = skin; this.len = len;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex[kind], transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false, color: 0xd4d4d4 }); const g = new THREE.PlaneGeometry(len * 320 / 760, len); g.translate(0, len * (745 / 760 - 0.5), 0); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.userData.outlineParameters = { visible: false }; this.grp = new THREE.Group(); this.grp.add(this.mesh); scene.add(this.grp); this.grp.visible = false; }
  kind(k) { if (!this.tex[k]) this.tex[k] = handTex(k, this.sleeve, this.skin); if (this.mat.map !== this.tex[k]) { this.mat.map = this.tex[k]; this.mat.needsUpdate = true; } }
  placeFacing(p, tilt = 0, scale = 1) { this.grp.visible = true; this.grp.position.copy(p); this.grp.quaternion.copy(camera.quaternion); this.grp.scale.setScalar(scale); this.mesh.rotation.set(0, 0, tilt); }
  place(p, tilt = 0) { this.grp.visible = true; this.grp.scale.setScalar(1); this.grp.quaternion.identity(); this.grp.position.copy(p); const c = camera.position; this.grp.rotation.set(0, Math.atan2(c.x - p.x, c.z - p.z), 0); this.mesh.rotation.z = tilt; }
}
// ------------------------------------------------------------------------------------------- newspaper (flutters via vertex bend)
export const PAPER = (() => { const tex = canvasTex(1024, 1320, (g, w, h) => { g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.textAlign = 'center';
    g.font = '900 92px Nunito'; g.fillText('THE CANYON GAZETTE', w / 2, 112); g.fillRect(40, 140, w - 80, 8); g.font = '800 30px Nunito'; g.fillText('EXTRA!  •  5¢  •  ALL THE NEWS THAT FITS', w / 2, 186); g.fillRect(40, 205, w - 80, 4);
    g.font = '900 118px Nunito'; g.fillStyle = '#c8202a'; g.fillText('THE KA-THUNK', w / 2, 340); g.fillText('BRIDGE!', w / 2, 460); g.fillStyle = INK; g.font = '800 40px Nunito'; g.fillText('Drivers pick the smooth ride', w / 2, 530);
    // cartoon panel: orange bridge with a bandage on the end, bouncing car
    g.fillStyle = '#fffaf0'; g.fillRect(70, 570, w - 140, 470); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(70, 570, w - 140, 470);
    g.fillStyle = '#e8a060'; g.beginPath(); g.moveTo(70, 900); g.lineTo(170, 900); g.lineTo(200, 1040); g.lineTo(70, 1040); g.fill(); g.beginPath(); g.moveTo(w - 70, 900); g.lineTo(w - 170, 900); g.lineTo(w - 200, 1040); g.lineTo(w - 70, 1040); g.fill();
    g.fillStyle = '#d8562a'; g.fillRect(165, 860, w - 335, 40); g.strokeRect(165, 860, w - 335, 40); g.lineWidth = 6; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(185 + i * 74, 900); g.lineTo(222 + i * 74, 960); g.lineTo(259 + i * 74, 900); g.stroke(); } g.beginPath(); g.moveTo(185, 960); g.lineTo(w - 185, 960); g.stroke();
    g.save(); g.translate(w - 205, 880); g.rotate(-0.5); g.fillStyle = '#ffe0c8'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-70, -26, 140, 52, 16); g.fill(); g.stroke(); g.fillStyle = '#f0c0a0'; g.fillRect(-26, -26, 52, 52); g.fillStyle = 'rgba(160,80,60,0.6)'; for (let i = 0; i < 9; i++) g.fillRect(-20 + (i % 3) * 16, -20 + Math.floor(i / 3) * 16, 5, 5); g.restore();
    g.save(); g.translate(560, 790); g.rotate(-0.12); g.fillStyle = '#3a78dc'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-110, -40, 220, 60, 22); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-60, -80, 110, 50, 18); g.fill(); g.stroke(); g.fillStyle = INK; for (const x of [-60, 60]) { g.beginPath(); g.arc(x, 28, 24, 0, 7); g.fill(); } g.restore();
    g.lineWidth = 5; for (const [x, y] of [[440, 720], [690, 700], [470, 690]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x > 500 ? 30 : -30), y - 40); g.stroke(); }
    g.font = '900 64px Nunito'; g.fillStyle = '#ff7a1a'; g.strokeStyle = INK; g.lineWidth = 8; g.strokeText('KA-THUNK!', 560, 660); g.fillText('KA-THUNK!', 560, 660);
    g.fillStyle = 'rgba(30,20,30,0.55)'; for (let c = 0; c < 3; c++) for (let i = 0; i < 9; i++) g.fillRect(70 + c * 300, 1080 + i * 24, 270 - (i % 4) * 30, 10); crayonOver(g, w, h, 5, 500, 0.05); });
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide, color: 0xcfc8ba }); const u = { uBend: { value: 0 }, uWave: { value: 0 }, uAmp: { value: 1 } };
  mat.onBeforeCompile = sh => { sh.uniforms.uBend = u.uBend; sh.uniforms.uWave = u.uWave; sh.uniforms.uAmp = u.uAmp; sh.vertexShader = 'uniform float uBend, uWave, uAmp;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    transformed.z += uAmp * (uBend * (transformed.x * transformed.x) * 1.4 + 0.06 * sin(transformed.y * 7.0 + uWave) * (0.5 + transformed.x) + 0.04 * sin(transformed.x * 9.0 + uWave * 1.3));`); };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.0, 16, 16), mat); m.castShadow = true; m.userData.outlineParameters = { visible: false }; scene.add(m); m.visible = false; return { mesh: m, u }; })();
// ------------------------------------------------------------------------------------------- notebook (open, readable) + matchstick
export const NOTE = (() => { const left = canvasTex(600, 820, (g, w, h) => { g.fillStyle = '#fffbea'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,140,220,0.5)'; g.lineWidth = 3; for (let y = 120; y < h; y += 52) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 20, y); g.stroke(); } g.strokeStyle = 'rgba(220,60,60,0.6)'; g.beginPath(); g.moveTo(80, 0); g.lineTo(80, h); g.stroke();
      g.fillStyle = '#2a4a9a'; g.font = '900 78px Nunito'; g.fillText('WINTER', 110, 150); g.font = '800 40px Nunito'; g.fillText('gap = a fist', 110, 230);
      g.save(); g.translate(300, 470); g.fillStyle = '#fff1e2'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.roundRect(-110, -100, 220, 200, 60); g.fill(); g.stroke(); g.lineWidth = 6; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(-110 + i * 55, 10); g.lineTo(-110 + i * 55, 98); g.stroke(); } g.restore();
      g.fillStyle = '#6ab0ff'; g.font = '900 90px Nunito'; g.fillText('❄', 430, 160); g.fillStyle = '#2a4a9a'; g.font = '800 44px Nunito'; g.fillText('≈ 6 inches', 150, 700); crayonOver(g, w, h, 4, 300, 0.05); });
    const right = canvasTex(600, 820, (g, w, h) => { g.fillStyle = '#fffbea'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,140,220,0.5)'; g.lineWidth = 3; for (let y = 120; y < h; y += 52) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 30, y); g.stroke(); }
      g.fillStyle = '#c8202a'; g.font = '900 78px Nunito'; g.fillText('SUMMER', 50, 150); g.font = '800 40px Nunito'; g.fillText('gap = a matchstick', 50, 230);
      g.save(); g.translate(300, 440); g.rotate(-0.6); g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(-150, 0); g.lineTo(130, 0); g.stroke(); g.strokeStyle = '#e8c088'; g.lineWidth = 16; g.stroke(); g.fillStyle = '#d8241a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(150, 0, 34, 24, 0, 0, 7); g.fill(); g.stroke(); g.restore();
      g.fillStyle = '#ffb020'; g.font = '900 90px Nunito'; g.fillText('☀', 440, 160); g.strokeStyle = '#1a6a3a'; g.lineWidth = 7; g.beginPath(); g.moveTo(60, 660); g.lineTo(540, 660); g.stroke(); for (const [x, d] of [[60, 1], [540, -1]]) { g.beginPath(); g.moveTo(x, 660); g.lineTo(x + d * 30, 640); g.moveTo(x, 660); g.lineTo(x + d * 30, 680); g.stroke(); }
      g.fillStyle = '#1a6a3a'; g.font = '900 50px Nunito'; g.fillText('LEAVE ROOM', 120, 740); g.fillText('FOR THE DIFFERENCE', 50, 800); crayonOver(g, w, h, 8, 300, 0.05); });
    const grp = new THREE.Group(); const mk = (tex, sx) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false, color: 0xd8d8d8 })); m.geometry.translate(sx * 0.105, 0, 0); m.userData.outlineParameters = { visible: false }; grp.add(m); return m; };
    const L = mk(left, -1), R = mk(right, 1); const cover = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.31, 0.012), new THREE.MeshStandardMaterial({ color: 0x8a3a22, roughness: 0.6 })); cover.position.z = -0.012; cover.userData.outlineParameters = { visible: false }; grp.add(cover);
    scene.add(grp); grp.visible = false; return { grp, L, R, open(u) { L.rotation.y = (1 - u) * 1.4; R.rotation.y = -(1 - u) * 1.4; } }; })();
export const MATCH = (() => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.07, 8), new THREE.MeshStandardMaterial({ color: 0xe8c088, roughness: 0.7 })); s.rotation.z = Math.PI / 2; g.add(s);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd8241a, roughness: 0.5 })); h.position.x = 0.037; h.scale.set(1.2, 1, 1); g.add(h); g.traverse(o => o.userData.outlineParameters = { visible: false }); scene.add(g); g.visible = false; return g; })();
// ------------------------------------------------------------------------------------------- chalk growth chart (on the road beside the joint)
export const CHALK = (() => { const tex = canvasTex(1024, 640, () => {}); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.userData.outlineParameters = { visible: false }; m.renderOrder = 3; scene.add(m); const last = { k: '' };
  // marks: [{x (m from left edge), label, p (0..1 drawn), doodle}]
  function draw(marks, title) { const key = JSON.stringify(marks.map(q => [q.x.toFixed(3), q.p.toFixed(2)])) + title; if (key === last.k) return; last.k = key; const g = tex.cv.getContext('2d'); g.clearRect(0, 0, 1024, 640); g.lineCap = 'round';
    const chalk = (fn, wdt) => { g.strokeStyle = 'rgba(255,255,255,0.88)'; g.lineWidth = wdt; fn(); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = wdt * 0.5; g.save(); g.translate(2, -2); fn(); g.restore(); };
    marks.forEach((q, i) => { if (q.p <= 0) return; const px = q.x / 1.6 * 1024; const yl = 40 + 560 * Math.min(1, q.p * 1.5); chalk(() => { g.beginPath(); g.moveTo(px, 40); g.lineTo(px, yl); g.stroke(); }, 7);
      if (q.p > 0.5) { const a = Math.min(1, (q.p - 0.5) * 2); g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = '900 62px Nunito'; g.textAlign = 'left'; const ly = 150 + i * 150, lx = 560; g.fillText(q.label, lx + 40, ly + 20);
        chalk(() => { g.beginPath(); g.moveTo(px, ly); g.lineTo(lx + 28, ly); g.stroke(); }, 4); g.globalAlpha = 1; } });
    if (title) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = '900 46px Nunito'; g.textAlign = 'left'; g.fillText(title, 600, 70); } tex.needsUpdate = true; }
  return { mesh: m, draw }; })();
// ------------------------------------------------------------------------------------------- explainer: glowing foot-segments along A's railing, chips flying to the gap, arrows, labels
export const glowAdd = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending });
export const EXPL = (() => { const N = 330; const segs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.58, 0.34, 0.3), glowAdd(0xffa020), N); segs.userData.outlineParameters = { visible: false }; segs.frustumCulled = false; segs.renderOrder = 22; scene.add(segs);
  const chips = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.25, 0.25), glowAdd(0xffd060), 120); chips.userData.outlineParameters = { visible: false }; chips.frustumCulled = false; chips.renderOrder = 23; scene.add(chips);
  const block = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 1.2), glowAdd(0xffb030)); block.userData.outlineParameters = { visible: false }; block.renderOrder = 24; scene.add(block);
  const arrow = (col) => { const g = new THREE.Group(); const m = glowAdd(col); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1, 16), m); sh.rotation.z = -Math.PI / 2; sh.geometry.translate(0, 0.5, 0); const hd = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.0, 20), m); hd.rotation.z = -Math.PI / 2;
    g.add(sh, hd); g.userData = { sh, hd, m }; g.traverse(o => { o.userData.outlineParameters = { visible: false }; o.renderOrder = 25; }); scene.add(g); g.visible = false;
    g.setLen = (L, w = 1) => { sh.scale.set(w, Math.max(0.01, L - 2 * w), w); hd.scale.setScalar(w); hd.position.x = Math.max(0.01, L - 2 * w) + 1.0 * w; }; return g; };
  return { segs, chips, block, N, arrow, arrows: { grow: arrow(0xffa020), ok: arrow(0x3aff6a), l: arrow(0xff3a2a), r: arrow(0xff3a2a), up: arrow(0xff3a2a), up2: arrow(0xffa020) } }; })();
export const LABELS = []; export function label(text, fill, fill2) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: wordTex(text, fill, fill2, 120), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 31; m.userData.outlineParameters = { visible: false }; scene.add(m); m.visible = false;
  m.show = (p, size, a = 1, rot = 0) => { m.visible = a > 0.01; m.position.copy(p); m.quaternion.copy(camera.quaternion); m.rotateZ(rot); const asp = m.material.map.aspect; m.scale.set(size * asp, size, 1); m.material.opacity = a; }; LABELS.push(m); return m; }
