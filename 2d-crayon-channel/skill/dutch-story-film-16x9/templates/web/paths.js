// Track paths: dense polylines with arc-length lookup. Built from lines, arcs and helices.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export class Path {
  constructor() { this.p = []; }
  add(pt) { const l = this.p[this.p.length - 1]; if (!l || l.distanceTo(pt) > 0.05) this.p.push(pt.clone()); return this; }
  line(a, b, step = 0.5) { const n = Math.max(1, Math.ceil(a.distanceTo(b) / step)); for (let i = 0; i <= n; i++) this.add(a.clone().lerp(b, i / n)); return this; }
  // arc in XZ around center c from angle a0 to a1 (angle measured: point = c + r*(sin a, ·, cos a)), y linear y0..y1
  arc(c, r, a0, a1, y0, y1, step = 0.5) { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / step)); for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u; this.add(V(c.x + r * Math.sin(a), y0 + (y1 - y0) * u, c.z + r * Math.cos(a))); } return this; }
  done() { this.s = [0]; for (let i = 1; i < this.p.length; i++) this.s.push(this.s[i - 1] + this.p[i].distanceTo(this.p[i - 1])); this.len = this.s[this.s.length - 1]; return this; }
  idx(s) { s = Math.min(this.len, Math.max(0, s)); let lo = 0, hi = this.s.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (this.s[m] <= s) lo = m; else hi = m; } return [lo, (s - this.s[lo]) / Math.max(1e-6, this.s[hi] - this.s[lo])]; }
  at(s) { // extrapolates linearly beyond ends
    if (s < 0) { const t = this.tan(0); return this.p[0].clone().addScaledVector(t, s); }
    if (s > this.len) { const t = this.tan(this.len); return this.p[this.p.length - 1].clone().addScaledVector(t, s - this.len); }
    const [i, u] = this.idx(s); return this.p[i].clone().lerp(this.p[Math.min(i + 1, this.p.length - 1)], u); }
  tan(s) { const a = this.atc(s - 0.6), b = this.atc(s + 0.6); return b.sub(a).normalize(); }
  atc(s) { s = Math.min(this.len, Math.max(0, s)); const [i, u] = this.idx(s); return this.p[i].clone().lerp(this.p[Math.min(i + 1, this.p.length - 1)], u); }
  nearest(pt) { let best = 1e9, bs = 0; for (let i = 0; i < this.p.length; i += 2) { const d = (this.p[i].x - pt.x) ** 2 + (this.p[i].z - pt.z) ** 2; if (d < best) { best = d; bs = this.s[i]; } } return bs; }
  // frame matrix for a vehicle whose front axle is at s and rear at s - wb: local x forward, y up, z right
  frame(s, wb = 6) { const f = this.at(s), r = this.at(s - wb); const fwd = f.clone().sub(r).normalize(); const mid = f.clone().add(r).multiplyScalar(0.5);
    const right = new THREE.Vector3().crossVectors(fwd, V(0, 1, 0)).normalize(); const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    const m = new THREE.Matrix4().makeBasis(fwd, up, right); m.setPosition(mid); return m; }
}
