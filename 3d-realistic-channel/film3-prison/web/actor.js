// Acting rig for realistic MakeHuman characters.
// Body-space convention (rest = identity for every bone): +x = character's LEFT, +y up, +z forward (face direction).
import * as THREE from 'three';
import { loadMH, MHBody, tex } from '/web/mhchar.js';

const D = Math.PI / 180;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _e = new THREE.Euler();
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const qAxis = (ax, ang) => new THREE.Quaternion().setFromAxisAngle(ax, ang);
const qEuler = (x, y, z, o = 'YXZ') => new THREE.Quaternion().setFromEuler(_e.set(x, y, z, o));
function basis(a, b) { const c = new THREE.Vector3().crossVectors(a, b); return new THREE.Matrix4().makeBasis(a, b, c); }

// ------------------------------------------------------------------------------------------- expressions (ARKit)
// shorthand keys without Left/Right apply to both sides
const SYM = ['browDown', 'browOuterUp', 'eyeBlink', 'eyeSquint', 'eyeWide', 'cheekSquint', 'mouthSmile', 'mouthFrown', 'mouthPress', 'mouthStretch', 'mouthUpperUp', 'mouthLowerDown', 'mouthDimple', 'noseSneer'];
export const EXPR = {
  neutral: {}, rest: { eyeBlink: 0.06 },
  happy: { mouthSmile: 0.65, cheekSquint: 0.45, eyeSquint: 0.25, browInnerUp: 0.08 },
  polite: { mouthSmile: 0.38, cheekSquint: 0.22, eyeSquint: 0.12, browInnerUp: 0.18 },
  joy: { mouthSmile: 1, cheekSquint: 0.8, eyeSquint: 0.5, jawOpen: 0.28, mouthUpperUp: 0.35, mouthLowerDown: 0.35, browInnerUp: 0.2, browOuterUp: 0.25 },
  laugh: { mouthSmile: 1, cheekSquint: 1, eyeSquint: 0.8, jawOpen: 0.42, mouthUpperUp: 0.45, mouthLowerDown: 0.5, eyeBlink: 0.35, browInnerUp: 0.4 },
  smug: { mouthSmileLeft: 0.75, mouthSmileRight: 0.18, mouthDimpleLeft: 0.4, eyeBlink: 0.22, browOuterUpLeft: 0.35, mouthPress: 0.25, cheekSquintLeft: 0.3 },
  sly: { mouthSmileLeft: 0.6, mouthSmileRight: 0.15, eyeSquint: 0.45, browDown: 0.25, eyeBlink: 0.15 },
  serene: { eyeBlink: 0.92, mouthSmile: 0.38, cheekSquint: 0.22 },
  content: { mouthSmile: 0.5, cheekSquint: 0.35, eyeSquint: 0.3, eyeBlink: 0.12 },
  hum: { mouthSmile: 0.32, mouthPucker: 0.3, mouthClose: 0.15, eyeBlink: 0.3, cheekSquint: 0.22, browInnerUp: 0.2 },
  sad: { browInnerUp: 0.95, mouthFrown: 0.75, eyeBlink: 0.22, mouthPress: 0.2, mouthShrugLower: 0.35, eyeSquint: 0.1 },
  crying: { browInnerUp: 1, browDown: 0.25, mouthFrown: 1, eyeSquint: 0.65, eyeBlink: 0.4, jawOpen: 0.22, mouthStretch: 0.55, mouthLowerDown: 0.35, cheekSquint: 0.45, mouthShrugUpper: 0.35 },
  angry: { browDown: 1, eyeSquint: 0.45, mouthPress: 0.6, mouthFrown: 0.4, noseSneer: 0.45, jawForward: 0.2 },
  furious: { browDown: 1, eyeWide: 0.45, jawOpen: 0.32, mouthUpperUp: 0.7, mouthLowerDown: 0.6, noseSneer: 0.85, mouthStretch: 0.4 },
  shout: { browDown: 0.7, eyeWide: 0.3, jawOpen: 0.5, mouthStretch: 0.35, mouthUpperUp: 0.3, noseSneer: 0.3 },
  surprised: { browInnerUp: 0.9, browOuterUp: 0.9, eyeWide: 0.85, jawOpen: 0.3, mouthFunnel: 0.25 },
  shocked: { browInnerUp: 1, browOuterUp: 1, eyeWide: 1, jawOpen: 0.55, mouthStretch: 0.2 },
  scared: { browInnerUp: 1, browOuterUp: 0.45, eyeWide: 1, jawOpen: 0.22, mouthStretch: 0.85, mouthLowerDown: 0.3 },
  worried: { browInnerUp: 0.85, browDown: 0.12, mouthFrown: 0.3, mouthPress: 0.35, mouthStretch: 0.2 },
  confused: { browInnerUp: 0.5, browDownRight: 0.55, mouthLeft: 0.3, mouthPress: 0.25, eyeSquintRight: 0.3 },
  bored: { eyeBlink: 0.48, mouthPress: 0.18, mouthFrown: 0.18, mouthRight: 0.15 },
  sleep: { eyeBlink: 1, jawOpen: 0.05 }, snore: { eyeBlink: 1, jawOpen: 0.22, mouthFunnel: 0.15 },
  determined: { browDown: 0.55, mouthPress: 0.5, eyeSquint: 0.28, mouthSmile: 0.06 },
  stern: { browDown: 0.7, mouthPress: 0.5, eyeSquint: 0.2, mouthFrown: 0.25 },
  proud: { mouthSmile: 0.55, cheekSquint: 0.32, eyeBlink: 0.15, browOuterUp: 0.12 },
  amused: { mouthSmile: 0.62, cheekSquint: 0.45, eyeSquint: 0.35, browOuterUp: 0.2, mouthSmileLeft: 0.12 },
  deadpan: { eyeBlink: 0.42, mouthPress: 0.15, browOuterUp: 0.08 },
  listen: { browInnerUp: 0.25 },
  sweaty: { browInnerUp: 0.85, eyeWide: 0.4, mouthStretch: 0.5, mouthFrown: 0.25 },
  wince: { browDown: 0.7, eyeSquint: 0.85, eyeBlink: 0.5, mouthStretch: 0.6, mouthUpperUp: 0.45, noseSneer: 0.55 },
  pleading: { browInnerUp: 1, eyeWide: 0.25, mouthFrown: 0.35, mouthStretch: 0.25 },
  grin: { mouthSmile: 1, cheekSquint: 0.7, eyeSquint: 0.4, mouthUpperUp: 0.5, mouthLowerDown: 0.45, jawOpen: 0.08 },
};
function expandFace(e) { const o = {}; for (const [k, v] of Object.entries(e || {})) { if (SYM.includes(k)) { o[k + 'Left'] = (o[k + 'Left'] || 0) + v; o[k + 'Right'] = (o[k + 'Right'] || 0) + v; } else o[k] = (o[k] || 0) + v; } return o; }
const VIS = { A: { viseme_aa: 1 }, E: { viseme_E: 1 }, O: { viseme_O: 1 }, U: { viseme_U: 1 }, M: { viseme_PP: 1 }, F: { viseme_FF: 1 }, C: { viseme_DD: 0.6, viseme_SS: 0.4 }, L: { viseme_nn: 1 }, R: { viseme_RR: 1 } };

