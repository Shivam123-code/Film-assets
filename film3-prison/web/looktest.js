// Character look test: a line-up of the cast + face close-ups (expressions and visemes)
import * as THREE from 'three';
import { renderer, scene, camera, sun, hemi } from '/web/world.js';
import { skyState, applySky } from '/web/sky.js';
import { composer, grade, dof } from '/web/post.js';
import { Person, makeProp, EXPR } from '/web/chars3d.js';
await document.fonts.ready;
const st = skyState([[0, 'golden', 1]], 0); applySky(st, 0);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: new THREE.Color('#8a7a6a'), roughness: 0.9 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const wall = new THREE.Mesh(new THREE.BoxGeometry(30, 6, 0.3), new THREE.MeshStandardMaterial({ color: new THREE.Color('#9a4a36'), roughness: 0.85 })); wall.position.set(0, 3, -3); wall.receiveShadow = true; scene.add(wall);
sun.position.set(-4, 7, 9); sun.target.position.set(0, 1, 0); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); sun.shadow.camera.updateProjectionMatrix();
const cast = [['prof', 'smug', 'behind'], ['judge', 'deadpan', 'gavelUp'], ['guard1', 'laugh', 'laughHold'], ['captain', 'angry', 'angryPoint'], ['reporter', 'joy', 'wipeEye'], ['manager', 'crying', 'cryFace'], ['tough', 'furious', 'plead'], ['mom', 'sad', 'plead'], ['oldcon', 'worried', 'idle'], ['cop1', 'stern', 'idle'], ['lawyer2', 'amused', 'crossed']];
const P = cast.map(([lk, f, p], i) => { const pp = new Person(lk, 10 + i); pp.act([{ t: 0, pose: p, face: f, dur: 0.01 }]); scene.add(pp.root); if (lk === 'judge') pp.hold('gavel', makeProp('gavel')); return pp; });
window.P = P;
window.shot = (name) => {
  grade.uniforms.boil.value.set(0, 0); dof.uniforms.aper.value = 0;
  if (name === 'lineup') { P.forEach((p, i) => p.place((i - 5) * 0.95, 0, 0, 1.2, { yaw: 0, camera, lookAt: new THREE.Vector3(0, 1.6, 9) })); camera.position.set(0, 1.25, 8.6); camera.fov = 44; camera.lookAt(0, 0.95, 0); }
  else if (name.startsWith('mid:') || name.startsWith('full:')) { const [kind, who, expr, pose, yawS] = name.split(':'); const i = cast.findIndex(c => c[0] === who); const p = P[i]; P.forEach((q, k) => q.root.visible = k === i);
    p.act([{ t: 0, pose: pose || 'idle', face: expr, dur: 0.01 }]); p.lipT = null; p.place(0, 0, 0, 1.7, { yaw: +(yawS || 0.5), camera, lookAt: new THREE.Vector3(0.6, 1.5, 3) });
    if (kind === 'mid') { camera.position.set(0.5, 1.45 * p.s, 2.2); camera.fov = 30; camera.lookAt(0, 1.3 * p.s, 0); } else { camera.position.set(0.9, 1.1, 4.6); camera.fov = 30; camera.lookAt(0, 0.92 * p.s, 0); } }
  else { const [_, who, expr, vis] = name.split(':'); const i = cast.findIndex(c => c[0] === who); const p = P[i]; P.forEach((q, k) => q.root.visible = k === i);
    p.act([{ t: 0, pose: 'idle', face: expr, dur: 0.01 }]); if (vis) p.lip({ t0: 0, fps: 30, v: vis.repeat(100), o: new Array(100).fill(0.75), e: new Array(100).fill(0) }); else p.lipT = null;
    const back = name.endsWith(':back'); p.place(0, 0, 0, 1.7, { yaw: back ? Math.PI + 0.5 : 0.35, camera, lookAt: new THREE.Vector3(0.3, 1.66, 3) }); const hy = 1.66 * p.s; camera.position.set(0.42, hy + 0.03, 0.95); camera.fov = 26; camera.lookAt(0.02, hy - 0.02, 0); }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.9);
};
window.READY = true;
