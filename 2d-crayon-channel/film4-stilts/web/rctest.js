import * as THREE from 'three';
import { buildCharacter, LOOKS } from '/web/rc/rig.js';
import '/web/rc/desert_cast.js';
import { setFaceLight, FACE_U } from '/web/rc/faceLight.js';
const W = 1600, H = 900;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#9cc4ea');
const sun = new THREE.DirectionalLight('#ffe2b0', 2.6); sun.position.set(-4, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 }); scene.add(sun);
scene.add(new THREE.HemisphereLight('#bcd4ff', '#8a6a48', 0.8));
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#d8b07a', roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 200); cam.position.set(0, 1.0, 6.2); cam.lookAt(0, 0.55, 0);
window.shot = (whoList, acts, f = 30) => {
  if (window.CLOSE) { cam.position.set(0, 1.25, 2.6); cam.lookAt(0, 0.95, 0); } else { cam.position.set(0, 1.0, 6.2); cam.lookAt(0, 0.55, 0); }
  for (const o of scene.children.filter(o => o.userData.rcRoot)) scene.remove(o);
  setFaceLight('golden', 0, sun.position.clone());
  whoList.forEach((who, i) => {
    const x = (i - (whoList.length - 1) / 2) * 0.85;
    const a = acts[i] || {};
    scene.add(buildCharacter({ who, p: [x, 0, 0], act: a.act || 'idle', expr: a.expr || 'neutral', talk: a.talk, view: a.view || 'front', gaze: 'cam', seed: i }, f, cam.position));
  });
  renderer.render(scene, cam); return renderer.domElement.toDataURL('image/jpeg', 0.92);
};
window.READY = true;