// ------------------------------------------------------------------------------------------- hands
// curls (deg) [mcp, pip, dip] for index, middle, ring, pinky; thumb [cmc, mcp, ip]
export const HANDS = {
  relax: { f: [[12, 16, 10], [15, 20, 12], [18, 24, 14], [22, 28, 16]], t: [8, 10, 10] },
  fist: { f: [[78, 98, 62], [82, 98, 62], [85, 98, 62], [88, 98, 62]], t: [30, 40, 45] },
  grip: { f: [[52, 72, 48], [56, 74, 50], [60, 76, 52], [64, 78, 54]], t: [26, 26, 22] },
  open: { f: [[2, 3, 2], [2, 3, 2], [3, 3, 2], [4, 4, 3]], t: [0, 0, 0] },
  flat: { f: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], t: [-5, 0, 0] },
  point: { f: [[4, 5, 3], [80, 98, 62], [84, 98, 62], [88, 98, 62]], t: [28, 32, 38] },
  cup: { f: [[24, 30, 16], [26, 32, 18], [28, 34, 18], [30, 36, 20]], t: [14, 14, 10] },
  shake: { f: [[32, 30, 15], [38, 34, 18], [44, 38, 20], [50, 42, 24]], t: [12, 10, 6] },
};
const HKEYS = Object.keys(HANDS);

