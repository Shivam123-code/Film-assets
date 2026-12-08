// Timing helpers: word lookup, monotone-cubic keyframe motion, lane x->s mapping, walkers.
import * as THREE from 'three';
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)); export const ramp = (t, a, b) => cl((t - a) / (b - a)); export const sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
export const lerp = (a, b, u) => a + (b - a) * u;
export function words(WORDS) { const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  function findP(ph, from = 0) { const ws = ph.split(' ').map(norm); for (let i = 0; i < WORDS.length; i++) { if (WORDS[i][1] < from) continue; let ok = true; for (let j = 0; j < ws.length; j++) if (norm(WORDS[i + j]?.[0] || '') !== ws[j]) { ok = false; break; } if (ok) return i; } throw new Error('phrase ' + ph); }
  return { T: (ph, from) => WORDS[findP(ph, from)][1], TE: (ph, from) => { const i = findP(ph, from); return WORDS[i + ph.split(' ').length - 1][2]; }, WI: (ph, from) => findP(ph, from) }; }
// monotone cubic (Fritsch-Carlson) through keys [[t, v], ...]; linear extrapolation
export function mono(keys) { const n = keys.length, T = keys.map(k => k[0]), Y = keys.map(k => k[1]); const d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (T[i + 1] - T[i])); m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b; if (h > 9) { const s = 3 / Math.sqrt(h); m[i] = s * a * d[i]; m[i + 1] = s * b * d[i]; } }
  return t => { if (t <= T[0]) return Y[0] + m[0] * (t - T[0]); if (t >= T[n - 1]) return Y[n - 1] + m[n - 1] * (t - T[n - 1]); let i = 0; while (t > T[i + 1]) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * Y[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * Y[i + 1] + (u3 - u2) * h * m[i + 1]; }; }
// lane x -> arc length (straight east-west part only); returns s of the point with that x
export function sOfX(P, x) { const p = P.p; for (let i = 0; i < p.length - 1; i++) { const a = p[i].x, b = p[i + 1].x; if ((a - x) * (b - x) <= 0 && a !== b) return P.s[i] + (P.s[i + 1] - P.s[i]) * (x - a) / (b - a); } return null; }
// walker along polyline [[x,z],...] between t0..t1 (eased), returns {x, z, phase, moving}
export function walker(pts, t0, t1, ease = true) { const L = []; let tot = 0; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); L.push(l); tot += l; }
  return t => { let u = cl((t - t0) / (t1 - t0)); if (ease) u = u < 0.15 ? u * u / 0.3 : u > 0.85 ? 1 - (1 - u) * (1 - u) / 0.3 : (u - 0.075) / 0.85; u = cl(u); let d = u * tot; let i = 0; while (i < L.length - 1 && d > L[i]) { d -= L[i]; i++; } const k = L[i] ? d / L[i] : 0;
    return { x: lerp(pts[i][0], pts[i + 1][0], k), z: lerp(pts[i][1], pts[i + 1][1], k), phase: u * tot / 1.25 * Math.PI * 2, moving: t > t0 && t < t1 }; }; }
