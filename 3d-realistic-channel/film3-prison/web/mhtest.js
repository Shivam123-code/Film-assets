import * as THREE from 'three';
import { renderer, scene, camera, sun, hemi } from '/web/world.js';
import { skyState, applySky } from '/web/sky.js';
import { composer, grade, dof } from '/web/post.js';
import { loadMH, MHBody } from '/web/mhchar.js';
await document.fonts.ready;
const st = skyState([[0, 'golden', 1]], 0); applySky(st, 0);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: new THREE.Color('#8a7a6a'), roughness: 0.9 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const wall = new THREE.Mesh(new THREE.BoxGeometry(30, 6, 0.3), new THREE.MeshStandardMaterial({ color: new THREE.Color('#5a6a7a'), roughness: 0.85 })); wall.position.set(0, 3, -3); wall.receiveShadow = true; scene.add(wall);
sun.position.set(-4, 7, 9); sun.target.position.set(0, 1, 0); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); sun.shadow.camera.updateProjectionMatrix();
const names = (new URLSearchParams(location.search).get('cast') || 'prof').split(',');
const C = {};
for (const n of names) { C[n] = new MHBody(await loadMH(n)); scene.add(C[n].root); }
await new Promise(r => setTimeout(r, 1500));
window.C = C;
const MOR = { smile: { mouthSmileLeft: 1, mouthSmileRight: 1, cheekSquintLeft: 0.5, cheekSquintRight: 0.5 }, aa: { viseme_aa: 1 }, sad: { browInnerUp: 1, mouthFrownLeft: 0.8, mouthFrownRight: 0.8 }, angry: { browDownLeft: 1, browDownRight: 1, noseSneerLeft: 0.6, noseSneerRight: 0.6, mouthPressLeft: 0.5, mouthPressRight: 0.5 }, surprise: { browInnerUp: 1, browOuterUpLeft: 1, browOuterUpRight: 1, eyeWideLeft: 1, eyeWideRight: 1, jawOpen: 0.5 }, blink: { eyeBlinkLeft: 1, eyeBlinkRight: 1 } };
window.shot = (name) => {
  grade.uniforms.boil.value.set(0, 0); dof.uniforms.aper.value = 0;
  const [kind, who, expr, yawS] = name.split(':'); const c = C[who];
  Object.values(C).forEach(q => q.root.visible = q === c);
  c.clearMorphs(); if (expr && MOR[expr]) for (const [k, v] of Object.entries(MOR[expr])) c.morph(k, v);
  c.root.rotation.y = +(yawS || 0);
  const h = c.height;
  if (kind === 'full') { camera.position.set(0.6, 1.0, 4.2); camera.fov = 32; camera.lookAt(0, h * 0.52, 0); }
  else if (kind === 'mid') { camera.position.set(0.3, h * 0.85, 1.7); camera.fov = 30; camera.lookAt(0, h * 0.8, 0); }
  else { camera.position.set(0.12, h * 0.94, 0.62); camera.fov = 28; camera.lookAt(0, h * 0.935, 0); }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.9);
};
window.READY = true;
