// ---------- rendering (vanilla three.js port of the R3F <Character>; rebuilt every frame, textures/materials cached) ----------
const unit = new THREE.PlaneGeometry(1, 1);
const blobGeo = new THREE.CircleGeometry(1, 28);
const blobMat = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.26, depthWrite: false });
const mats = new Map();
const TINT = new THREE.Color('#ffffff');
const FAR = 0.74;
const FACE_LIT = 0.2, WHITE = new THREE.Color('#ffffff');
const isFace = (k) => /^(head|eyes|brows|mouth|acc)/.test(k);
const tintOf = (m, k) => { const far = k.endsWith('#far'); if (isFace(k)) m.color.copy(WHITE).lerp(TINT, FACE_LIT).multiplyScalar(far ? 0.93 : 1); else m.color.copy(TINT).multiplyScalar(far ? FAR : 1); };
/** global light tint of all characters (mood: golden day -> blue night) */
export function setCharTint(c) { TINT.copy(c); mats.forEach((m, k) => tintOf(m, k)); }
const BRIM = { fedora: { y: 0.58, R: 1.42 }, boater: { y: 0.58, R: 1.34 }, cap: { y: 0.36, R: 1.28 }, cloche: { y: 0.32, R: 1.15 } };
function faceDims(p) {
  const m = /^(head|hat):([a-z0-9]+):(front|side|back)(\|inkM)?$/.exec(p.key); if (!m) return null;
  const who = m[2], L = LOOKS[who], k = L.headK ?? 1, S = SHAPES[who];
  const brim = m[1] === 'head' && L.hat && m[3] !== 'back' ? BRIM[L.hat] : undefined;
  return { w: p.w, h: p.h, ax: p.ax, ay: p.ay, rx: SK.RX * k * S.w, ry: SK.RY * k * S.h, kind: m[1], brim };
}
function mat(p, far = false) {
  const k = p.key + (far ? '#far' : ''); let m = mats.get(k);
  if (!m) {
    const fd = faceDims(p);
    m = fd ? faceMaterial(p.tex, fd, !isFace(k))
      : new THREE.MeshBasicMaterial({ map: p.tex, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: !isFace(k) });
    tintOf(m, k); mats.set(k, m);
  }
  return m;
}
const CAST = { on: true };
function Part(parent, p, o = {}) {
  const { x = 0, y = 0, z = 0, sx = 1, sy = 1, far = false } = o;
  const m = new THREE.Mesh(unit, mat(p, far));
  m.position.set((p.w / 2 - p.ax) * sx + x, (p.ay - p.h / 2) * sy + y, z); m.scale.set(p.w * sx, p.h * sy, 1);
  m.castShadow = CAST.on; m.userData.rcPart = true; parent.add(m); return m;
}
function IF(parent, t, o = {}) { const { sy = 1, far = false, z = 0 } = o; Part(parent, t.ink, { sy, far, z }); Part(parent, t.fill, { sy, far, z: z + 0.0015 }); }
const G = (parent, pos, rotZ = 0) => { const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); g.rotation.z = rotZ; parent.add(g); return g; };
const ZT = {
  front: { lL: 0, lR: 0.0004, body: 0.012, aL: 0.02, aR: 0.026, head: 0.036 },
  side: { lL: -0.009, lR: 0.004, body: 0.012, aL: -0.004, aR: 0.026, head: 0.036 },
  back: { lL: 0, lR: 0.0004, body: 0.012, aL: 0.003, aR: 0.006, head: 0.036 },
};
/** extra props held in the right hand (desert film): a function (handGroup, pose, dir) => void, keyed by name */
export const HELD = {};
/** Build one character for frame f, as seen from camera position cam (THREE.Vector3). vel: world velocity per frame (or null). */
export function buildCharacter(c, f, cam, vel = null) {
  const L = LOOKS[c.who], S = L.scale ?? 1, hk = L.headK ?? 1, big = !!L.bigArms;
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]);
  let view = c.view && c.view !== 'auto' ? c.view : 'front', dir = c.dir ?? 1;
  const sp = vel ? Math.hypot(vel.x, vel.z) : 0;
  if (vel && sp > 0.0015) {
    const bw = c.act === 'backwalk' ? -1 : 1;
    const vx = bw * (vel.x * Math.cos(yaw) - vel.z * Math.sin(yaw)) / sp, vz = bw * (vel.x * Math.sin(yaw) + vel.z * Math.cos(yaw)) / sp;
    if (!c.view || c.view === 'auto') view = Math.abs(vx) > 0.6 ? 'side' : vz >= 0 ? 'front' : 'back';
    if (c.dir === undefined) dir = vx >= 0 ? 1 : -1;
  }
  if (view !== 'side' && c.dir === undefined) dir = 1;
  const p = computePose(c, f, view, dir, cam);
  const side = view === 'side', back = view === 'back', sg = side ? 1 : -1, Z0 = ZT[view];
  const Z = c.act === 'backwalk' && !back ? { ...Z0, aL: Z0.body - 0.006, aR: Z0.body - 0.004 } : Z0;
  setInkFlip(dir);
  const thigh = limbTex('leg', SK.T), shin = limbTex('shin', SK.S), foot = footTex(side ? 'side' : 'front', L.shoe ?? '#2a1d1a', L.outfit === 'dress');
  const ua = limbTex(big ? 'bigU' : 'arm', SK.UA, FACE), fa = limbTex(big ? 'bigF' : 'fore', SK.FA, FACE);
  const ex = { e: EXPR[p.exE ?? p.expr].e, b: EXPR[p.exB ?? p.expr].b, m: EXPR[p.exM ?? p.expr].m }, eyeK = p.blink && ex.e !== 'closed' && ex.e !== 'happy' ? (ex.e === 'wink' ? 'wink' : 'blink') : ex.e;
  const drop = (l) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y;
  const torsoRot = -p.lean + p.tilt;
  const root = new THREE.Group(); root.position.set(c.p[0], c.p[1], c.p[2]); root.rotation.y = yaw; root.userData.rcRoot = true;
  if (c.blob !== false) { const b = new THREE.Mesh(blobGeo, blobMat); b.rotation.x = -Math.PI / 2; b.position.set(0, 0.006, 0); b.scale.set(0.27 * S, 0.15 * S, 1); root.add(b); }
  const sc = new THREE.Group(); sc.scale.set(dir * S / Math.sqrt(p.sq), S * p.sq, S); root.add(sc);
  const hips = G(sc, [0, hipY, 0]);
  const leg = (l, s, x, z, far) => {
    const g0 = G(hips, [x, 0, z], s * l[0]); IF(g0, thigh, { sy: 1 - l[3], far });
    const g1 = G(g0, [0, -SK.T * (1 - l[3]), 0], s * l[1]); IF(g1, shin, { far });
    const g2 = G(g1, [0, -SK.S, 0], -s * (l[0] + l[1]) + s * l[2]); IF(g2, foot, { far, z: 0.0002 });
  };
  leg(p.lL, sg, side ? -0.012 : -SK.HX, Z.lL, side);
  leg(p.lR, 1, side ? 0.012 : SK.HX, Z.lR, false);
  const torso = G(hips, [p.x, 0, 0], torsoRot);
  Part(torso, bodyTex(c.who, view), { z: Z.body, sy: p.tsy });
  const arm = (a, s, x, z, far, st, hand, basket, held) => {
    const ht = handTex(hand, big, FACE), comp = -(torsoRot + s * (a[0] + a[1] + a[2]));
    const g0 = G(torso, [x, SK.SY * p.tsy + p.sh, z], s * a[0]); IF(g0, ua, { sy: st, far });
    const g1 = G(g0, [0, -SK.UA * st, 0], s * a[1]); IF(g1, fa, { sy: st, far });
    const g2 = G(g1, [0, -SK.FA * st, 0], s * a[2]); IF(g2, ht, { far, z: 0.0004 });
    if (basket) { const gb = G(g2, [0, 0, 0], comp + p.swing); Part(gb, basketTex(), { z: -0.0012, far }); }
    if (held && HELD[held]) { const gh = G(g2, [0, -0.035, 0], comp); gh.scale.x = dir; HELD[held](gh, p, dir, c, f); }
  };
  const shx = side ? [-0.025, 0.02] : [-SK.SX, SK.SX];
  arm(p.aL, sg, shx[0], Z.aL, side, p.stL, p.hL, false, c.heldL);
  arm(p.aR, 1, shx[1], Z.aR, false, p.stR, p.hR, !!c.basket, c.held);
  const turn = side ? 1.15 : p.turn, rx = SK.RX * hk, ry = SK.RY * hk;
  const neck = G(torso, [0, SK.NECK * p.tsy + p.sh * 0.6 + p.hy, Z.head], p.hd);
  const head = G(neck, [0, SK.HC * hk, 0]);
  Part(head, headTex(c.who, view));
  if (!back) {
    const fg = G(head, [(side ? 0.12 : 0.16) * turn * hk, p.lookY * hk, 0.002]); fg.scale.set(hk * (1 - 0.22 * Math.min(1, Math.abs(turn))), hk, 1);
    Part(fg, eyesTex(eyeK, p.look * 2.2), { x: p.look * 0.024, y: -0.004, z: 0.001 });
    Part(fg, browsTex(ex.b), { x: p.look * 0.014, y: 0.066 + p.brow, z: 0.0015 });
    Part(fg, mouthTex(ex.m, p.vis), { x: p.look * 0.016 + (side ? 0.012 : 0), y: -0.112, z: 0.001 });
    Part(fg, accTex(c.who), { z: 0.002 });
  }
  const hat = hatTex(c.who, view);
  if (hat) Part(head, hat, { y: p.hat, x: side ? 0.01 : 0, z: 0.006 });
  const drip = (f * 0.004) % 0.09;
  if (p.sweat > 0.5 && !back) Part(head, sweatTex(), { x: rx * 0.92, y: ry * 0.45 - drip, z: 0.008 });
  setInkFlip(1);
  root.userData.view = view; root.userData.dir = dir; root.userData.pose = p;
  return root;
}
export { SK, LOOKS, SHAPES, EXPR };