// ------------------------------------------------------------------------------------------- poses
// Arm targets: wrist position relative to the shoulder joint, in arm lengths, character frame,
// x = OUTWARD (mirrored automatically for the right arm). p = elbow pole (outward-x convention).
// w = wrist [flex(+ toward palm), deviation, twist(+ = palm turns up/supinate)], tw = forearm twist (deg)
const PDEF = {
  L: [-0.02, -0.95, 0.07], R: [-0.02, -0.95, 0.07], pL: [0.12, 0, -1], pR: [0.12, 0, -1], hL: 'relax', hR: 'relax',
  wL: [6, 0, 0], wR: [6, 0, 0], twL: 0, twR: 0, spine: [0, 0, 0], head: [0, 0, 0], hinge: 0, sit: 0, kneel: 0, crawl: 0, shrug: 0, lean: [0, 0],
  legL: [0, 0, 0, 0], legR: [0, 0, 0, 0], stance: 1, seatH: 0.46,
};
export const POSES = {
  idle: {},
  attention: { L: [0.02, -0.97, 0.02], R: [0.02, -0.97, 0.02], hL: 'flat', hR: 'flat', stance: 0 },
  behind: { L: [-0.25, -0.72, -0.34], R: [-0.25, -0.72, -0.34], pL: [1, -0.2, -0.3], pR: [1, -0.2, -0.3], hL: 'relax', hR: 'cup', wL: [20, 0, 0], wR: [20, 0, 0], twL: -40, twR: -40, spine: [-3, 0, 0], head: [-4, 0, 0] },
  folded: { L: [-0.46, -0.34, 0.42], R: [-0.42, -0.4, 0.4], pL: [0.6, -1, 0], pR: [0.6, -1, 0], hL: 'relax', hR: 'relax', twL: 20, twR: 20 },
  plead: { L: [-0.16, -0.36, 0.62], R: [-0.16, -0.36, 0.62], pL: [0.8, -1, -0.2], pR: [0.8, -1, -0.2], hL: 'cup', hR: 'cup', wL: [-38, 0, 0], wR: [-38, 0, 0], twL: 55, twR: 55, spine: [8, 0, 0], head: [-6, 0, 4] },
  bow: { hinge: 32, spine: [12, 0, 0], head: [10, 0, 0], L: [0.02, -0.95, 0.1], R: [0.02, -0.95, 0.1], hL: 'flat', hR: 'flat' },
  gavelUp: { R: [0.05, 0.12, 0.42], pR: [1, 0.2, -0.6], hR: 'grip', wR: [-30, 0, 0], twR: 50, L: [-0.15, -0.62, 0.55], hL: 'flat', wL: [-20, 0, 0], spine: [4, -6, 0] },
  gavelDn: { R: [-0.05, -0.55, 0.62], pR: [1, 0, -0.6], hR: 'grip', wR: [25, 0, 0], twR: 50, L: [-0.15, -0.62, 0.55], hL: 'flat', wL: [-20, 0, 0], spine: [10, -6, 0] },
  shrug: { L: [0.42, -0.58, 0.42], R: [0.42, -0.58, 0.42], pL: [0.6, -1, -0.2], pR: [0.6, -1, -0.2], hL: 'open', hR: 'open', twL: 75, twR: 75, wL: [-15, 0, 0], wR: [-15, 0, 0], shrug: 1, head: [0, 0, 9] },
  laughHold: { L: [-0.26, -0.56, 0.4], R: [-0.26, -0.56, 0.4], pL: [1, -0.5, -0.4], pR: [1, -0.5, -0.4], hL: 'flat', hR: 'flat', wL: [-10, 0, 0], wR: [-10, 0, 0], spine: [16, 0, 0], head: [-14, 0, 0] },
  laughBack: { L: [-0.24, -0.56, 0.38], R: [-0.24, -0.56, 0.38], pL: [1, -0.5, -0.4], pR: [1, -0.5, -0.4], hL: 'flat', hR: 'flat', spine: [-8, 0, 0], head: [-22, 0, 0] },
  wipeEye: { R: [-0.26, 0.1, 0.4], pR: [0.7, -1, 0.1], hR: 'relax', wR: [-45, 0, 0], twR: 15, L: [0.05, -0.92, 0.12], head: [8, 8, 0] },
  type: { L: [-0.12, -0.55, 0.66], R: [-0.12, -0.55, 0.66], pL: [1, -0.3, -0.5], pR: [1, -0.3, -0.5], hL: 'cup', hR: 'cup', wL: [-15, 0, 0], wR: [-15, 0, 0], twL: -10, twR: -10, head: [14, 0, 0] },
  handsUp: { L: [0.38, 0.62, 0.12], R: [0.38, 0.62, 0.12], pL: [1, -0.5, -0.3], pR: [1, -0.5, -0.3], hL: 'open', hR: 'open', twL: 60, twR: 60 },
  point: { R: [0.12, 0.06, 0.95], pR: [1, -0.4, -0.4], hR: 'point', twR: 10, spine: [0, -6, 0] },
  wave: { R: [0.42, 0.42, 0.22], pR: [1, -0.6, -0.4], hR: 'open', twR: 70, wR: [-10, 0, 0], head: [0, 0, 6] },
  mop: { L: [-0.32, -0.36, 0.55], R: [-0.1, -0.72, 0.46], pL: [1, -0.4, -0.5], pR: [1, -0.4, -0.5], hL: 'grip', hR: 'grip', twL: 20, twR: -20, spine: [14, 0, 0], head: [12, 0, 0] },
  holdMop: { R: [0.12, -0.55, 0.22], pR: [1, -0.4, -0.6], hR: 'grip', twR: 40, wR: [0, 0, 0] },
  flashlight: { R: [0.04, -0.22, 0.78], pR: [1, -0.6, -0.4], hR: 'grip', twR: 45, wR: [-10, 0, 0], spine: [6, 0, 0] },
  cuffed: { L: [-0.34, -0.86, 0.38], R: [-0.34, -0.86, 0.38], pL: [1, -0.3, -0.4], pR: [1, -0.3, -0.4], hL: 'relax', hR: 'relax', twL: 30, twR: 30, head: [10, 0, 0], spine: [6, 0, 0] },
  cryFace: { L: [-0.36, 0.3, 0.44], R: [-0.36, 0.3, 0.44], pL: [0.6, -1, 0.1], pR: [0.6, -1, 0.1], hL: 'flat', hR: 'flat', wL: [-28, 0, 0], wR: [-28, 0, 0], twL: 25, twR: 25, spine: [14, 0, 0], head: [16, 0, 0] },
  shake: { R: [-0.08, -0.45, 0.78], pR: [1, -0.5, -0.5], hR: 'shake', twR: 50, wR: [0, 0, 0] },
  bag: { L: [0.06, -0.9, 0.12], hL: 'grip', twL: 40 },
  coffee: { R: [-0.22, -0.46, 0.56], pR: [1, -0.6, -0.3], hR: 'grip', twR: 55 },
  fix: { L: [-0.1, -0.3, 0.78], R: [-0.12, -0.28, 0.78], pL: [1, -0.5, -0.3], pR: [1, -0.5, -0.3], hL: 'cup', hR: 'point', wL: [-10, 0, 0], wR: [-10, 0, 0], spine: [12, 0, 0], head: [14, 0, 0] },
  newspaper: { L: [-0.02, -0.28, 0.66], R: [-0.02, -0.28, 0.66], pL: [1, -0.6, -0.3], pR: [1, -0.6, -0.3], hL: 'grip', hR: 'grip', twL: 70, twR: 70, head: [14, 0, 0] },
  salute: { R: [-0.2, 0.55, 0.32], pR: [1, 0, -0.1], hR: 'flat', wR: [-10, 0, 0], twR: -20 },
  sit: { sit: 1, L: [-0.12, -0.78, 0.48], R: [-0.12, -0.78, 0.48], hL: 'relax', hR: 'relax', twL: 10, twR: 10 },
  sitDesk: { sit: 1, L: [-0.15, -0.55, 0.62], R: [-0.15, -0.55, 0.62], hL: 'relax', hR: 'relax', wL: [-10, 0, 0], wR: [-10, 0, 0], twL: -5, twR: -5, spine: [6, 0, 0] },
  sitCuffed: { sit: 1, L: [-0.33, -0.74, 0.5], R: [-0.33, -0.74, 0.5], hL: 'relax', hR: 'relax', twL: 30, twR: 30, spine: [14, 0, 0], head: [18, 0, 0] },
  lie: { L: [-0.42, -0.4, 0.42], R: [-0.4, -0.44, 0.42], pL: [0.8, -1, 0], pR: [0.8, -1, 0], hL: 'relax', hR: 'relax', twL: 20, twR: 20, stance: 0 },
  kneelDig: { kneel: 1, hinge: 22, spine: [22, 0, 0], L: [-0.12, -0.95, 0.62], R: [-0.04, -0.85, 0.7], hL: 'flat', hR: 'grip', wR: [20, 0, 0], twR: 30, head: [18, 0, 0] },
  crawl: { crawl: 1, L: [0.02, -0.98, 0.18], R: [0.02, -0.98, 0.18], pL: [0.6, 0, -1], pR: [0.6, 0, -1], hL: 'flat', hR: 'flat', wL: [-70, 0, 0], wR: [-70, 0, 0], head: [-35, 0, 0] },
  carry: { L: [-0.3, -0.66, 0.44], R: [-0.3, -0.66, 0.44], pL: [1, -0.6, -0.3], pR: [1, -0.6, -0.3], hL: 'cup', hR: 'cup', twL: 60, twR: 60, spine: [-4, 0, 0] },
  hammer: { R: [0.12, 0.22, 0.42], pR: [1, 0, -0.6], hR: 'grip', twR: 50, wR: [-35, 0, 0], L: [-0.05, -0.3, 0.75], hL: 'flat', spine: [8, -10, 0] },
  hammerDn: { R: [0.0, -0.4, 0.72], pR: [1, 0, -0.6], hR: 'grip', twR: 50, wR: [25, 0, 0], L: [-0.05, -0.3, 0.75], hL: 'flat', spine: [16, -10, 0] },
  angryPoint: { R: [0.1, 0.08, 0.94], pR: [1, -0.4, -0.4], hR: 'point', twR: 10, L: [0.3, -0.58, -0.04], pL: [1, 0, 0.2], hL: 'fist', twL: -30, spine: [6, -8, 0], head: [6, 0, 0] },
  handsHips: { L: [0.3, -0.58, -0.04], R: [0.3, -0.58, -0.04], pL: [1, 0, 0.2], pR: [1, 0, 0.2], hL: 'fist', hR: 'fist', twL: -30, twR: -30 },
  tapWall: { R: [0.06, -0.08, 0.88], pR: [1, -0.5, -0.4], hR: 'fist', twR: 30, head: [4, 0, 6] },
  steer: { L: [-0.2, -0.48, 0.64], R: [-0.2, -0.48, 0.64], pL: [1, -0.6, -0.3], pR: [1, -0.6, -0.3], hL: 'grip', hR: 'grip', twL: 40, twR: 40, sit: 1 },
  window: { L: [-0.1, -0.05, 0.72], R: [-0.1, -0.05, 0.72], pL: [1, -0.8, -0.2], pR: [1, -0.8, -0.2], hL: 'grip', hR: 'grip', twL: 20, twR: 20 },
  makeBed: { hinge: 38, spine: [18, 0, 0], L: [-0.02, -0.95, 0.42], R: [-0.02, -0.95, 0.42], hL: 'flat', hR: 'flat', wL: [-20, 0, 0], wR: [-20, 0, 0], head: [10, 0, 0] },
  punch: { R: [0.0, -0.05, 0.98], pR: [1, -0.5, -0.3], hR: 'fist', L: [-0.2, -0.45, 0.5], hL: 'fist', spine: [6, 12, 0] },
  greet: { R: [0.3, 0.05, 0.55], pR: [1, -0.6, -0.4], hR: 'open', twR: 60, head: [-4, 0, 5] },
  thumbsUp: { R: [-0.05, -0.38, 0.72], pR: [1, -0.6, -0.4], hR: 'fist', twR: 80 },
  pockets: { L: [0.14, -0.78, 0.02], R: [0.14, -0.78, 0.02], pL: [1, 0, -0.5], pR: [1, 0, -0.5], hL: 'cup', hR: 'cup', twL: -20, twR: -20 },
  listenChin: { R: [-0.28, 0.1, 0.38], pR: [0.6, -1, 0], hR: 'relax', wR: [-30, 0, 0], L: [-0.3, -0.48, 0.42], pL: [0.6, -1, 0], hL: 'relax', twL: 20, head: [4, 0, -6] },
};
for (const k in POSES) POSES[k] = { ...PDEF, ...POSES[k] };
const NUMK = ['L', 'R', 'pL', 'pR', 'wL', 'wR', 'twL', 'twR', 'spine', 'head', 'hinge', 'sit', 'kneel', 'crawl', 'shrug', 'lean', 'legL', 'legR', 'stance', 'seatH'];
function poseState(p) { const o = {}; for (const k of NUMK) o[k] = Array.isArray(p[k]) ? p[k].slice() : p[k]; o.hL = handVec(p.hL); o.hR = handVec(p.hR); return o; }
function handVec(name) { const h = HANDS[name] || HANDS.relax; return h.f.flat().concat(h.t); }
function mixState(a, b, w) {
  const o = {};
  for (const k in a) { const x = a[k], y = b[k]; o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], w)) : lerp(x, y, w); }
  return o;
}

