// Routes + a deterministic traffic simulation (precomputed at load, 30 Hz) so every render worker sees identical motion.
// Agents look ahead and yield to anything in their path (cars, bikes, walkers, scripted heroes, Hans). BEFORE: they obey the lights.
import * as THREE from 'three';
import { Path } from '/web/paths.js';
import { LAY } from '/web/town.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const { P, CW, BK } = LAY; export const LN = 1.7, BL = CW + BK / 2;
function curvePath(pts, step = 0.5, y = 0) { const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], y, p[1])), false, 'centripetal', 0.5); const n = Math.ceil(c.getLength() / step); const P2 = new Path(); for (let i = 0; i <= n; i++) P2.add(c.getPointAt(i / n)); return P2.done(); }
// ---- BEFORE (lanes, straight + turns). dir: N=coming from north (southbound, +z) etc.
const FAR = 150;
export function laneRoute(from, to, kind = 'car') { const o = kind === 'bike' ? BL : LN;
  const inPt = { N: [[-o, -FAR], [-o, -16]], S: [[o, FAR], [o, 16]], E: [[FAR, -o], [16, -o]], W: [[-FAR, o], [-16, o]] }[from];
  const outPt = { S: [[-o, 16], [-o, FAR]], N: [[o, -16], [o, -FAR]], W: [[-16, -o], [-FAR, -o]], E: [[16, o], [FAR, o]] }[to];
  const mid = []; const straight = (from === 'N' && to === 'S') || (from === 'S' && to === 'N') || (from === 'E' && to === 'W') || (from === 'W' && to === 'E');
  if (!straight) { const a = inPt[1], b = outPt[0]; const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    // right turns hug the near corner on the road (apex ~3.8 m out), left turns sweep through the middle (apex ~1.4 m); was 0.35 for both -> right turns drove over the corner pavement and its signal pole
    const din = [Math.sign(a[0] - inPt[0][0]), Math.sign(a[1] - inPt[0][1])], dout = [Math.sign(outPt[1][0] - b[0]), Math.sign(outPt[1][1] - b[1])]; const right = din[0] * dout[1] - din[1] * dout[0] > 0;
    const pull = right ? 0.57 : 0.8; mid.push([c[0] * (1 - pull), c[1] * (1 - pull)]); }
  return curvePath([...inPt, ...mid, ...outPt]); }
// ---- AFTER (shared square): everyone circulates around the fountain, keeping it on the left
export const RING = 8.5; const ENTRY = { N: -Math.PI + 0.2, E: Math.PI / 2 + 0.2, S: 0.2, W: -Math.PI / 2 + 0.2 }, EXIT = { S: -0.2, W: -Math.PI / 2 - 0.2, N: Math.PI - 0.2, E: Math.PI / 2 - 0.2 };
export function ringRoute(from, to, kind = 'car', R = RING, FAR = 95) { const o = kind === 'bike' ? BL : LN; const r = kind === 'bike' ? R + 1.8 : R;
  const appr = { N: [[-o, -FAR], [-o, -28], [-o * 1.1, -17]], S: [[o, FAR], [o, 28], [o * 1.1, 17]], E: [[FAR, -o], [28, -o], [17, -o * 1.1]], W: [[-FAR, o], [-28, o], [-17, o * 1.1]] }[from];
  const dep = { S: [[-o * 1.1, 17], [-o, 28], [-o, FAR]], N: [[o * 1.1, -17], [o, -28], [o, -FAR]], W: [[-17, -o * 1.1], [-28, -o], [-FAR, -o]], E: [[17, o * 1.1], [28, o], [FAR, o]] }[to];
  let a0 = ENTRY[from], a1 = EXIT[to]; while (a1 <= a0 + 0.3) a1 += Math.PI * 2; const arc = []; const n = Math.max(3, Math.ceil((a1 - a0) / 0.35)); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; arc.push([r * Math.sin(a), r * Math.cos(a)]); }
  const route = curvePath([...appr, ...arc, ...dep]); const near = (q) => { let bi = 0, bd = 1e9; for (let i = 0; i < route.p.length; i++) { const d = Math.hypot(route.p[i].x - q[0], route.p[i].z - q[1]); if (d < bd) { bd = d; bi = i; } } return route.s[bi]; };
  route.arcS0 = near(arc[0]); route.arcS1 = near(arc[arc.length - 1]); return route; }   // arc range: circulating traffic has priority (no circular deadlock)
