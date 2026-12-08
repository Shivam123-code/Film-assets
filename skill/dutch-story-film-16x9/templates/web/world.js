import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
export const W = globalThis.RES_W || 1920, H = globalThis.RES_H || 1080;   // RES_W/RES_H: thumbnail plates only (film renders at 1080p)
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
export const scene = new THREE.Scene(); export const camera = new THREE.PerspectiveCamera(34, W / H, 0.05, 6000); scene.add(camera);
const pm = new THREE.PMREMGenerator(renderer);
export const ENV = pm.fromEquirectangular(await new RGBELoader().loadAsync('/assets/hdri/alps_field.hdr')).texture;
scene.environment = ENV; scene.environmentIntensity = 0.62;
const TL = new THREE.TextureLoader();
export const sun = new THREE.DirectionalLight(0xfff0d8, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 600 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun); scene.add(sun.target);
export const hemi = new THREE.HemisphereLight(0xa8c8ff, 0x6a5040, 0.5); scene.add(hemi);
const GL = new GLTFLoader();
export async function load(name, keep = n => true) { const g = await GL.loadAsync(`/assets/models/${name}/${name}.gltf`); const del = [];
  g.scene.traverse(o => { if (o.isMesh) { if (!keep(o.name)) del.push(o); else { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 8; o.userData.outlineParameters = { visible: false }; } } }); del.forEach(o => o.parent.remove(o)); return g.scene; }
const texCache = {};
export function pbrTex(name, rep, extra = {}) { const ld = s => { const t = TL.load(`/assets/tex/${name}_${s}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; if (s === 'diff') t.colorSpace = THREE.SRGBColorSpace; return t; };
  const arm = ld('arm'); return new THREE.MeshStandardMaterial({ map: ld('diff'), normalMap: ld('nor'), roughnessMap: arm, aoMap: arm, metalness: 0, roughness: 1, ...extra }); }
export function texSet(name) { if (texCache[name]) return texCache[name]; const ld = s => { const t = TL.load(`/assets/tex/${name}_${s}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (s === 'diff') t.colorSpace = THREE.SRGBColorSpace; return t; };
  return texCache[name] = { diff: ld('diff'), nor: ld('nor'), arm: ld('arm') }; }