// ------------------------------------------------------------------------------------------- the actor
export class Actor {
  constructor(data, look = {}, seed = 1) {
    this.body = new MHBody(data, look);
    this.root = new THREE.Group(); this.root.add(this.body.root);
    this.look = look; this.seed = seed; this.rand = mulberry(seed * 7919 + 13);
    this.keys = [{ t: -1e9, pose: 'idle', face: 'rest', dur: 0.001, fdur: 0.001 }];
    this.lipT = null; this.held = []; this.two = [];
    const B = this.body.b; this.B = B;
    const H = (n) => B[n].userData.head.clone(), T = (n) => B[n].userData.tail.clone();
    this.rest = {};
    for (const s of ['L', 'R']) {
      const sx = s === 'L' ? 1 : -1;
      const S0 = H('upperarm01.' + s), E0 = H('lowerarm01.' + s), W0 = H('wrist.' + s);
      const a = S0.distanceTo(E0), b = E0.distanceTo(W0);
      const u0 = E0.clone().sub(S0).normalize(), f0 = W0.clone().sub(E0).normalize();
      const h0 = new THREE.Vector3().crossVectors(u0, V(0, 0, 1)).normalize();
      const h0f = h0.clone().sub(f0.clone().multiplyScalar(f0.dot(h0))).normalize();
      const idx = H('finger2-1.' + s), mid = H('finger3-1.' + s), pinky = H('finger5-1.' + s);
      const hand = mid.clone().sub(W0).normalize();
      const width = idx.clone().sub(pinky).normalize();
      const palmN = new THREE.Vector3().crossVectors(hand, width).multiplyScalar(sx).normalize();
      const fingers = [2, 3, 4, 5].map(fi => [1, 2, 3].map(j => { const n = `finger${fi}-${j}.${s}`; const d = T(n).sub(H(n)).normalize(); return { bone: B[n], ax: new THREE.Vector3().crossVectors(d, palmN).normalize() }; }));
      const thumb = [1, 2, 3].map(j => { const n = `finger1-${j}.${s}`; const d = T(n).sub(H(n)).normalize(); const across = width.clone().multiplyScalar(-1); const tgt = palmN.clone().multiplyScalar(0.55).add(across.multiplyScalar(0.85)).normalize(); return { bone: B[n], ax: new THREE.Vector3().crossVectors(d, tgt).normalize() }; });
      const grip = W0.clone().lerp(mid, 0.62).add(palmN.clone().multiplyScalar(0.028));
      const wFlex = new THREE.Vector3().crossVectors(hand, palmN).normalize();
      this.rest[s] = { sx, S0, E0, W0, a, b, len: a + b, u0, f0, h0, h0f, M0u: basis(u0, h0), M0f: basis(f0, h0f), palmN, hand, width, fingers, thumb, grip, wFlex };
    }
    const legL = H('upperleg01.L'), knL = H('lowerleg01.L'), anL = H('foot.L');
    this.legLen = { thigh: legL.distanceTo(knL), shin: knL.distanceTo(anL), ankleH: anL.y, hipY: legL.y };
    this.rootRest = this.body.b.root.position.clone();
    this.eyeRest = { L: H('eye.L'), R: H('eye.R') };
    this.headRest = H('head');
    this.h = this.body.height;
    // blinks
    this.blinks = []; let bt = this.rand() * 2; while (bt < 900) { this.blinks.push(bt); bt += 2.2 + this.rand() * 3.6; if (this.rand() < 0.15) { this.blinks.push(bt); bt += 0.35; } }
    this.sacc = []; let st = 0; while (st < 900) { this.sacc.push([st, (this.rand() - 0.5) * 2, (this.rand() - 0.5) * 2]); st += 0.4 + this.rand() * 1.4; }
    // morph index table
    this.mt = {};
    for (const m of this.body.meshes) for (const [n, i] of Object.entries(m.morphTargetDictionary)) (this.mt[n] ||= []).push([m.morphTargetInfluences, i]);
    if (look.glasses) this.addGlasses(look.glasses);
  }
  static async create(name, look = {}, seed = 1) { return new Actor(await loadMH(name), look, seed); }

