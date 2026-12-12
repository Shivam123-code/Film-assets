// One continuous camera (no cuts): keys {t, p, g, f, fr, ease}. Keys may be expressed in a moving frame (fr = name);
// at time t every key is converted to world space with that frame's CURRENT matrix, then cubic-Hermite interpolated.
import * as THREE from 'three';
export const FRAMES = {};            // name -> (t) => Matrix4
export const KEYS = [];
export const K = (t, p, g, f = 42, o = {}) => KEYS.push({ t, p, g, f, ...o });
const tmp = new THREE.Vector3();
function world(k, t, which) { const v = k[which]; const P = new THREE.Vector3(v[0], v[1], v[2]); const fr = which === 'g' && k.gfr !== undefined ? k.gfr : k.fr; if (fr && FRAMES[fr]) P.applyMatrix4(FRAMES[fr](t)); return P; }
export function camAt(t, ks = KEYS) { if (t <= ks[0].t) return { p: world(ks[0], t, 'p'), g: world(ks[0], t, 'g'), f: ks[0].f, roll: ks[0].roll || 0 };
  let i = 0; while (i < ks.length - 2 && ks[i + 1].t <= t) i++;
  const a = ks[i], b = ks[i + 1], h = b.t - a.t, u = Math.min(1, Math.max(0, (t - a.t) / h));
  const P = j => ks[Math.max(0, Math.min(ks.length - 1, j))];
  const tangent = (j, which) => { const k = P(j); if (k.ease || j <= 0 || j >= ks.length - 1) return new THREE.Vector3(); let kp = P(j - 1), kn = P(j + 1);
    if (k.cut) return new THREE.Vector3(); const fk = k.fr || null, sp = (kp.fr || null) === fk, sn = (kn.fr || null) === fk;   // frame switch (e.g. model -> world): one-sided tangents
    if (!sp && !sn) return new THREE.Vector3(); if (!sp) kp = k; if (!sn) kn = k;
    const d = world(kn, t, which).sub(world(kp, t, which)).divideScalar(kn.t - kp.t);
    const vin = kp === k ? Infinity : world(k, t, which).sub(world(kp, t, which)).length() / (k.t - kp.t), vout = kn === k ? Infinity : world(kn, t, which).sub(world(k, t, which)).length() / (kn.t - k.t); const lim = 1.6 * Math.min(vin, vout) + 1e-6; if (isFinite(lim) && d.length() > lim) d.setLength(lim); return d; };
  const herm = which => { const p0 = world(a, t, which), p1 = world(b, t, which), m0 = tangent(i, which).multiplyScalar(h), m1 = tangent(i + 1, which).multiplyScalar(h);
    const u2 = u * u, u3 = u2 * u; return p0.multiplyScalar(2 * u3 - 3 * u2 + 1).add(m0.multiplyScalar(u3 - 2 * u2 + u)).add(p1.multiplyScalar(-2 * u3 + 3 * u2)).add(m1.multiplyScalar(u3 - u2)); };
  const s = u * u * (3 - 2 * u);
  // look-direction safety: if the interpolated target collapses toward the camera, rotate the view (slerp) instead
  const p = herm('p'); let g = herm('g'); const pa = world(a, t, 'p'), pb = world(b, t, 'p'), ga = world(a, t, 'g'), gb = world(b, t, 'g');
  const da = ga.clone().sub(pa), db = gb.clone().sub(pb), dExp = da.length() + (db.length() - da.length()) * s; const dH = g.distanceTo(p);
  if (a.slerp) { const qa = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), da.clone().normalize()), qb = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), db.clone().normalize());   // per-segment: turn the view direction smoothly (near target -> far target)
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(qa.slerp(qb, s)); g = p.clone().add(dir.multiplyScalar(dExp)); }
  else if (dH < 0.6 * dExp) { const qa = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), da.normalize()), qb = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), db.normalize());
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(qa.slerp(qb, s)); const w = Math.min(1, 1 - dH / (0.6 * dExp)) ; const cur = g.clone().sub(p).normalize();
    g = p.clone().add(cur.lerp(dir, w).normalize().multiplyScalar(dExp)); }
  return { p, g, f: a.f + (b.f - a.f) * s, roll: (a.roll || 0) + ((b.roll || 0) - (a.roll || 0)) * s };
}
export function applyCam(camera, t, shake = 0) {
  const c = camAt(t); const drift = new THREE.Vector3(Math.sin(t * 0.9) * 0.012 + Math.sin(t * 2.3) * 0.004, Math.sin(t * 1.3) * 0.01, Math.sin(t * 0.7 + 1) * 0.008);
  const sh = new THREE.Vector3((Math.sin(t * 61) + Math.sin(t * 37)) * shake, (Math.sin(t * 53) + Math.sin(t * 29)) * shake, 0);
  camera.position.copy(c.p).add(drift).add(sh); camera.fov = c.f; camera.up.set(0, 1, 0); camera.lookAt(c.g.clone().add(sh.multiplyScalar(0.5)));
  if (c.roll) camera.rotateZ(c.roll); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); return c;
}
