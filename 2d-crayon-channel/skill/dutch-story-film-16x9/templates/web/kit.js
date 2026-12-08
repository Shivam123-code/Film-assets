// Shared bevelled geometry kit (from trains.js): rounded boxes, lathes, rivets; parts merged per material, ink on paint.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const paint = (c, o = {}) => { const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.46, metalness: 0.04, clearcoat: 0.35, clearcoatRoughness: 0.32, ...o }); m.userData.ink = true; return m; };
export const MAT = {
  black: paint(0x1b1c24, { roughness: 0.4 }), iron: new THREE.MeshStandardMaterial({ color: 0x34343c, metalness: 0.7, roughness: 0.42 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xf0c24a, metalness: 1, roughness: 0.2, envMapIntensity: 1.5 }), chrome: new THREE.MeshStandardMaterial({ color: 0xe8eef6, metalness: 1, roughness: 0.14 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xb8bec8, metalness: 0.92, roughness: 0.3 }), red: paint(0xd8281e), white: paint(0xf6f2e8),
  tire: new THREE.MeshStandardMaterial({ color: 0x1e1e22, roughness: 0.75 }), lamp: new THREE.MeshBasicMaterial({ color: 0xfff2b8, toneMapped: false }),
  tail: new THREE.MeshBasicMaterial({ color: 0xff3a2a, toneMapped: false }), warmWin: new THREE.MeshBasicMaterial({ color: 0xffc870, toneMapped: false }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xbfe0ff, roughness: 0.1, transparent: true, opacity: 0.14, clearcoat: 0.2, envMapIntensity: 0.25, depthWrite: false }),
  seat: new THREE.MeshStandardMaterial({ color: 0x8a2a22, roughness: 0.6 }), dark: new THREE.MeshStandardMaterial({ color: 0x2a2630, roughness: 0.7 }),
};
MAT.white.userData.ink = false; MAT.red.userData.ink = true;
export class Kit { constructor() { this.parts = new Map(); }
  addM(geo, mat, m) { const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m); if (!this.parts.has(mat)) this.parts.set(mat, []); this.parts.get(mat).push(g); return this; }
  add(geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) { return this.addM(geo, mat, new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(...scl))); }
  box(w, h, d, mat, x, y, z, r = [0, 0, 0], rad) { const rr = rad != null ? rad : Math.min(0.05, Math.min(w, h, d) * 0.3); return this.add(rr > 0.004 ? new RoundedBoxGeometry(w, h, d, 2, rr) : new THREE.BoxGeometry(w, h, d), mat, [x, y, z], r); }
  // rounded beam between two points (local x along the beam), cross-section w (horizontal) x h
  beam(a, b, w, h, mat, rad, up = V(0, 1, 0)) { const d = b.clone().sub(a), L = d.length(); const xa = d.clone().normalize(); let za = new THREE.Vector3().crossVectors(xa, up); if (za.lengthSq() < 1e-6) za = new THREE.Vector3().crossVectors(xa, V(1, 0, 0)); za.normalize(); const ya = new THREE.Vector3().crossVectors(za, xa);
    const m = new THREE.Matrix4().makeBasis(xa, ya, za); m.setPosition(a.clone().add(b).multiplyScalar(0.5)); const rr = rad != null ? rad : Math.min(0.05, Math.min(w, h) * 0.3);
    return this.addM(new RoundedBoxGeometry(L, h, w, 2, rr), mat, m); }
  cylX(r0, r1, len, mat, x, y, z, seg = 32) { return this.add(new THREE.CylinderGeometry(r1, r0, len, seg), mat, [x, y, z], [0, 0, -Math.PI / 2]); }
  cylY(r0, r1, h, mat, x, y, z, seg = 28) { return this.add(new THREE.CylinderGeometry(r1, r0, h, seg), mat, [x, y, z]); }
  cylZ(r, len, mat, x, y, z, seg = 24) { return this.add(new THREE.CylinderGeometry(r, r, len, seg), mat, [x, y, z], [Math.PI / 2, 0, 0]); }
  lathe(pts, mat, x, y, z, seg = 36, rot = [0, 0, 0]) { return this.add(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg), mat, [x, y, z], rot); }
  torus(R, r, mat, pos, rot) { return this.add(new THREE.TorusGeometry(R, r, 10, 36), mat, pos, rot); }
  sphere(r, mat, x, y, z, s = [1, 1, 1]) { return this.add(new THREE.SphereGeometry(r, 18, 12), mat, [x, y, z], [0, 0, 0], s); }
  rivets(pts, mat = MAT.brass, r = 0.028) { const sg = new THREE.SphereGeometry(r, 6, 4); for (const p of pts) this.add(sg, mat, p); return this; }
  build(group, { ink = true, shadow = true, thick = 0.0022 } = {}) { const out = []; for (const [mat, gs] of this.parts) { const clean = gs.map(g => { const o = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) if (g.attributes[a]) o.setAttribute(a, g.attributes[a]); if (!o.attributes.uv) o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(o.attributes.position.count * 2), 2)); return o; });
      const m = new THREE.Mesh(mergeGeometries(clean), mat); m.castShadow = shadow; m.receiveShadow = true; m.userData.outlineParameters = { visible: ink && (mat.userData.ink === true), thickness: thick }; group.add(m); out.push(m); } return out; }
  geoms() { const r = new Map(); for (const [mat, gs] of this.parts) { const clean = gs.map(g => { const o = new THREE.BufferGeometry(); for (const a of ['position', 'normal']) o.setAttribute(a, g.attributes[a]); return o; }); r.set(mat, mergeGeometries(clean)); } return r; }
}