  act(keys) { for (const k of keys) this.keys.push(k); this.keys.sort((a, b) => a.t - b.t); return this; }
  lip(track) { this.lipT = track; return this; }

  stateAt(t) {
    let P = null, F = {}, look = null, lookW = 0, extras = {};
    for (const k of this.keys) {
      if (k.t > t) break;
      if (k.pose) { const nx = poseState(typeof k.pose === 'string' ? (POSES[k.pose] || POSES.idle) : { ...PDEF, ...k.pose }); const w = sm((t - k.t) / (k.dur ?? 0.45)); P = P ? mixState(P, nx, w) : nx; }
      if (k.face) { const nf = expandFace(typeof k.face === 'string' ? EXPR[k.face] : k.face); const w = sm((t - k.t) / (k.fdur ?? 0.3)); const all = new Set([...Object.keys(F), ...Object.keys(nf)]); const o = {}; for (const n of all) o[n] = lerp(F[n] || 0, nf[n] || 0, w); F = o; }
      if (k.look !== undefined) { const w = sm((t - k.t) / (k.ldur ?? 0.35)); const tgt = this.resolveLook(k.look, t); if (look && tgt) look = look.clone().lerp(tgt, w); else look = tgt; }
    }
    return { P, F, look };
  }
  resolveLook(l, t) {
    if (!l) return null;
    if (l.isVector3) return l.clone();
    if (Array.isArray(l)) return V(...l);
    if (l === 'cam') return this._cam ? this._cam.position.clone() : null;
    if (l instanceof Actor) return l.headWorld(t);
    return null;
  }
  headWorld() { const p = V(); this.B.head.getWorldPosition(p); return p.add(V(0, 0.08, 0)); }

