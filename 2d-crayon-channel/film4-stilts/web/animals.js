// Toy 3D animals (inked, matte): camels (caravan, loaded with stone), goats on platforms, chickens. Pose is a pure function of t.
import * as THREE from 'three';
import { scene } from '/web/world.js';
import { M } from '/web/desert.js';
import { Kit, V } from '/web/kit.js';

function limb(parent, x, y, z, len, w, mat) { const piv = new THREE.Group(); piv.position.set(x, y, z); parent.add(piv); const k = new Kit(); k.box(w, len, w, mat, 0, -len / 2, 0, [0, 0, 0], w * 0.3); k.build(piv, { thick: 0.0028 }); return piv; }
// ---------------------------------------------------------------- camel
export class Camel {
  constructor(load = 'pack', blanket = M.saddle) {
    this.root = new THREE.Group(); scene.add(this.root); const body = new THREE.Group(); body.position.y = 1.6; this.root.add(body); this.body = body;
    const k = new Kit();
    k.sphere(0.6, M.camel, 0, 0, 0, [1.9, 0.82, 0.82]);                       // long barrel body
    k.sphere(0.5, M.camel, -0.05, 0.42, 0, [1.15, 1.0, 0.78]);                // big hump
    k.sphere(0.2, M.camelD, -1.12, 0.05, 0, [0.6, 0.9, 0.9]);                 // rump
    k.beam(V(-1.12, 0.05, 0), V(-1.25, -0.55, 0), 0.06, 0.06, M.camelD, 0.02);   // tail
    // blanket draped over the hump (a cap slightly larger than the hump), fringe band, saddle seat with a gold pommel
    { const cap = new THREE.SphereGeometry(0.5, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.46); k.add(cap, blanket, [-0.05, 0.45, 0], [0, 0, 0], [1.24, 1.06, 0.98]);
      const band = new THREE.CylinderGeometry(0.5, 0.5, 0.07, 28, 1, true); k.add(band, M.gold, [-0.05, 0.62, 0], [0, 0, 0], [1.25, 1, 0.99]);
      for (const sz of [0.44, -0.44]) k.box(0.95, 0.42, 0.04, blanket, -0.05, 0.42, sz, [sz > 0 ? 0.28 : -0.28, 0, 0], 0.02);
      k.box(0.46, 0.12, 0.5, M.saddleS || M.wood, -0.05, 0.98, 0, [0, 0, 0], 0.05); k.box(0.08, 0.2, 0.12, M.gold, 0.2, 1.06, 0, [0, 0, 0.2], 0.03); k.box(0.08, 0.16, 0.36, M.wood, -0.3, 1.04, 0, [0, 0, -0.2], 0.03); }
    if (load === 'stone') for (const sz of [-0.66, 0.66]) { k.box(0.6, 0.45, 0.34, M.stone, -0.05, 0.25, sz, [0, 0, 0], 0.05); k.box(0.55, 0.4, 0.32, M.stoneD, -0.05, 0.68, sz * 0.94, [0, 0, 0], 0.05); }
    if (load === 'pack') for (const sz of [-0.62, 0.62]) k.sphere(0.34, (sz > 0 ? M.bagA : M.bagB), -0.05, 0.35, sz, [1.25, 1, 0.65]);
    k.build(body, { thick: 0.0028 });
    // S-curved neck: forward + down, then up to the head
    const neck = new THREE.Group(); neck.position.set(1.0, 0.1, 0); body.add(neck); this.neck = neck;
    const nk = new Kit(); nk.beam(V(0, 0, 0), V(0.45, -0.18, 0), 0.34, 0.3, M.camel, 0.12); nk.beam(V(0.45, -0.18, 0), V(0.75, 0.35, 0), 0.26, 0.24, M.camel, 0.1); nk.beam(V(0.75, 0.35, 0), V(0.8, 0.78, 0), 0.24, 0.22, M.camel, 0.1); nk.build(neck, { thick: 0.0028 });
    const head = new THREE.Group(); head.position.set(0.82, 0.86, 0); neck.add(head); this.head = head;
    const hk = new Kit(); hk.box(0.6, 0.27, 0.26, M.camel, 0.25, 0, 0, [0, 0, -0.08], 0.11); hk.box(0.22, 0.2, 0.24, M.camelD, 0.52, -0.06, 0, [0, 0, 0], 0.08);
    hk.sphere(0.05, M.dark, 0.1, 0.08, 0.13); hk.sphere(0.05, M.dark, 0.1, 0.08, -0.13); hk.box(0.12, 0.04, 0.05, M.camelD, 0.1, 0.15, 0.12, [0, 0, -0.2], 0.01); hk.box(0.12, 0.04, 0.05, M.camelD, 0.1, 0.15, -0.12, [0, 0, -0.2], 0.01);
    hk.box(0.07, 0.15, 0.05, M.camelD, -0.06, 0.18, 0.1, [0, 0, 0.35], 0.02); hk.box(0.07, 0.15, 0.05, M.camelD, -0.06, 0.18, -0.1, [0, 0, 0.35], 0.02);
    hk.box(0.04, 0.03, 0.3, M.saddle, 0.3, 0.0, 0, [0, 0, 0], 0.01); hk.build(head, { thick: 0.0028 });
    this.legs = []; for (const lx of [0.72, -0.78]) for (const lz of [0.3, -0.3]) { const up = limb(body, lx, -0.32, lz, 0.72, 0.19, M.camel), lo = limb(up, 0, -0.72, 0, 0.62, 0.14, M.camel);
      const fk = new Kit(); fk.sphere(0.1, M.camelD, 0, 0, 0); fk.box(0.26, 0.08, 0.24, M.camelD, 0.04, -0.62, 0, [0, 0, 0], 0.03); fk.build(lo, { thick: 0.0028 }); this.legs.push({ up, lo, ph: (lx > 0 ? 0 : Math.PI) + (lz > 0 ? 0 : Math.PI * 0.5) }); }
    this.saddleY = 1.6 + 1.04;
  }
  place(x, y, z, head, ph = null, laugh = 0) {
    this.root.position.set(x, y, z); this.root.rotation.y = -head;
    for (const L of this.legs) { const a = ph == null ? 0 : Math.sin(ph + L.ph); L.up.rotation.z = 0.32 * a; L.lo.rotation.z = -0.3 * Math.max(0, -Math.cos(ph == null ? 0 : ph + L.ph)) - 0.04; }
    this.body.position.y = 1.6 + (ph == null ? 0 : 0.04 * Math.abs(Math.sin(ph))); this.body.rotation.z = ph == null ? 0 : 0.025 * Math.sin(ph * 2);
    this.neck.rotation.z = 0.06 * Math.sin((ph ?? 0) * 2) + 0.12 * laugh * Math.sin(laugh * 30); this.head.rotation.z = 0.15 * laugh;
  }
  seat() { this.root.updateMatrixWorld(true); return new THREE.Vector3(-0.05, 1.6 + 1.04, 0).applyMatrix4(this.root.matrixWorld); }
}
// ---------------------------------------------------------------- goat
export class Goat {
  constructor(col = M.goat) {
    this.root = new THREE.Group(); scene.add(this.root); const k = new Kit(); const b = new THREE.Group(); b.position.y = 0.55; this.root.add(b); this.b = b;
    k.sphere(0.3, col, 0, 0, 0, [1.4, 0.85, 0.8]); k.box(0.1, 0.12, 0.08, col, -0.45, 0.12, 0, [0, 0, 0.6], 0.03); k.build(b, { thick: 0.0028 });
    const h = new THREE.Group(); h.position.set(0.42, 0.18, 0); b.add(h); this.h = h; const hk = new Kit();
    hk.box(0.3, 0.2, 0.18, col, 0.08, 0.05, 0, [0, 0, -0.5], 0.06); hk.sphere(0.035, M.dark, 0.05, 0.12, 0.09); hk.sphere(0.035, M.dark, 0.05, 0.12, -0.09);
    hk.beam(V(-0.02, 0.15, 0.05), V(-0.15, 0.34, 0.09), 0.04, 0.04, M.horn, 0.015); hk.beam(V(-0.02, 0.15, -0.05), V(-0.15, 0.34, -0.09), 0.04, 0.04, M.horn, 0.015);
    hk.box(0.04, 0.12, 0.04, M.goatD, 0.18, -0.1, 0, [0, 0, 0.3], 0.01); hk.box(0.16, 0.05, 0.08, col, -0.04, 0.12, 0.13, [0.6, 0, 0], 0.02); hk.box(0.16, 0.05, 0.08, col, -0.04, 0.12, -0.13, [-0.6, 0, 0], 0.02);
    hk.build(h, { thick: 0.0028 });
    this.legs = []; for (const lx of [0.25, -0.25]) for (const lz of [0.12, -0.12]) this.legs.push(limb(b, lx, -0.1, lz, 0.45, 0.07, M.goatD));
  }
  place(x, y, z, head, t, seed = 0) { this.root.position.set(x, y, z); this.root.rotation.y = -head; const chew = Math.sin(t * 7 + seed), look = Math.sin(t * 0.6 + seed * 3);
    this.h.rotation.set(0.15 * look, 0.3 * look, -0.25 + 0.4 * Math.max(0, Math.sin(t * 0.5 + seed)) * 0 + 0.05 * chew); this.b.rotation.z = 0.02 * Math.sin(t * 2 + seed); }
}
// ---------------------------------------------------------------- chicken
export class Hen {
  constructor(col = M.hen) {
    this.root = new THREE.Group(); this.root.scale.setScalar(1.7); scene.add(this.root); const b = new THREE.Group(); b.position.y = 0.2; this.root.add(b); this.b = b; const k = new Kit();
    k.sphere(0.13, col, 0, 0, 0, [1.25, 1, 0.95]); k.sphere(0.07, col, -0.15, 0.08, 0, [0.7, 1.3, 0.5]); k.build(b, { thick: 0.0026 });
    const h = new THREE.Group(); h.position.set(0.12, 0.12, 0); b.add(h); this.h = h; const hk = new Kit();
    hk.sphere(0.065, col, 0, 0, 0); hk.box(0.06, 0.02, 0.025, M.henY, 0.07, -0.005, 0, [0, 0, -0.2], 0.006); hk.box(0.05, 0.05, 0.015, M.henR, -0.005, 0.06, 0, [0, 0, 0], 0.01); hk.box(0.025, 0.04, 0.012, M.henR, 0.04, -0.045, 0, [0, 0, 0], 0.006);
    hk.sphere(0.012, M.dark, 0.03, 0.015, 0.05); hk.sphere(0.012, M.dark, 0.03, 0.015, -0.05); hk.build(h, { thick: 0.0026 });
    const lk = new Kit(); for (const lz of [0.04, -0.04]) lk.box(0.015, 0.12, 0.015, M.henY, 0, 0.09, lz, [0, 0, 0], 0.004); lk.build(this.root, { thick: 0.0024 });
  }
  place(x, y, z, head, t, seed = 0) { this.root.position.set(x, y, z); this.root.rotation.y = -head; const peck = Math.max(0, Math.sin(t * 3.1 + seed * 2.3)) ** 6;
    this.b.rotation.z = -0.5 * peck; this.h.rotation.z = -0.3 * peck + 0.08 * Math.sin(t * 9 + seed); }
}