export function polyRoute(pts) { return curvePath(pts); }
// ---- signal phases (BEFORE): A = N/S, B = E/W. cycle(t) -> {A: 'r'|'y'|'g', B, ped}
export function signals(t, script) { if (script) { const s = script(t); if (s) return s; } const c = 24, u = ((t % c) + c) % c; const A = u < 9 ? 'g' : u < 11 ? 'y' : 'r'; const B = u >= 12 && u < 21 ? 'g' : u >= 21 && u < 23 ? 'y' : 'r'; return { A, B, ped: u >= 9 && u < 12 ? 'g' : 'r' }; }
const approachOf = (route) => { const p0 = route.p[0]; return Math.abs(p0.x) > Math.abs(p0.z) ? 'B' : 'A'; };
// ---- the simulation
export class Sim { constructor(fps = 30, dur = 300) { this.fps = fps; this.N = Math.ceil(dur * fps) + 2; this.agents = []; this.heroes = []; }
  // agent: {route, t0, v (cruise), kind: car|bike|walk, len, w, mode: 'before'|'after', sig: bool, until}
  add(a) { a.id = this.agents.length; a.s0 = a.s0 ?? 0; a.len = a.len ?? (a.kind === 'bike' ? 1.8 : a.kind === 'walk' ? 0.6 : 4.2); a.w = a.w ?? (a.kind === 'bike' ? 0.7 : a.kind === 'walk' ? 0.6 : 1.9); this.agents.push(a); return a; }
  hero(fn, r = 1.2, o = {}) { this.heroes.push({ fn, r, ...o }); }   // o.vehOnly: walkers ignore it (the camera)   // fn(t) -> {x, z, hx, hz} or null (scripted obstacle everyone yields to)
  run(sigFn) { const dt = 1 / this.fps; const A = this.agents; for (const a of A) { a.S = new Float32Array(this.N).fill(-1); a.Vv = new Float32Array(this.N); a.BL = new Int16Array(this.N).fill(-1); a.s = a.s0; a.v = a.v0 ?? a.v; a.on = false; a.done = false; }
    const pos = (a) => a.route.at(a.s), tan = (a) => a.route.tan(a.s);
    const t0w = performance.now(); for (let f = 0; f < this.N; f++) { const t = f * dt; const act = A.filter(a => !a.done && t >= a.t0 && (a.until == null || t < a.until)); for (const a of act) a.on = true;
      const P0 = act.map(a => { const p = pos(a), d = tan(a); const R = a.route; const st = R.arcS0 == null ? -1 : a.s < R.arcS0 - 0.5 ? 0 : a.s <= R.arcS1 ? 1 : 2; return { x: p.x, z: p.z, dx: d.x, dz: d.z, st }; }); const H = this.heroes.map(h => { const q = h.fn(t); if (q && h.vehOnly) q.vehOnly = true; return q; }).filter(Boolean);
      const sig = sigFn ? sigFn(t) : null;
      for (let i = 0; i < act.length; i++) { const a = act[i], A0 = P0[i]; let vt = a.vmax ?? a.v; const look = Math.max(4, a.v * 1.6 + a.len * 0.5 + 2.2); const fx = A0.x + A0.dx * a.len * 0.35, fz = A0.z + A0.dz * a.len * 0.35;
        const block = (qx, qz, rad, latM) => { const ex = qx - fx, ez = qz - fz; const along = ex * A0.dx + ez * A0.dz; if (along < -0.5 || along > look + rad) return; const lat = Math.abs(ex * A0.dz - ez * A0.dx); if (lat > (latM ?? (a.w * 0.5 + rad + 0.5))) return; const free = Math.max(0, along - rad - 0.9) * 1.1; if (free < vt) { vt = free; why = cur; } };
        let why = -1, cur = -1;
        for (let j = 0; j < act.length; j++) { if (j === i) continue; const b = act[j], B0 = P0[j]; cur = b.id; if (Math.abs(B0.x - A0.x) + Math.abs(B0.z - A0.z) > look + 16) continue; const rad = Math.max(b.w, b.len * 0.55) * 0.5;
          const ex = A0.x - B0.x, ez = A0.z - B0.z; const al = ex * B0.dx + ez * B0.dz; const mutual = al > 0 && al < 8 && Math.abs(ex * B0.dz - ez * B0.dx) < 3; if (mutual && a.id < b.id) continue;
          const dSa = a.route.arcS0 != null ? a.route.arcS0 - a.s : 99; const yieldOnly = (A0.st === 1 && B0.st === 0 && b.kind !== 'walk') || (A0.st === 0 && dSa < 5.2 && B0.st === 1);
          if (a.kind === 'walk' && b.kind === 'walk' && A0.dx * B0.dx + A0.dz * B0.dz < 0.7) continue;
          if (a.kind === 'walk' && b.kind !== 'walk' && b.v < 0.6) continue;   // a vehicle that has stopped for me: walk on (no car-pedestrian standoff)
          const twoRings = A0.st === 1 && B0.st === 1 && (a.kind === 'bike') !== (b.kind === 'bike');   // car ring and bike ring run side by side: they never block each other   // pedestrians only queue behind people going the same way; crossing/opposing ones pass   // committed entrants also only stop for something truly in their lane   // circulating: only an entering vehicle that is already IN my lane stops me
          for (const k of [-0.4, 0, 0.4]) block(B0.x + B0.dx * b.len * k, B0.z + B0.dz * b.len * k, rad, yieldOnly ? a.w * 0.5 + 0.15 : twoRings ? a.w * 0.5 + rad + 0.1 : (b.kind === 'walk' && a.kind !== 'walk') ? a.w * 0.5 + rad + 0.25 : undefined); }
        cur = -2; for (const h of H) { if (h.vehOnly && a.kind === 'walk') continue; if (h.noBike && a.kind === 'bike') continue; block(h.x, h.z, h.r ?? 1.2); }
        // give way at the ring: wait ~2.6 m short of the circulating lane while anything circulating approaches my entry point
        if (A0.st === 0 && a.kind !== 'walk') { const dS = a.route.arcS0 - a.s; if (dS > 5.2 && dS < 12) { const ep = a.route.at(a.route.arcS0); for (let j = 0; j < act.length; j++) { const B0 = P0[j]; if (B0.st !== 1 || act[j].kind !== a.kind || act[j].v < 0.5) continue; const tx = ep.x - B0.x, tz = ep.z - B0.z; if (Math.hypot(tx, tz) < 6.0 && tx * B0.dx + tz * B0.dz > 0.5) { const g = Math.max(0, dS - 5.4) * 0.9; if (g < vt) { vt = g; why = -3; } break; } } } }
        if (sig && a.sig && a.kind !== 'walk') { const ap = approachOf(a.route); const st = sig[ap]; const dl = a.route.stopS != null ? a.route.stopS - a.s : null; if (st !== 'g' && dl != null && dl > -0.5 && dl < 30 && !(st === 'y' && dl < a.v * 0.9)) vt = Math.min(vt, Math.max(0, dl - 0.5) * 0.9); }
        if (a.vfn) vt = Math.min(vt, a.vfn(t)); if (a.vnear) { const d = Math.hypot(A0.x, A0.z); vt = Math.min(vt, d < 28 ? a.vnear : d < 42 ? a.vnear + (a.vmax - a.vnear) * (d - 28) / 14 : a.vmax); }
        const acc = vt > a.v ? Math.min(2.4, (vt - a.v) / dt) : Math.max(-7, (vt - a.v) / dt); a.v = Math.max(0, a.v + acc * dt); a.BL[f] = why; }
      for (const a of act) { a.s += a.v * dt; a.S[f] = a.s; a.Vv[f] = a.v; if (a.s > a.route.len - 2 || (a.until != null && t >= a.until)) { a.done = true; } } }
    this.ms = performance.now() - t0w; console.log('sim', A.length, 'agents', Math.round(this.ms), 'ms'); return this; }
  at(a, t) { const f = Math.max(0, Math.min(this.N - 1, Math.floor(t * this.fps))); const u = t * this.fps - f; const s0 = a.S[f], s1 = a.S[Math.min(this.N - 1, f + 1)]; if (s0 < 0) return null; return s1 < 0 ? s0 : s0 + (s1 - s0) * u; }
}
// stop-line arc position for BEFORE routes (first point where |x| or |z| crosses 14.6 heading inward)
export function withStop(route) { for (let i = 1; i < route.p.length; i++) { const a = route.p[i - 1], b = route.p[i]; const ma = Math.max(Math.abs(a.x), Math.abs(a.z)) , mb = Math.max(Math.abs(b.x), Math.abs(b.z)); if (ma > 14.6 && mb <= 14.6) { route.stopS = route.s[i]; break; } } return route; }