  // ---------------------------------------------------------------- main update
  place(x, y, z, t, o = {}) {
    this.root.position.set(x, y, z);
    this.root.rotation.set(o.pitch || 0, o.yaw || 0, o.roll || 0, 'YXZ');
    this.root.visible = o.show !== false;
    if (!this.root.visible) return;
    this._cam = o.camera || null;
    this.root.updateMatrixWorld(true);
    this.update(t, o);
  }
  update(t, o = {}) {
    const B = this.B, R = this.rest;
    const { P, F, look } = this.stateAt(t);
    const lookTgt = o.lookAt ? (o.lookAt.isVector3 ? o.lookAt : this.resolveLook(o.lookAt, t)) : look;
    for (const b of this.body.bones) { b.quaternion.identity(); b.position.copy(b.userData.head); if (b.parent && b.parent.isBone) b.position.sub(b.parent.userData.head); }
    const ph = this.seed * 1.7;
    // walking
    const wk = clamp((o.speed ?? 0) / 1.1, 0, 1) * (o.walkAmp ?? 1);
    const stride = 0.74 * this.h / 1.75; const phi = (o.walk ?? 0) * Math.PI / stride;
    const run = clamp(((o.speed ?? 0) - 2.0) / 1.5, 0, 1);
    // ---- pelvis / root bone
    const sit = P.sit, kneel = P.kneel, crawl = P.crawl;
    const L = this.legLen;
    const hipStand = L.hipY;
    const sitDrop = Math.max(0, hipStand - (P.seatH + 0.085));
    const kneelDrop = hipStand - (L.thigh + 0.07);
    const crawlDrop = hipStand - (L.thigh + 0.06);
    const bob = -0.022 * wk * (1 - Math.cos(2 * phi)) / 2 * (1 + run);
    const idleSway = (1 - wk) * (1 - sit) * (1 - kneel) * (1 - crawl);
    const breath = Math.sin(t * 1.55 + ph);
    const rb = B.root;
    rb.position.y += -sit * sitDrop - kneel * kneelDrop - crawl * crawlDrop + bob - idleSway * P.stance * 0.008;
    rb.position.z += -sit * 0.05 - crawl * 0.1;
    rb.position.x += idleSway * P.stance * (0.012 + 0.004 * Math.sin(t * 0.37 + ph));
    const hinge = P.hinge + crawl * 78;
    rb.quaternion.copy(qEuler((hinge + wk * (3 + run * 8)) * D, wk * 6 * Math.sin(phi) * D, (wk * 2.5 * Math.cos(phi) + idleSway * P.stance * 2.2) * D));
    // ---- legs (FK). hip + = thigh forward, knee + = bend, ankle + = toes down, abd + = outward
    for (const s of ['L', 'R']) {
      const sx = s === 'L' ? 1 : -1; const pp = s === 'L' ? phi : phi + Math.PI;
      const lg = s === 'L' ? P.legL : P.legR;
      let hip = hinge + lg[0], knee = 3 + lg[1], ank = lg[2], abd = lg[3];
      if (s === 'L') { knee += idleSway * P.stance * 9; hip += idleSway * P.stance * 2; ank += -idleSway * P.stance * 4; }
      abd += -3.2 + idleSway * P.stance * (s === 'L' ? 0.6 : 1.8) + sit * 3 + kneel * 3;
      hip += wk * (24 + run * 18) * Math.sin(pp);
      knee += wk * (8 + (52 + run * 40) * Math.pow(Math.max(0, Math.cos(pp - 0.35)), 2.2));
      ank += wk * (-12 * Math.cos(pp - 0.2) + 10 * Math.max(0, -Math.sin(pp + 0.6)));
      hip += sit * 88; knee += sit * 86; ank += sit * 2;
      knee += kneel * 92; ank += kneel * 48; hip += kneel * 2;
      knee += crawl * (92 + 8 * Math.sin(pp)); ank += crawl * 50; hip += crawl * 6 * Math.sin(pp) * (o.speed ? 1 : 0);
      B['upperleg01.' + s].quaternion.copy(qEuler(-hip * D, 0, sx * abd * D, 'ZXY'));
      B['lowerleg01.' + s].quaternion.copy(qAxis(V(1, 0, 0), knee * D));
      B['foot.' + s].quaternion.copy(qAxis(V(1, 0, 0), ank * D));
    }
    // ---- spine
    const sp = P.spine;
    const sPitch = sp[0] + 0.6 * breath - wk * 2 + crawl * 4, sYaw = sp[1] - wk * 7 * Math.sin(phi), sRoll = sp[2];
    const frac = [0.12, 0.18, 0.2, 0.22, 0.28];
    ['spine05', 'spine04', 'spine03', 'spine02', 'spine01'].forEach((n, i) => B[n].quaternion.copy(qEuler(sPitch * frac[i] * D, sYaw * frac[i] * D, sRoll * frac[i] * D)));
    // shoulders / shrug + breathing
    const shr = P.shrug * 14 + 0.6 * breath;
    B['clavicle.L'].quaternion.copy(qAxis(V(0, 0, 1), shr * D)); B['clavicle.R'].quaternion.copy(qAxis(V(0, 0, 1), -shr * D));
    this.body.root.updateMatrixWorld(true);
    // ---- arms (IK in body space)
    const bodyInv = _m.copy(this.body.root.matrixWorld).invert();
    const bodyQ = this.body.root.getWorldQuaternion(new THREE.Quaternion());
    const bodyQi = bodyQ.clone().invert();
    const charQ = this.root.getWorldQuaternion(new THREE.Quaternion());
    const charToBody = bodyQi.clone().multiply(charQ);   // character frame (outer group) -> body space
    for (const s of ['L', 'R']) {
      const r = R[s], sx = r.sx;
      const tgt = P[s], pole = P['p' + s];
      const swing = wk * (0.34 + run * 0.3) * Math.sin(s === 'L' ? phi + Math.PI : phi);
      const crawlSw = crawl * (o.speed ? 0.12 : 0) * Math.sin(s === 'L' ? phi + Math.PI : phi);
      const Sw = V(); B['upperarm01.' + s].getWorldPosition(Sw); const S = Sw.applyMatrix4(bodyInv);
      const off = V(tgt[0] * sx, tgt[1], tgt[2] + swing + crawlSw).multiplyScalar(r.len).applyQuaternion(charToBody);
      if (o.handT && o.handT[s]) { const w = o.handT[s].clone().applyMatrix4(bodyInv); off.copy(w.sub(S)); }
      const Tt = S.clone().add(off);
      const pl = V(pole[0] * sx, pole[1], pole[2]).applyQuaternion(charToBody).normalize();
      this.solveArm(s, S, Tt, pl, P['tw' + s], P['w' + s]);
      // fingers
      const hv = P['h' + s];
      r.fingers.forEach((fj, i) => fj.forEach((j, k) => j.bone.quaternion.copy(qAxis(j.ax, hv[i * 3 + k] * D))));
      r.thumb.forEach((j, k) => j.bone.quaternion.copy(qAxis(j.ax, hv[12 + k] * D)));
    }
    this.body.root.updateMatrixWorld(true);
    // ---- talk / emphasis
    let lipV = null, emph = 0, talk = 0;
    if (this.lipT) {
      const T = this.lipT, fi = (t - T.t0) * T.fps;
      if (fi >= 0 && fi < T.v.length - 1) {
        const i0 = Math.floor(fi), fr = fi - i0, ow = T.o[i0] * (1 - fr) + T.o[i0 + 1] * fr;
        lipV = {}; const add = (ch, w) => { for (const [k, v] of Object.entries(VIS[ch] || {})) lipV[k] = (lipV[k] || 0) + v * w; };
        add(T.v[i0], (1 - fr) * clamp(T.o[i0] * 1.25 + 0.15, 0, 1)); add(T.v[i0 + 1], fr * clamp(T.o[i0 + 1] * 1.25 + 0.15, 0, 1));
        lipV.jawOpen = ow * 0.22; emph = (T.e ? (T.e[i0] * (1 - fr) + T.e[i0 + 1] * fr) : 0); talk = 1;
      }
    }
    // ---- head / neck look
    const hd = P.head;
    let yaw = 0, pitch = 0;
    if (lookTgt) {
      const Hw = V(); B.head.getWorldPosition(Hw); Hw.y += 0.08;
      const dirW = lookTgt.clone().sub(Hw).normalize();
      const chestQ = B.spine01.getWorldQuaternion(new THREE.Quaternion());
      const dc = dirW.applyQuaternion(chestQ.invert());
      yaw = clamp(Math.atan2(dc.x, dc.z), -1.25, 1.25) / D; pitch = clamp(-Math.asin(clamp(dc.y, -1, 1)), -0.6, 0.75) / D;
    }
    const idleHead = (1 - talk) * 1.2 * Math.sin(t * 0.5 + ph);
    const hp = pitch * (o.lookW ?? 1) + hd[0] - emph * 5 + talk * 1.5 * Math.sin(t * 7.3 + ph), hy = yaw * (o.lookW ?? 1) + hd[1] + idleHead, hr = hd[2] + talk * 1.6 * Math.sin(t * 3.1 + ph);
    const nf = [0.18, 0.18, 0.18, 0.46];
    ['neck01', 'neck02', 'neck03', 'head'].forEach((n, i) => B[n].quaternion.copy(qEuler(hp * nf[i] * D, hy * nf[i] * D, hr * nf[i] * D)));
    this.body.root.updateMatrixWorld(true);
    // ---- eyes
    const sc = this.sacc; let si = 0; while (si + 1 < sc.length && sc[si + 1][0] <= t) si++;
    const sacc = sc[si] || [0, 0, 0];
    for (const s of ['L', 'R']) {
      const eb = B['eye.' + s]; if (!eb) continue;
      const pq = eb.parent.getWorldQuaternion(new THREE.Quaternion());
      let ey = 0, ep = 0;
      if (lookTgt) {
        const Ew = V(); eb.getWorldPosition(Ew);
        const de = lookTgt.clone().sub(Ew).normalize().applyQuaternion(pq.clone().invert());
        ey = clamp(Math.atan2(de.x, de.z), -0.55, 0.55); ep = clamp(Math.asin(clamp(de.y, -1, 1)), -0.45, 0.4);
      }
      ey += sacc[1] * 0.035; ep += sacc[2] * 0.025;
      eb.quaternion.copy(qEuler(-ep, ey, 0));
    }
    // ---- face morphs
    const W = { ...F };
    // blinks
    let bl = 0; for (const b0 of this.blinks) { if (b0 > t) break; const d = t - b0; if (d < 0.2) bl = Math.max(bl, d < 0.07 ? d / 0.07 : 1 - (d - 0.07) / 0.13); }
    W.eyeBlinkLeft = clamp((W.eyeBlinkLeft || 0) + bl, 0, 1); W.eyeBlinkRight = clamp((W.eyeBlinkRight || 0) + bl, 0, 1);
    W.browInnerUp = (W.browInnerUp || 0) + emph * 0.3;
    if (lipV) {
      for (const k of ['mouthPress', 'mouthClose', 'mouthPucker', 'mouthFunnel', 'mouthRollLower']) { if (W[k + 'Left'] !== undefined) { W[k + 'Left'] *= 0.3; W[k + 'Right'] *= 0.3; } if (W[k] !== undefined) W[k] *= 0.3; }
      W.jawOpen = (W.jawOpen || 0) * 0.5;
      for (const [k, v] of Object.entries(lipV)) W[k] = (W[k] || 0) + v;
    }
    if (o.face) for (const [k, v] of Object.entries(expandFace(o.face))) W[k] = (W[k] || 0) + v;
    for (const n in this.mt) { const v = clamp(W[n] || 0, 0, 1); for (const [arr, i] of this.mt[n]) arr[i] = v; }
    // ---- two-handed props
    for (const tp of this.two) this.updateTwo(tp);
  }

