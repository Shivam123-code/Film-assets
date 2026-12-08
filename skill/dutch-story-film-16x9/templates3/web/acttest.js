import * as THREE from 'three';
import { renderer, scene, camera, sun, hemi } from '/web/world.js';
import { skyState, applySky } from '/web/sky.js';
import { composer, grade, dof, inkSetup } from '/web/post.js';
import { Actor } from '/web/actor.js';
await document.fonts.ready;
const st = skyState([[0, 'golden', 1]], 0); applySky(st, 0);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: new THREE.Color('#8a7a6a'), roughness: 0.9 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const wall = new THREE.Mesh(new THREE.BoxGeometry(30, 6, 0.3), new THREE.MeshStandardMaterial({ color: new THREE.Color('#5a6a7a'), roughness: 0.85 })); wall.position.set(0, 3, -7); wall.receiveShadow = true; scene.add(wall);
const chair = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.46, 0.45), new THREE.MeshStandardMaterial({ color: '#6a4a30' })); chair.position.set(0, 0.23, -0.12); chair.castShadow = chair.receiveShadow = true; scene.add(chair); chair.visible = false;
sun.position.set(-4, 7, 9); sun.target.position.set(0, 1, 0); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); sun.shadow.camera.updateProjectionMatrix();
const names = (new URLSearchParams(location.search).get('cast') || 'prof').split(',');
const looks = { prof: { glasses: 'round' }, reporter: { glasses: 'half' }, judge: { glasses: 'half' } };
const C = {};
for (const n of names) { C[n] = await Actor.create(n, looks[n] || {}, names.indexOf(n) + 3); scene.add(C[n].root); }
await new Promise(r => setTimeout(r, 2000));
window.C = C; inkSetup(scene);
const M = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
function stick(L, r, c) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 12), M(c)); m.position.y = L / 2; g.add(m); return g; }
const PROPS = {
  gavelUp: (c) => { const g = stick(0.26, 0.012, '#5a3418'); g.position.y = -0.06; const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.11, 16).rotateZ(Math.PI / 2), M('#5a3418')); hd.position.y = 0.26; g.add(hd); c.hold(g, 'R'); },
  gavelDn: (c) => PROPS.gavelUp(c),
  mop: (c) => { const g = stick(1.4, 0.013, '#c8b088'); g.children[0].position.y = 0.0; const hd = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.12), M('#ddd8c8')); hd.position.y = -0.72; g.add(hd); c.holdTwo(g, 'R'); },
  holdMop: (c) => { const g = stick(1.4, 0.013, '#c8b088'); g.position.y = -0.95; const hd = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.12), M('#ddd8c8')); g.add(hd); c.hold(g, 'R', { rot: [Math.PI, 0, 0] }); },
  flashlight: (c) => { const g = stick(0.22, 0.017, '#222'); g.position.y = -0.08; const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.04, 16), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffe8a0', emissiveIntensity: 2 })); lens.position.y = 0.24; g.add(lens); c.hold(g, 'R'); },
  hammer: (c) => { const g = stick(0.32, 0.013, '#7a5030'); g.position.y = -0.08; const hd = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.035), M('#555')); hd.position.y = 0.31; g.add(hd); c.hold(g, 'R'); },
  hammerDn: (c) => PROPS.hammer(c),
  coffee: (c) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 16), M('#f2efe8')); c.hold(g, 'R', { rot: [0, 0, 0] }); },
  carry: (c) => { const g = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.08), new THREE.MeshStandardMaterial({ color: '#e8b830', metalness: 1, roughness: 0.3 })); c.hold(g, 'R', { pos: [0.08, 0, 0.0] }); },
  bag: (c) => { const g = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.12), M('#b89060')); g.position.set(0, 0, 0.0); const w = new THREE.Group(); g.position.y = 0; g.position.z = 0.17; w.add(g); c.hold(w, 'L', { rot: [-Math.PI / 2, 0, 0] }); },
};
// shot  "kind:who:pose:face:yaw[:walkPhase]"   kind = full|mid|face|top
window.shot = (name) => {
  grade.uniforms.boil.value.set(0, 0); dof.uniforms.aper.value = 0;
  const [kind, who, pose, face, yawS, wp] = name.split(':'); const c = C[who];
  Object.values(C).forEach(q => q.root.visible = q === c);
  c.keys = []; c.act([{ t: -10, pose: pose || 'idle', face: face || 'rest', dur: 0.01, fdur: 0.01 }]);
  chair.visible = (pose || '').startsWith('sit');
  for (const q of Object.values(C)) { for (const h of q.held) h.holder.parent.remove(h.holder); q.held = []; for (const tp of q.two) q.root.remove(tp.obj); q.two = []; }
  if (PROPS[pose]) PROPS[pose](c);
  const yaw = +(yawS || 0); const h = c.h;
  const cam = new THREE.Vector3(Math.sin(yaw) * 3.8, 1.0, Math.cos(yaw) * 3.8);
  const speed = wp !== undefined && wp !== '' ? 1.2 : 0;
  c.place(0, 0, 0, 3.3, { yaw: 0, camera, lookAt: kind === 'face' ? new THREE.Vector3(Math.sin(yaw) * 2, h * 0.93, Math.cos(yaw) * 2) : new THREE.Vector3(Math.sin(yaw) * 2, 1.5, Math.cos(yaw) * 2), walk: +(wp || 0), speed });
  if (kind === 'hand') { c.keys = []; c.act([{ t: -10, pose: { R: [0.25, -0.3, 0.85], pR: [1, -0.5, -0.4], hR: pose, twR: +(face || 0) }, face: 'rest', dur: 0.01 }]); c.place(0, 0, 0, 3.3, {}); const W = new THREE.Vector3(); c.B['wrist.R'].getWorldPosition(W); camera.position.set(W.x - 0.05, W.y + 0.12, W.z + 0.45); camera.fov = 30; camera.lookAt(W.x - 0.03, W.y - 0.02, W.z + 0.06); }
  else if (kind === 'full') { camera.position.copy(cam); camera.fov = 34; camera.lookAt(0, h * 0.5, 0); }
  else if (kind === 'mid') { camera.position.set(Math.sin(yaw) * 1.9, h * 0.82, Math.cos(yaw) * 1.9); camera.fov = 30; camera.lookAt(0, h * 0.72, 0); }
  else { camera.position.set(Math.sin(yaw) * 0.75, h * 0.93, Math.cos(yaw) * 0.75); camera.fov = 26; camera.lookAt(0, h * 0.925, 0); }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.9);
};
window.READY = true;
window.ikdbg = (who, pose) => {
  const c = C[who]; c.keys = []; c.act([{ t: -10, pose, face: 'rest', dur: 0.01 }]); c.place(0, 0, 0, 3.3, {});
  const out = {};
  for (const s of ['L', 'R']) {
    const r = c.rest[s]; const P = c.stateAt(3.3).P; const S = new THREE.Vector3(); c.B['upperarm01.' + s].getWorldPosition(S);
    const T = S.clone().add(new THREE.Vector3(P[s][0] * r.sx, P[s][1], P[s][2]).multiplyScalar(r.len));
    const W = new THREE.Vector3(); c.B['wrist.' + s].getWorldPosition(W); const E = new THREE.Vector3(); c.B['lowerarm01.' + s].getWorldPosition(E);
    out[s] = { S: S.toArray().map(v => +v.toFixed(3)), T: T.toArray().map(v => +v.toFixed(3)), E: E.toArray().map(v => +v.toFixed(3)), W: W.toArray().map(v => +v.toFixed(3)), len: +r.len.toFixed(3) };
  }
  return out;
};
window.lineup = (spec) => {
  grade.uniforms.boil.value.set(0, 0); dof.uniforms.aper.value = 0; chair.visible = false;
  const items = spec.split(',').map(s => s.split('/'));
  const n = items.length;
  Object.values(C).forEach(q => q.root.visible = false);
  items.forEach(([who, pose, face], i) => { const c = C[who]; c.keys = []; c.act([{ t: -10, pose: pose || 'idle', face: face || 'rest', dur: 0.01, fdur: 0.01 }]);
    const x = (i - (n - 1) / 2) * 0.82; c.place(x, 0, -Math.abs(i - (n - 1) / 2) * 0.12, 3.3 + i, { yaw: -x * 0.08, lookAt: new THREE.Vector3(0, 1.6, 7) }); });
  camera.position.set(0, 1.3, 9.2); camera.fov = 40; camera.lookAt(0, 0.98, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  sun.target.position.set(0, 1, 0); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6 }); sun.shadow.camera.updateProjectionMatrix();
  composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.92);
};