  solveArm(s, S, T, pole, twist, wr) {
    const r = this.rest[s], B = this.B;
    const a = r.a, b = r.b;
    const d = T.clone().sub(S); let dist = d.length(); d.normalize();
    dist = clamp(dist, Math.abs(a - b) + 0.01, a + b - 0.002);
    const cosA = clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
    const pp = pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))); if (pp.lengthSq() < 1e-6) pp.set(0, 0, -1); pp.normalize();
    const E = S.clone().add(d.clone().multiplyScalar(a * cosA).add(pp.clone().multiplyScalar(a * sinA)));
    const Tc = S.clone().add(d.clone().multiplyScalar(dist));
    const u = E.clone().sub(S).normalize(), f = Tc.clone().sub(E).normalize();
    const h = new THREE.Vector3().crossVectors(pp, d).normalize();
    const hu = h.clone().sub(u.clone().multiplyScalar(u.dot(h))).normalize();
    const hf = h.clone().sub(f.clone().multiplyScalar(f.dot(h))).normalize();
    const Ru = new THREE.Quaternion().setFromRotationMatrix(basis(u, hu).multiply(r.M0u.clone().transpose()));
    const Rf = new THREE.Quaternion().setFromRotationMatrix(basis(f, hf).multiply(r.M0f.clone().transpose()));
    const ua = B['upperarm01.' + s], fa = B['lowerarm01.' + s];
    const bodyQi = this.body.root.getWorldQuaternion(new THREE.Quaternion()).invert();
    const parQ = bodyQi.clone().multiply(ua.parent.getWorldQuaternion(new THREE.Quaternion()));
    ua.quaternion.copy(parQ.invert().multiply(Ru));
    ua.updateMatrixWorld(true);
    const parQ2 = bodyQi.clone().multiply(fa.parent.getWorldQuaternion(new THREE.Quaternion()));
    fa.quaternion.copy(parQ2.invert().multiply(Rf));
    // twist on the distal forearm segment (+ = supinate / palm up); sign mirrors per side
    B['lowerarm02.' + s].quaternion.copy(qAxis(r.f0, -r.sx * twist * D));
    const wq = qAxis(r.wFlex, wr[0] * D).multiply(qAxis(r.palmN, wr[1] * D)).multiply(qAxis(r.hand, -r.sx * wr[2] * D));
    B['wrist.' + s].quaternion.copy(wq);
  }

  // ---------------------------------------------------------------- props
  // prop modelled with its handle along +Y (the end that sticks out past the thumb is +Y), "front" +Z
  hold(obj, side = 'R', o = {}) {
    const r = this.rest[side], wb = this.B['wrist.' + side];
    const Y = r.width.clone().multiplyScalar(1).normalize();
    const Z = r.hand.clone().sub(Y.clone().multiplyScalar(Y.dot(r.hand))).normalize();
    const X = new THREE.Vector3().crossVectors(Y, Z);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    const holder = new THREE.Group(); holder.position.copy(r.grip).sub(r.W0); holder.quaternion.copy(q);
    if (o.rot) obj.rotation.set(...o.rot); if (o.pos) obj.position.set(...o.pos);
    holder.add(obj); wb.add(holder); this.held.push({ obj, holder, side });
    return holder;
  }
  release(obj) { const h = this.held.find(x => x.obj === obj); if (h) { h.holder.parent.remove(h.holder); this.held = this.held.filter(x => x !== h); } }
  // two-handed: obj at the 'main' palm, +Y aimed at the other palm (mop, broom)
  holdTwo(obj, main = 'R', o = {}) { this.root.add(obj); const tp = { obj, main, other: main === 'R' ? 'L' : 'R', o }; this.two.push(tp); return tp; }
  palmWorld(side) { const r = this.rest[side]; const p = r.grip.clone().sub(r.W0); const wb = this.B['wrist.' + side]; return p.applyMatrix4(wb.matrixWorld); }
  updateTwo(tp) {
    const a = this.palmWorld(tp.main), b = this.palmWorld(tp.other);
    const inv = new THREE.Matrix4().copy(this.root.matrixWorld).invert();
    const al = a.clone().applyMatrix4(inv), bl = b.clone().applyMatrix4(inv);
    const y = bl.clone().sub(al).normalize();
    tp.obj.position.copy(al); tp.obj.quaternion.setFromUnitVectors(V(0, 1, 0), y);
    if (tp.o.spin) tp.obj.quaternion.multiply(qAxis(V(0, 1, 0), tp.o.spin));
  }

  addGlasses(kind = 'round') {
    const H = this.B.head, h0 = this.headRest, eL = this.eyeRest.L, eR = this.eyeRest.R;
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: kind === 'gold' ? '#b8954a' : '#2a2420', metalness: 0.6, roughness: 0.35 });
    const lensM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.05, transmission: 0, clearcoat: 1, depthWrite: false });
    const z = eL.z + 0.032, rr = kind === 'half' ? 0.017 : 0.0185;
    for (const e of [eL, eR]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.0011, 6, 28, kind === 'half' ? Math.PI : Math.PI * 2), mat);
      rim.position.set(e.x, e.y - 0.004, z); if (kind === 'half') rim.rotation.z = Math.PI; g.add(rim);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(rr, 24), lensM); lens.position.copy(rim.position); lens.renderOrder = 5; g.add(lens);
      const sx = Math.sign(e.x);
      const pts = [V(e.x + sx * rr, e.y - 0.002, z), V(e.x + sx * (rr + 0.012), e.y + 0.001, z - 0.012), V(sx * 0.071, e.y + 0.002, z - 0.05), V(sx * 0.071, e.y - 0.006, z - 0.095), V(sx * 0.066, e.y - 0.02, z - 0.108)];
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0009, 5), mat));
    }
    const br = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(eL.x - rr, eL.y - 0.002, z), V(0, eL.y + 0.002, z + 0.003), V(eR.x + rr, eR.y - 0.002, z)]), 8, 0.0011, 5), mat);
    g.add(br);
    g.position.copy(h0).multiplyScalar(-1);
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });
    H.add(g); this.glasses = g; return g;
  }
}

// convenient loader: preload many
export async function loadCast(list) { const out = {}; for (const [k, file, look, seed] of list) out[k] = await Actor.create(file, look || {}, seed || 1); return out; }
