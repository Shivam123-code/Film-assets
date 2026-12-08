// Human-acting 2D card characters for 3D worlds (ink + crayon style).
// Articulated 2-bone arms & legs, blended poses, gait cycle, lip-sync visemes, blinks, gaze, eyelids,
// brows, gesture hands, props, crayon hatching that "boils" at 8 fps.
import * as THREE from 'three';
const S = 1.5, CW = 400, CH = 1000, FEET = 950, TOP = 290;
export const CHAR_DIMS = { CW, CH, FEET, TOP };
const INK = '#1a1220';
let camera = null; export function setCam(c) { camera = c; }
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const D = Math.PI / 180;
function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k; } else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  return `rgb(${r | 0},${g | 0},${b | 0})`; }

// --------------------------------------------------------------------------------------------- looks
export const LOOKS = {
  boss: { h: 1.86, wide: 1.28, coat: '#23232e', shirt: '#f4efe4', tie: '#c8202a', vest: '#6a1e2a', chain: true, hat: 'bowler', hatColor: '#1c1a20',
    walrus: '#e8e2d8', brows: '#e8e2d8', browW: 12, chops: '#e8e2d8', skin: '#fbf6ee', cheeks: true, trouser: '#2a2a34' },
  surveyor: { h: 1.74, wide: 0.92, coat: null, shirt: '#f6f1e6', vest: '#c98a3a', sleeves: true, bow: '#2f6ae8', hat: 'flatcap', hatColor: '#6e7a4a',
    specs: true, pencil: true, skin: '#fffaf2', freckles: true, trouser: '#4a4f6a', hair: '#8a4a22' },
  engineer: { h: 1.8, wide: 1.05, coat: '#3a5a9a', stripes: '#e8eef8', bib: true, hat: 'engcap', hatColor: '#3a5a9a', bandana: '#d8241a', tash: '#4a2e1e', skin: '#fbf3e8', trouser: '#3a5a9a' },
  fireman: { h: 1.76, wide: 1.0, coat: '#5a4a3a', shirt: '#d8c8a8', hat: 'cap', hatColor: '#2a2a2a', soot: true, skin: '#f3e6d6', trouser: '#3a3a3a', sleeves: true },
  rider: { h: 1.66, wide: 1.0, coat: '#2fa86a', shirt: '#fff4e0', hat: 'bun', hair: '#3a2418', skin: '#fff6ee', cheeks: true, trouser: '#5a4a8a', chair: true },
  kid: { h: 1.74, wide: 0.9, shirt: '#cfe4f7', sleeves: true, susp: '#c8282a', trouser: '#8a7a5a', hat: 'hardhat', hatColor: '#f8f4ea', specs: true, freckles: true, hair: '#8a4a22', pencil: true, skin: '#fffaf2' },
  foreman: { h: 1.86, wide: 1.32, shirt: '#f4efe4', sleeves: true, vest: '#6a1e2a', tie: '#c8202a', hat: 'bowler', hatColor: '#1c1a20', walrus: '#e8e2d8', brows: '#e8e2d8', browW: 12, chops: '#e8e2d8', skin: '#fbf6ee', cheeks: true, trouser: '#3a3530' },
  collector: { h: 1.72, wide: 1.1, coat: '#2a3f6e', shirt: '#f4efe4', tie: '#1a1a2a', hat: 'peaked', hatColor: '#24365e', specs: true, tash: '#8a7a6a', skin: '#fbefe0', trouser: '#24365e' },
  governor: { h: 1.86, wide: 1.32, coat: '#2a2a34', shirt: '#ffffff', tie: '#c8202a', vest: '#e8dcc0', chain: true, hat: 'stetson', hatColor: '#f6f0e0', tash: '#d8d0c0', brows: '#d8d0c0', browW: 10, cheeks: true, skin: '#fde8d8', trouser: '#2a2a34' },
  trumpet: { h: 1.72, wide: 0.95, coat: '#c8202a', shirt: '#ffffff', braid: true, hat: 'shako', hatColor: '#fff6e6', skin: '#f6e0cc', trouser: '#1e2a5a', cheeks: true },
  drummer: { h: 1.68, wide: 1.0, coat: '#1e3a8a', shirt: '#ffffff', braid: true, hat: 'shako', hatColor: '#fff6e6', skin: '#fbe8d6', trouser: '#c8202a', tash: '#5a3a22' },
  tuba: { h: 1.78, wide: 1.25, coat: '#c8202a', shirt: '#ffffff', braid: true, hat: 'shako', hatColor: '#fff6e6', skin: '#f3dcc6', trouser: '#1e2a5a', cheeks: true },
  rival1: { h: 1.82, wide: 1.1, coat: '#1f8a86', shirt: '#e8e0d0', hat: 'hardhat', hatColor: '#2fb07a', tash: '#3a2a1e', skin: '#fbefe0', trouser: '#1f6a68', bib: true, stripes: null },
  rival2: { h: 1.7, wide: 0.92, coat: '#1f8a86', shirt: '#e8e0d0', hat: 'hardhat', hatColor: '#2fb07a', specs: true, skin: '#fff4ea', trouser: '#1f6a68', hair: '#2a1a12' },
  rival3: { h: 1.9, wide: 1.25, coat: '#1f8a86', shirt: '#e8e0d0', hat: 'hardhat', hatColor: '#2fb07a', walrus: '#7a5a3a', brows: '#7a5a3a', skin: '#f6e2cc', trouser: '#1f6a68', cheeks: true },
  maint1: { h: 1.76, wide: 1.05, coat: '#e8742a', shirt: '#f4efe4', hat: 'hardhat', hatColor: '#f2c020', tash: '#4a2e1e', skin: '#fbf3e8', trouser: '#3a3a4a' },
  maint2: { h: 1.7, wide: 1.15, coat: '#e8742a', shirt: '#f4efe4', hat: 'hardhat', hatColor: '#f2c020', skin: '#f0dcc8', trouser: '#3a3a4a', cheeks: true },
  worker1: { h: 1.8, wide: 1.1, coat: '#4a6a9a', shirt: '#e8e0d0', hat: 'hardhat', hatColor: '#f2c020', tash: '#5a3a22', skin: '#f6e6d6', trouser: '#3a4a6a' },
  worker2: { h: 1.76, wide: 1.2, coat: '#7a5a3a', shirt: '#e8e0d0', hat: 'hardhat', hatColor: '#f2c020', walrus: '#d8d0c8', skin: '#fbefe0', trouser: '#3a3a3a', cheeks: true },
  worker3: { h: 1.72, wide: 1.0, coat: '#4a6a9a', shirt: '#e8e0d0', hat: 'hardhat', hatColor: '#e8e2d6', skin: '#e8cbb0', trouser: '#3a4a6a', tash: '#2a1a12' },
  driverA: { h: 1.76, wide: 1.1, coat: '#6a4a8a', shirt: '#f4efe4', tie: '#f2c020', hat: 'fedora', hatColor: '#5a3a2a', tash: '#3a2a1e', skin: '#fbefe0', trouser: '#3a3a4a' },
  driverB: { h: 1.76, wide: 1.05, coat: '#2f6a3a', shirt: '#f4efe4', hat: 'cap', hatColor: '#c8202a', walrus: '#8a5a3a', brows: '#8a5a3a', skin: '#fbf3e8', trouser: '#3a3a4a', cheeks: true },
  driverC: { h: 1.66, wide: 1.0, coat: '#d8602a', shirt: '#fff4e0', hat: 'bun', hair: '#e8c040', skin: '#fff6ee', cheeks: true, trouser: '#5a4a8a' },
  driverD: { h: 1.72, wide: 1.0, coat: '#3a78dc', shirt: '#fff4e0', hat: 'fedora', hatColor: '#2a2a30', specs: true, skin: '#e8cbb0', trouser: '#3a3a4a' },
  tourist: { h: 1.74, wide: 1.15, coat: '#ff6a8a', dots: true, shirt: '#fff4e0', hat: 'fedora', hatColor: '#e8d090', specs: true, skin: '#fde0cc', cheeks: true, trouser: '#e8e0c8' },
  photog: { h: 1.74, wide: 1.0, coat: '#5a5a62', shirt: '#f4efe4', tie: '#c8202a', hat: 'fedora', hatColor: '#3a3a40', skin: '#fbefe0', trouser: '#3a3a42', tash: '#2a1a12' },
  lady: { h: 1.66, wide: 1.0, coat: '#b03a78', shirt: '#fff4e0', hat: 'bun', hair: '#3a2418', skin: '#fff6ee', cheeks: true, trouser: '#5a4a8a' },
  kidC: { h: 1.25, wide: 0.85, coat: '#f2c020', shirt: '#fff4e0', hat: 'cap', hatColor: '#3a78dc', skin: '#fff6ee', freckles: true, cheeks: true, trouser: '#3a5a9a', hair: '#c8702a' },
  brake: { h: 1.78, wide: 1.0, coat: '#d8a020', shirt: '#f4efe4', hat: 'engcap', hatColor: '#c8202a', skin: '#fbf3e8', trouser: '#3a3a4a', tash: '#6a3a1e' },
  // ---- shared-space town cast (deep, saturated wardrobe)
  hans: { h: 1.86, wide: 1.0, coat: '#1f4fb8', shirt: '#f6f1e6', scarf: '#ff6a00', bald: true, hair: '#e2ddd4', brows: '#d2cbbf', browW: 9, specs: true, skin: '#fbeee0', trouser: '#2c3248' },
  mayor: { h: 1.78, wide: 1.34, coat: '#18224a', shirt: '#ffffff', tie: '#c4102a', mchain: true, bald: true, hair: '#8a8078', brows: '#5a5048', tash: '#5a5048', skin: '#ffe2d2', cheeks: true, trouser: '#18224a' },
  reporter: { h: 1.68, wide: 0.92, coat: '#e8102e', shirt: '#fff4e0', hat: 'bun', hair: '#2a160c', skin: '#fff1e6', cheeks: true, trouser: '#1e2e6a', press: true },
  oldlady: { h: 1.55, wide: 1.06, coat: '#8a1fd0', shirt: '#fff4e0', hat: 'bun', hair: '#f6f3ee', specs: true, skin: '#fdeee4', cheeks: true, trouser: '#4a2a8a' },
  mother: { h: 1.66, wide: 0.98, coat: '#00b070', shirt: '#fff4e0', hat: 'bun', hair: '#e0601a', skin: '#fff4ea', cheeks: true, trouser: '#1e2e6a' },
  grumpy: { h: 1.8, wide: 1.26, coat: '#8a4a12', shirt: '#f4efe4', hat: 'flatcap', hatColor: '#2f5a1a', tash: '#3a2410', brows: '#3a2410', browW: 12, skin: '#f8d8c2', trouser: '#2a2a36' },
  shopper: { h: 1.62, wide: 1.06, coat: '#ff2e7a', shirt: '#fff4e0', hat: 'bun', hair: '#3a2010', skin: '#ffece2', cheeks: true, trouser: '#4a2a8a' },
  nervous: { h: 1.76, wide: 0.95, coat: '#2a5cff', shirt: '#fff4e0', tie: '#ffc400', specs: true, hair: '#4a2a10', skin: '#fbefe0', trouser: '#2a2a3a' },
  sweaty: { h: 1.76, wide: 1.22, coat: '#ff9a00', shirt: '#fff4e0', hat: 'cap', hatColor: '#e0101e', tash: '#3a2410', skin: '#fbdcc8', cheeks: true, trouser: '#2a2a3a' },
  stroller: { h: 1.66, wide: 0.95, coat: '#ffc800', shirt: '#fff4e0', hat: 'bun', hair: '#5a3010', skin: '#fff1e6', cheeks: true, trouser: '#1a50c0' },
  driverE: { h: 1.76, wide: 1.1, coat: '#1a5ad8', shirt: '#f4efe4', hat: 'fedora', hatColor: '#3a2416', tash: '#4a2a14', skin: '#fbeee0', trouser: '#2a2a3a' },
  cyc1: { h: 1.74, wide: 0.95, coat: '#ffd000', shirt: '#fff4e0', hat: 'helmet', hatColor: '#e8102e', skin: '#fbeee0', trouser: '#1e2e6a', hair: '#8a3a12' },
  cyc2: { h: 1.7, wide: 0.92, coat: '#00c0b0', shirt: '#fff4e0', hat: 'bun', hair: '#f0b820', skin: '#fff4ea', cheeks: true, trouser: '#4a2a8a' },
  cyc3: { h: 1.78, wide: 1.0, coat: '#9a1fd0', shirt: '#fff4e0', hat: 'helmet', hatColor: '#1a5ad8', specs: true, skin: '#e8c8a8', trouser: '#2a2a3a' },
  oldman: { h: 1.7, wide: 1.0, coat: '#7a5a3a', shirt: '#f4efe4', hat: 'flatcap', hatColor: '#4a3a2a', walrus: '#f4f0ea', brows: '#f4f0ea', browW: 10, specs: true, skin: '#fbeee4', trouser: '#3a3a46' },
  kidB: { h: 1.3, wide: 0.85, coat: '#e8102e', shirt: '#fff4e0', hat: 'helmet', hatColor: '#ffd000', skin: '#fff4ea', freckles: true, cheeks: true, trouser: '#1a50c0', hair: '#d0601a' },
  kidBall: { h: 1.22, wide: 0.85, coat: '#20b0ff', shirt: '#fff4e0', hat: 'cap', hatColor: '#ff6a00', skin: '#fff4ea', freckles: true, cheeks: true, trouser: '#2a2a6a', hair: '#5a3010' },
  worker4: { h: 1.8, wide: 1.15, coat: '#ff6a00', hivis: true, shirt: '#e8e0d0', hat: 'hardhat', hatColor: '#ffd000', tash: '#4a2a14', skin: '#f6e2d0', trouser: '#1e2e5a' },
  worker5: { h: 1.76, wide: 1.22, coat: '#ff6a00', hivis: true, shirt: '#e8e0d0', hat: 'hardhat', hatColor: '#ffd000', walrus: '#3a2410', skin: '#e8c8a8', trouser: '#1e2e5a', cheeks: true },
  worker6: { h: 1.72, wide: 1.05, coat: '#c8ff00', hivis: true, shirt: '#e8e0d0', hat: 'hardhat', hatColor: '#ffffff', skin: '#fbeee0', trouser: '#1e2e5a' },
  council1: { h: 1.76, wide: 1.2, coat: '#3a2a6a', shirt: '#ffffff', tie: '#00a060', hair: '#3a2410', specs: true, skin: '#fbeee0', trouser: '#2a2a3a' },
  council2: { h: 1.66, wide: 1.0, coat: '#b0102e', shirt: '#ffffff', hat: 'bun', hair: '#c0c0c8', specs: true, skin: '#fff1e6', cheeks: true, trouser: '#2a2a3a' },
  council3: { h: 1.82, wide: 1.15, coat: '#1a6a4a', shirt: '#ffffff', tie: '#ffc400', walrus: '#7a5a3a', brows: '#7a5a3a', bald: true, hair: '#7a5a3a', skin: '#f6dcc8', trouser: '#2a2a3a' },
  trucker: { h: 1.82, wide: 1.25, coat: '#2a8a2a', shirt: '#fff4e0', hat: 'cap', hatColor: '#1a5ad8', walrus: '#5a3a1e', skin: '#f6dcc8', cheeks: true, trouser: '#2a2a3a' },
  scooter: { h: 1.74, wide: 1.0, coat: '#d8102e', shirt: '#fff4e0', hat: 'helmet', hatColor: '#ffffff', tash: '#2a1a0e', skin: '#fbeee0', trouser: '#2a2a3a' },
  girlA: { h: 1.6, wide: 0.9, coat: '#ff8a00', shirt: '#fff4e0', hat: 'bun', hair: '#1a1008', skin: '#e8c0a0', cheeks: true, trouser: '#1e2e6a' },
  manA: { h: 1.8, wide: 1.05, coat: '#00a0d8', shirt: '#fff4e0', hair: '#1a1008', skin: '#c8946a', trouser: '#2a2a3a', tash: '#1a1008' },
};

// --------------------------------------------------------------------------------------------- poses
// arm: [shoulder a1 (deg, 0 = down, + = outward/up), elbow a2 (deg, relative; - = fold toward chest)], leg: [hip, knee]
export const POSES = {
  idle:      { L: [8, -6], R: [8, -6], LL: [3, 0], RL: [3, 0], hL: 'open', hR: 'open' },
  relaxed:   { L: [12, -18], R: [10, -10], LL: [4, 0], RL: [2, 0], hL: 'open', hR: 'open' },
  hips:      { L: [48, -118], R: [48, -118], LL: [6, 0], RL: [6, 0], hL: 'fist', hR: 'fist' },
  carryMap:  { L: [14, -95], R: [10, -8], LL: [3, 0], RL: [3, 0], hL: 'grip', hR: 'open', prop: 'roll' },
  present:   { L: [40, -40], R: [44, -36], LL: [5, 0], RL: [5, 0], hL: 'open', hR: 'open' },
  unroll:    { L: [30, -70], R: [55, -60], LL: [6, 0], RL: [6, 0], hL: 'open', hR: 'open' },
  point:     { L: [10, -10], R: [100, -6], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'point' },
  pointDown: { L: [10, -10], R: [42, -30], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'point' },
  circle:    { L: [10, -12], R: [70, -70], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'point', circ: 1 },
  lean:      { L: [30, -110], R: [36, -100], LL: [5, 0], RL: [5, 0], hL: 'open', hR: 'open' },
  deskPush:  { L: [22, -60], R: [22, -60], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'open' },
  fists:     { L: [36, -128], R: [36, -128], LL: [8, 0], RL: [8, 0], hL: 'fist', hR: 'fist' },
  temples:   { L: [62, -150], R: [62, -150], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'open' },
  shrug:     { L: [54, -100], R: [54, -100], LL: [5, 0], RL: [5, 0], hL: 'palm', hR: 'palm' },
  two:       { L: [10, -12], R: [120, -40], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'two' },
  twoBoss:   { L: [20, -40], R: [128, -48], LL: [6, 0], RL: [6, 0], hL: 'open', hR: 'two' },
  slide:     { L: [16, -30], R: [70, -20], LL: [6, 0], RL: [6, 0], hL: 'open', hR: 'palm', slide: 1 },
  grip:      { L: [80, -70], R: [80, -70], LL: [4, 0], RL: [4, 0], hL: 'grip', hR: 'grip' },
  yank:      { L: [118, 84], R: [-66, -35], LL: [12, 0], RL: [5, 0], hL: 'grip', hR: 'grip' },
  gripOne:   { L: [12, -12], R: [86, -66], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'grip' },
  wave:      { L: [12, -10], R: [140, -30], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'palm', wave: 1 },
  cheer:     { L: [150, -10], R: [150, -10], LL: [8, 0], RL: [8, 0], hL: 'fist', hR: 'fist' },
  freeze:    { L: [26, -20], R: [26, -20], LL: [6, 0], RL: [6, 0], hL: 'palm', hR: 'palm' },
  draw:      { L: [26, -86], R: [34, -76], LL: [5, 0], RL: [5, 0], hL: 'open', hR: 'pencil' },
  shovel:    { L: [40, -80], R: [24, -96], LL: [12, 0], RL: [8, 0], hL: 'grip', hR: 'grip', prop: 'shovel' },
  wheel:     { L: [22, -70], R: [22, -70], LL: [0, 0], RL: [0, 0], hL: 'grip', hR: 'grip' },
  chin:      { L: [14, -14], R: [34, -150], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'fist' },
  cigar:     { L: [10, -10], R: [36, -146], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'cigar' },
  evidence:  { L: [12, -14], R: [168, -6], LL: [6, 0], RL: [6, 0], hL: 'open', hR: 'fist' },
  reachDown: { L: [24, -30], R: [12, 4], LL: [6, 0], RL: [6, 0], hL: 'open', hR: 'fist' },
  stop:      { L: [10, -10], R: [96, -38], LL: [5, 0], RL: [5, 0], hL: 'open', hR: 'palm' },
  thermo:    { L: [10, -12], R: [118, -52], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'grip', prop: 'thermo' },
  slideRule: { L: [44, -88], R: [44, -88], LL: [4, 0], RL: [4, 0], hL: 'grip', hR: 'grip', prop: 'slideRule' },
  measure:   { L: [30, -24], R: [34, -14], LL: [5, 0], RL: [5, 0], hL: 'grip', hR: 'grip', prop: 'tape' },
  write:     { L: [28, -118], R: [26, -98], LL: [4, 0], RL: [4, 0], hL: 'grip', hR: 'pencil', prop: 'notebook' },
  showBook:  { L: [52, -64], R: [52, -64], LL: [5, 0], RL: [5, 0], hL: 'grip', hR: 'grip' },
  explain:   { L: [30, -60], R: [62, -70], LL: [4, 0], RL: [4, 0], hL: 'palm', hR: 'palm' },
  cross:     { L: [26, -146], R: [26, -146], LL: [8, 0], RL: [8, 0], hL: 'fist', hR: 'fist' },
  belly:     { L: [22, -128], R: [22, -128], LL: [6, 0], RL: [6, 0], hL: 'open', hR: 'open' },
  bucket:    { L: [6, -2], R: [52, -58], LL: [5, 0], RL: [5, 0], hL: 'grip', hR: 'grip', prop: 'bucket' },
  scissors:  { L: [58, -44], R: [58, -44], LL: [7, 0], RL: [7, 0], hL: 'grip', hR: 'grip', prop: 'scissors' },
  trumpet:   { L: [52, -124], R: [64, -110], LL: [4, 0], RL: [4, 0], hL: 'grip', hR: 'grip', prop: 'trumpet' },
  drum:      { L: [40, -86], R: [40, -86], LL: [6, 0], RL: [6, 0], hL: 'grip', hR: 'grip', prop: 'drum', drumBeat: 1 },
  tuba:      { L: [44, -104], R: [40, -96], LL: [6, 0], RL: [6, 0], hL: 'grip', hR: 'grip', prop: 'tuba' },
  read:      { L: [38, -116], R: [38, -116], LL: [4, 0], RL: [4, 0], hL: 'grip', hR: 'grip', prop: 'book' },
  shakeFist: { L: [10, -10], R: [138, -64], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'fist', shake: 1 },
  foldHands: { L: [30, -122], R: [30, -122], LL: [4, 0], RL: [4, 0], hL: 'none', hR: 'none', prop: 'fold' },
  lunch:     { L: [30, -96], R: [34, -138], LL: [4, 0], RL: [4, 0], hL: 'grip', hR: 'grip', prop: 'lunch' },
  toolbox:   { L: [8, -4], R: [10, -8], LL: [4, 0], RL: [4, 0], hL: 'grip', hR: 'open', prop: 'toolbox' },
  listen:    { L: [10, -10], R: [96, -150], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'palm' },
  hatHand:   { L: [36, -100], R: [36, -100], LL: [4, 0], RL: [4, 0], hL: 'grip', hR: 'grip', prop: 'hat' },
  lantern:   { L: [10, -10], R: [40, -60], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'grip', prop: 'lantern' },
  camera:    { L: [50, -122], R: [56, -118], LL: [5, 0], RL: [5, 0], hL: 'grip', hR: 'grip', prop: 'camera' },
  torch:     { L: [30, -60], R: [40, -40], LL: [8, 0], RL: [8, 0], hL: 'grip', hR: 'grip', prop: 'torch' },
  wrench:    { L: [20, -40], R: [44, -40], LL: [6, 0], RL: [6, 0], hL: 'open', hR: 'grip', prop: 'wrench' },
  trowelUp:  { L: [6, -2], R: [96, -70], LL: [5, 0], RL: [5, 0], hL: 'grip', hR: 'grip', prop: 'bucket' },
  pat:       { L: [16, -20], R: [30, 4], LL: [6, 0], RL: [6, 0], hL: 'open', hR: 'palm' },
  file:      { L: [34, -40], R: [40, -30], LL: [6, 0], RL: [6, 0], hL: 'grip', hR: 'grip', prop: 'file', sawing: 1 },
  steer:     { L: [40, -84], R: [40, -84], LL: [0, 0], RL: [0, 0], hL: 'grip', hR: 'grip' },
  pockets:   { L: [4, 10], R: [4, 10], LL: [4, 0], RL: [4, 0], hL: 'none', hR: 'none' },
  steeple:   { L: [30, -134], R: [30, -134], LL: [4, 0], RL: [4, 0], hL: 'palm', hR: 'palm' },
  push:      { L: [32, -44], R: [32, -44], LL: [5, 0], RL: [5, 0], hL: 'grip', hR: 'grip' },
  jackhammer:{ L: [24, -50], R: [24, -50], LL: [12, 0], RL: [12, 0], hL: 'grip', hR: 'grip', prop: 'jackhammer', jack: 1 },
  letter:    { L: [12, -14], R: [122, -56], LL: [5, 0], RL: [5, 0], hL: 'open', hR: 'grip', prop: 'letter', shake: 1 },
  letterRead:{ L: [44, -100], R: [44, -100], LL: [5, 0], RL: [5, 0], hL: 'grip', hR: 'grip', prop: 'letter2' },
  steerTwo:  { L: [40, -84], R: [58, -96], LL: [0, 0], RL: [0, 0], hL: 'grip', hR: 'two' },
  bags:      { L: [14, -2], R: [14, -2], LL: [4, 0], RL: [4, 0], hL: 'grip', hR: 'grip', prop: 'bags' },
  sign:      { L: [150, -20], R: [150, -20], LL: [6, 0], RL: [6, 0], hL: 'grip', hR: 'grip', prop: 'sign', pump: 1 },
  armsWide:  { L: [100, -14], R: [100, -14], LL: [8, 0], RL: [8, 0], hL: 'palm', hR: 'palm' },
  handsUp:   { L: [134, -44], R: [134, -44], LL: [6, 0], RL: [6, 0], hL: 'palm', hR: 'palm' },
  waveThru:  { L: [10, -10], R: [72, -40], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'palm', waveThru: 1 },
  report:    { L: [40, -96], R: [14, -14], LL: [4, 0], RL: [4, 0], hL: 'grip', hR: 'open', prop: 'report' },
  cane:      { L: [10, -10], R: [22, -22], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'grip', prop: 'cane' },
  pedal:     { L: [44, -76], R: [44, -76], LL: [0, 0], RL: [0, 0], hL: 'grip', hR: 'grip' },
  pedalWave: { L: [44, -76], R: [140, -30], LL: [0, 0], RL: [0, 0], hL: 'grip', hR: 'palm', wave: 1 },
  pointBack: { L: [10, -10], R: [64, -150], LL: [4, 0], RL: [4, 0], hL: 'open', hR: 'point' },
};
// --------------------------------------------------------------------------------------------- faces
// lid: upper-lid coverage 0..1, lowLid (smile push), brow: [height px (+ = up), inner-angle deg (+ = worried)], pup: pupil scale, mouth
export const FACES = {
  neutral:  { lid: 0.12, low: 0, brow: [0, 0], pup: 1, mouth: 'flat' },
  smile:    { lid: 0.1, low: 0.25, brow: [3, 2], pup: 1, mouth: 'smile' },
  grin:     { lid: 0.05, low: 0.45, brow: [6, 4], pup: 1, mouth: 'grin' },
  eager:    { lid: 0.0, low: 0.1, brow: [10, 6], pup: 1.05, mouth: 'smile' },
  sly:      { lid: 0.42, low: 0.2, brow: [-2, -8], pup: 1, mouth: 'smirk' },
  stern:    { lid: 0.32, low: 0, brow: [-6, -16], pup: 0.95, mouth: 'frown' },
  angry:    { lid: 0.3, low: 0.1, brow: [-10, -26], pup: 0.85, mouth: 'grimace', vein: 1 },
  doubt:    { lid: 0.36, low: 0, brow: [8, -14], pup: 0.9, mouth: 'smirkL', asym: 1 },
  shock:    { lid: -0.15, low: 0, brow: [22, 12], pup: 0.6, mouth: 'shock' },
  scared:   { lid: -0.05, low: 0, brow: [14, 22], pup: 0.7, mouth: 'wobble', sweat: 1 },
  worried:  { lid: 0.18, low: 0, brow: [8, 20], pup: 0.9, mouth: 'frown', sweat: 1 },
  tense:    { lid: 0.22, low: 0, brow: [2, 16], pup: 0.85, mouth: 'grimace', sweat: 1 },
  relief:   { lid: 0.45, low: 0.2, brow: [4, 10], pup: 1, mouth: 'smile' },
  proud:    { lid: 0.35, low: 0.35, brow: [6, 0], pup: 1, mouth: 'grin' },
  amazed:   { lid: -0.1, low: 0, brow: [18, 8], pup: 0.75, mouth: 'O' },
  happy:    { lid: 0.0, low: 0.6, brow: [8, 6], pup: 1, mouth: 'grin', arc: 1 },
  focused:  { lid: 0.28, low: 0, brow: [-2, -6], pup: 1, mouth: 'flat' },
  laugh:    { lid: 0.0, low: 0.7, brow: [10, 8], pup: 1, mouth: 'laugh', arc: 1 },
  sheepish: { lid: 0.2, low: 0.25, brow: [8, 18], pup: 1, mouth: 'smile', sweat: 1 },
  smug:     { lid: 0.4, low: 0.3, brow: [4, -6], pup: 1, mouth: 'smirk' },
  frown:    { lid: 0.3, low: 0, brow: [-4, 14], pup: 0.95, mouth: 'frown' },
  blank:    { lid: 0.25, low: 0, brow: [6, 4], pup: 0.8, mouth: 'flat' },
  wry:      { lid: 0.3, low: 0.32, brow: [10, -4], pup: 1, mouth: 'smirk', asym: 1 },
  serene:   { lid: 1.0, low: 0, brow: [8, 6], pup: 1, mouth: 'smile', closed: 1 },
  outraged: { lid: -0.08, low: 0, brow: [-14, -30], pup: 0.72, mouth: 'shout', vein: 1 },
  nervous:  { lid: 0.08, low: 0.12, brow: [14, 26], pup: 0.82, mouth: 'wobble', sweat: 1 },
  stunned:  { lid: -0.22, low: 0, brow: [28, 12], pup: 0.48, mouth: 'O' },
  polite:   { lid: 0.16, low: 0.34, brow: [8, 12], pup: 1, mouth: 'smile' },
  calm:     { lid: 0.34, low: 0.24, brow: [4, 0], pup: 1, mouth: 'smile' },
  terrified:{ lid: -0.22, low: 0, brow: [26, 28], pup: 0.42, mouth: 'shout', sweat: 1 },
  delighted:{ lid: 0.0, low: 0.5, brow: [14, 8], pup: 1.12, mouth: 'grin' },
  confused: { lid: 0.18, low: 0, brow: [12, -12], pup: 0.9, mouth: 'wobble', asym: 1 },
  glazed:   { lid: 0.48, low: 0, brow: [-2, 0], pup: 0.55, mouth: 'flat' },
  alert:    { lid: -0.06, low: 0, brow: [10, 6], pup: 1.08, mouth: 'flat' },
  determined:{ lid: 0.22, low: 0.3, brow: [-8, -20], pup: 1, mouth: 'grin' },
  strain:   { lid: 0.3, low: 0.1, brow: [-14, -30], pup: 1, mouth: 'grimace', squeeze: 1, sweat: 1, vein: 1 },
};
const VIS = ch => /[aá]/.test(ch) ? 'A' : /[ei]/.test(ch) ? 'E' : /[ou]/.test(ch) ? 'O' : /[mbp]/.test(ch) ? 'M' : /[fv]/.test(ch) ? 'F' : /[wq]/.test(ch) ? 'U' : /[a-z]/.test(ch) ? 'C' : 'M';

export class Char2 {
  constructor(kind, seed = 1, sc = S) { this.S = sc;   // sc: drawing scale (thumbnail cut-outs use a large one)
    this.kind = kind; this.L = LOOKS[kind]; this.seed = seed; this.rand = rng(seed);
    this.cv = document.createElement('canvas'); this.cv.width = CW * this.S; this.cv.height = CH * this.S; this.g = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const hh = this.L.h * CH / (FEET - TOP), ww = hh * CW / CH;
    const geo = new THREE.PlaneGeometry(ww, hh); geo.translate(0, hh / 2 - (CH - FEET) / CH * hh, 0);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.userData.outlineParameters = { visible: false };
    this.root = new THREE.Group(); this.root.add(this.mesh);
    this.shadow = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }));
    this.shadow.userData.outlineParameters = { visible: false }; this.shadow.rotation.order = 'YXZ'; this.root.add(this.shadow);
    const bc = document.createElement('canvas'); bc.width = bc.height = 64; { const g = bc.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(30,20,40,0.55)'); gr.addColorStop(1, 'rgba(30,20,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(this.L.h * 0.55, this.L.h * 0.22), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc), transparent: true, depthWrite: false }));
    this.blob.userData.outlineParameters = { visible: false }; this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.02; this.root.add(this.blob);
    // blink schedule (seeded, human-irregular)
    this.blinks = []; let bt = this.rand() * 2; while (bt < 400) { this.blinks.push(bt); bt += 1.8 + this.rand() * 3.4; if (this.rand() < 0.15) { this.blinks.push(bt); bt += 0.32; } }
    this.saccades = []; bt = 0; while (bt < 400) { this.saccades.push([bt, (this.rand() - 0.5) * 5, (this.rand() - 0.5) * 3]); bt += 0.6 + this.rand() * 1.6; }
    this.timeline = []; this.speech = []; this.prev = null; this.tint = [1, 1, 1]; this.lips = []; this.nods = []; this.signText = '';
  }
  // ------------------------------------------------------------------ performance timeline
  // keys: {t, pose, face, dur, look:[gx,gy], turn, tilt, lean, ...}  (later keys blend in over dur)
  act(keys) { this.timeline = keys.sort((a, b) => a.t - b.t); this.nods = keys.filter(k => k.nod || k.shake).map(k => [k.t, k.nod || 0, k.shake || 0]); return this; }
  // audio-driven lip track: {t0, fps, v: 'AEOUMFCLR...' per frame, o: [open 0..1], e: [emphasis 0..1]}
  lip(tr) { this.lips.push(tr); return this; }
  say(words, ranges) { for (const [a, b] of ranges) for (let i = a; i <= b; i++) this.speech.push(words[i]); return this; }
  stateAt(t) {
    const tl = this.timeline; let st = { pose: POSES.idle, face: FACES.neutral, look: [0, 0], turn: 0, tilt: 0, lean: 0 };
    const res = (k) => ({ pose: typeof k.pose === 'string' ? POSES[k.pose] : k.pose, face: typeof k.face === 'string' ? FACES[k.face] : k.face });
    let cur = { ...st };
    for (const k of tl) {
      if (k.t > t) break;
      const r = res(k), u = smooth((t - k.t) / (k.dur || 0.28));
      const nxt = { ...cur };
      if (r.pose) nxt.pose = blendPose(cur.pose, r.pose, u);
      if (r.face) nxt.face = blendFace(cur.face, r.face, u);
      for (const p of ['turn', 'tilt', 'lean']) if (k[p] != null) nxt[p] = lerp(cur[p], k[p], u);
      if (k.look) nxt.look = [lerp(cur.look[0], k.look[0], u), lerp(cur.look[1], k.look[1], u)];
      for (const p of ['prop', 'cigar', 'mapRoll', 'extra']) if (k[p] !== undefined) nxt[p] = k[p];
      cur = nxt;
    }
    return cur;
  }
  speaking(t) {
    for (const L of this.lips) { const n = L.v.length; if (t >= L.t0 && t < L.t0 + n / L.fps) { const i = Math.min(n - 1, Math.floor((t - L.t0) * L.fps)); const v = L.v[i];
      if (v === 'R') return { rest: true, u: 0, stress: false, lip: 1, e: L.e[i] || 0 }; return { vis: v, open: L.o[i], stress: L.e[i] > 0.55, u: ((t - L.t0) * 2.6) % 1, e: L.e[i], lip: 1 }; } }
    for (const [w, s, e] of this.speech) if (t >= s - 0.04 && t < e + 0.02) {
      const letters = w.toLowerCase().replace(/[^a-z]/g, '') || 'm'; const u = clamp((t - s) / Math.max(0.06, e - s), 0, 0.999);
      const stress = w.length > 6 || /[!?]/.test(w);
      return { vis: VIS(letters[Math.floor(u * letters.length)]), open: Math.sin(Math.PI * ((u * letters.length) % 1)) * 0.5 + 0.5, stress, u, s, e };
    }
    return null;
  }
  // ------------------------------------------------------------------ place in 3D and draw
  // o: {walk: phase (rad) | null, hop: t0, floor: y, sitDrop: m, squash, extraY, scale}
  place(x, y, z, t, o = {}) {
    const st = this.stateAt(t); const sp = this.speaking(t);
    this.root.position.set(x, y, z);
    if (Char2.sunAz != null) { this.shadow.rotation.set(-Math.PI / 2, Char2.sunAz, 0); this.shadow.scale.set(1, Char2.sunLen || 1, 1); this.shadow.position.y = 0.015; }
    this.shadow.visible = o.shadow !== false; this.blob.visible = o.shadow !== false;
    const walk = o.walk; const breath = Math.sin(t * 2 * Math.PI / 3.4 + this.seed);
    let bob = 0; if (walk != null) bob = Math.abs(Math.sin(walk)) * 0.035 - 0.01;
    let hop = 0, sq = 0; if (o.hop != null && t > o.hop && t < o.hop + 0.55) { const u = (t - o.hop) / 0.55; hop = Math.sin(Math.min(1, u / 0.7) * Math.PI) * 0.22 * (u < 0.7 ? 1 : 0); sq = u < 0.12 ? -0.07 * Math.sin(u / 0.12 * Math.PI) : (u > 0.7 ? -0.05 * Math.sin((u - 0.7) / 0.3 * Math.PI) : 0.04); }
    if (o.jolt != null && t > o.jolt && t < o.jolt + 0.4) { const u = (t - o.jolt) / 0.4; sq += -0.08 * Math.sin(u * Math.PI) * (1 - u); }
    this.mesh.position.y = bob + hop + (o.lift || 0);
    const sc = o.scale || 1; this.mesh.scale.set(sc * (1 - sq * 0.6), sc * (1 + sq + 0.008 * breath), 1);
    let v = camera.position; if (this.root.parent && !this.root.parent.isScene) { this.root.parent.updateMatrixWorld(true); v = this.root.parent.worldToLocal(camera.position.clone()); } this.mesh.rotation.y = Math.atan2(v.x - x, v.z - z) + (o.yaw || 0);
    this.mesh.rotation.z = (o.rollZ || 0);
    this.mat.color.setRGB(...(o.tint || [0.82, 0.82, 0.82]));
    if (!o.noDraw) this.draw(t, st, sp, o);
  }
  draw(t, st, sp, o) {
    const g = this.g, L0 = this.L; const bk = L0.vest || L0.coat || L0.shirt; const L = o.back ? { ...L0, vest: null, tie: null, bow: null, bib: null, bandana: null, chain: null, stripes: null, dots: null, braid: null, coat: bk, shirt: bk } : L0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(this.S, 0, 0, this.S, 0, 0);
    g.lineJoin = g.lineCap = 'round';
    const boil = Math.floor(t * 8); this.hr = rng(this.seed * 131 + boil);   // crayon boil
    const P = { ...st.pose }; const F = { ...st.face }; const sq = o.squat || 0, sit = o.sit || 0; const dyB = 118 * sq + 0 * sit;
    const wide = L.wide || 1, cx = 200;
    // ---- secondary motion: idle sway, breathing, talk beats, walking
    let lean = st.lean + 0.012 * Math.sin(t * 0.9 + this.seed) + (o.lean || 0), tilt = st.tilt + 0.02 * Math.sin(t * 1.3 + this.seed * 2);
    let headNod = 0, beat = 0;
    if (sp && sp.lip) { headNod = 9 * (sp.e || 0) + 2 * Math.sin(t * 9.3); beat = 0.85 * (sp.e || 0); tilt += 0.035 * Math.sin(t * 4.1 + this.seed); }
    else if (sp) { headNod = 4 * Math.sin(sp.u * Math.PI * 2) * (sp.stress ? 1.6 : 1); beat = sp.stress ? Math.sin(sp.u * Math.PI) : 0.3 * Math.sin(sp.u * Math.PI); tilt += 0.03 * Math.sin(t * 5.1); }
    let turnX = 0; for (const [t0, nd, shk] of this.nods) { const u = (t - t0) / 0.75; if (u > 0 && u < 1) { const env = Math.sin(u * Math.PI); headNod += nd * 13 * Math.sin(u * Math.PI * 3) * env; turnX += shk * 0.32 * Math.sin(u * Math.PI * 4) * env; } }
    st = { ...st, turn: (st.turn || 0) + turnX };
    const arm = (A, side) => { let [a1, a2] = A; if (beat && side > 0 && a1 < 120) { a1 += 10 * beat; a2 -= 22 * beat; } return [a1, a2]; };
    let LA = arm(P.L, -1), RA = arm(P.R, 1), LL = [...P.LL], RL = [...P.RL];
    let pelvisDX = 0, footLift = [0, 0], kneeOut = [0, 0];
    if (o.walk != null) { const w = o.walk; footLift = [Math.max(0, Math.sin(w)), Math.max(0, Math.sin(w + Math.PI))]; kneeOut = footLift.map(f => f * 6);
      pelvisDX = 7 * Math.cos(w); const sw = 16 * Math.sin(w); if (!P.prop && P.hL !== 'grip') { LA = [LA[0] + 6 + sw * 0.6, LA[1] - 14 - Math.max(0, sw)]; } if (P.hR !== 'grip' && P.hR !== 'point') RA = [RA[0] + 6 - sw * 0.6, RA[1] - 14 - Math.max(0, -sw)]; lean += 0.03; }
    if (P.circ) { const a = t * 2 * Math.PI * 1.4; RA = [RA[0] + 14 * Math.cos(a), RA[1] + 14 * Math.sin(a)]; }
    if (P.wave) { RA = [RA[0], RA[1] + 26 * Math.sin(t * 13)]; }
    if (P.waveThru) { const u = Math.sin(t * 4.2); RA = [RA[0] + 26 * u, RA[1] - 18 * Math.max(0, u)]; }
    if (P.jack) { const j = Math.sin(t * 95) * 3.5; LA = [LA[0] + j, LA[1] - j]; RA = [RA[0] - j, RA[1] + j]; lean += 0.006 * Math.sin(t * 95); }
    if (P.pump) { const u = Math.max(0, Math.sin(t * 7 + this.seed)); LA = [LA[0] - 14 * u, LA[1] + 10 * u]; RA = [RA[0] - 14 * u, RA[1] + 10 * u]; }
    if (P.slide) { const u = (t * 0.9) % 1; RA = [RA[0] - 50 * smooth(u), RA[1] + 30 * smooth(u)]; }
    if (o.shiver) { lean += 0.02 * Math.sin(t * 40); }
    if (P.shake) { RA = [RA[0] + 10 * Math.sin(t * 22), RA[1] + 8 * Math.sin(t * 22 + 1)]; }
    if (P.drumBeat) { LA = [LA[0], LA[1] + 18 * Math.max(0, Math.sin(t * 14))]; RA = [RA[0], RA[1] + 18 * Math.max(0, Math.sin(t * 14 + Math.PI))]; }
    if (P.sawing) { const u = Math.sin(t * 9); LA = [LA[0] + 6 * u, LA[1]]; RA = [RA[0] + 12 * u, RA[1] - 10 * u]; }
    if (o.laugh) { lean += 0.035 * Math.sin(t * 24); tilt += 0.05 * Math.sin(t * 12); }
    const pel = [cx + pelvisDX, 772];
    const rot = (p, c, a) => { const s = Math.sin(a), co = Math.cos(a); const dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * co - dy * s, c[1] + dx * s + dy * co]; };
    const R = p => rot(p, pel, lean);
    // ---- legs (drawn first)
    const legTop = L.chair ? 0 : 1;
    if (!o.noLegs && !L.chair && sit > 0.5) { for (const k of [-1, 1]) { const sw = 5 * Math.sin(t * 2.6 + k * 1.3 + this.seed);
        g.strokeStyle = L.trouser || INK; g.lineWidth = 17; g.beginPath(); g.moveTo(cx + k * 30, 792); g.lineTo(cx + k * 44, 842); g.lineTo(cx + k * 46 + sw, 924); g.stroke();
        g.strokeStyle = INK; g.lineWidth = 3; for (const d of [-8, 8]) { g.beginPath(); g.moveTo(cx + k * 30 + d, 792); g.lineTo(cx + k * 44 + d, 842); g.lineTo(cx + k * 46 + sw + d, 924); g.stroke(); }
        g.fillStyle = '#231a1e'; g.beginPath(); g.ellipse(cx + k * 54 + sw, 932, 24, 11, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); } }
    else if (!o.noLegs && !L.chair && o.pedal != null) {
      for (const k of [-1, 1]) { const hip = R([pel[0] + k * 26, pel[1] + 8]); const a = o.pedal + (k < 0 ? 0 : Math.PI); const ft = [cx + k * 14 + Math.cos(a) * 30, 905 + Math.sin(a) * 30];
        const dx = ft[0] - hip[0], dy = ft[1] - hip[1], d = Math.min(172, Math.hypot(dx, dy)); const ang = Math.acos(clamp((88 * 88 + d * d - 86 * 86) / (2 * 88 * d), -1, 1)); const base = Math.atan2(dy, dx) - k * ang;
        const kn = [hip[0] + Math.cos(base) * 88, hip[1] + Math.sin(base) * 88];
        g.strokeStyle = L.trouser || INK; g.lineWidth = 15; g.beginPath(); g.moveTo(...hip); g.lineTo(...kn); g.lineTo(...ft); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
        g.fillStyle = '#231a1e'; g.beginPath(); g.ellipse(ft[0] + k * 8, ft[1] + 4, 22, 9, 0, 0, 7); g.fill(); g.stroke(); } }
    else if (!o.noLegs && !L.chair) {
      for (const [k, LG] of [[-1, LL], [1, RL]]) { const i = k < 0 ? 0 : 1; const hip = R([pel[0] + k * 30 * Math.min(1.2, wide), pel[1] + 8 + dyB]);
        const a1 = LG[0] * D * k; let kn = [hip[0] + Math.sin(a1) * 88 + k * kneeOut[i], hip[1] + Math.cos(a1) * 88 - footLift[i] * 14];
        let ft = [kn[0] + Math.sin(a1 + LG[1] * D * k) * 86, Math.min(FEET - 12, kn[1] + 86 - footLift[i] * 12)];
        if (sq > 0) { const kq = [hip[0] + k * 82, hip[1] - 14], fq = [hip[0] + k * 36, FEET - 12]; kn = [lerp(kn[0], kq[0], sq), lerp(kn[1], kq[1], sq)]; ft = [lerp(ft[0], fq[0], sq), lerp(ft[1], fq[1], sq)]; }
        g.strokeStyle = L.trouser || INK; g.lineWidth = 15; g.beginPath(); g.moveTo(...hip); g.lineTo(...kn); g.lineTo(...ft); g.stroke();
        g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(hip[0] - 8, hip[1]); g.lineTo(kn[0] - 8, kn[1]); g.lineTo(ft[0] - 8, ft[1]); g.stroke(); g.beginPath(); g.moveTo(hip[0] + 8, hip[1]); g.lineTo(kn[0] + 8, kn[1]); g.lineTo(ft[0] + 8, ft[1]); g.stroke();
        g.fillStyle = '#231a1e'; g.beginPath(); g.ellipse(ft[0] + k * 12, ft[1] + 6, 25, 11 - footLift[i] * 2, k * 0.08, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(ft[0] + k * 6, ft[1] + 2, 9, 3, 0, 0, 7); g.fill(); }
    }
    if (L.chair) this.drawChair(g, cx, t, o);
    // ---- torso (bean) rotated by lean
    g.save(); g.translate(0, dyB); g.save(); g.translate(pel[0], pel[1]); g.rotate(lean); g.translate(-pel[0], -pel[1]);
    const bw = 76 * wide, top = 500, bot = L.chair ? 760 : 792, br = new Path2D();
    br.moveTo(cx - bw * 0.78, top + 40); br.bezierCurveTo(cx - bw * 0.8, top - 6, cx + bw * 0.8, top - 6, cx + bw * 0.78, top + 40);
    br.bezierCurveTo(cx + bw * 1.08, top + 150, cx + bw * 1.02, bot - 30, cx + bw * 0.86, bot); br.lineTo(cx - bw * 0.86, bot);
    br.bezierCurveTo(cx - bw * 1.02, bot - 30, cx - bw * 1.08, top + 150, cx - bw * 0.78, top + 40); br.closePath();
    const base = L.coat || L.vest || L.shirt;
    g.fillStyle = L.coat ? L.coat : L.shirt; g.fill(br); g.save(); g.clip(br);
    if (!L.coat || L.sleeves) { g.fillStyle = L.shirt; g.fill(br); }
    if (L.vest) { g.fillStyle = L.vest; g.beginPath(); g.moveTo(cx - bw * 0.62, top + 10); g.lineTo(cx - 8, top + 92); g.lineTo(cx + 8, top + 92); g.lineTo(cx + bw * 0.62, top + 10); g.lineTo(cx + bw * 1.1, bot); g.lineTo(cx - bw * 1.1, bot); g.closePath(); g.fill();
      g.fillStyle = '#f6e7a0'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx + 14, top + 120 + k * 40, 6, 0, 7); g.fill(); } }
    if (L.coat && !L.sleeves) { // open frock coat over shirt/vest
      g.fillStyle = L.shirt; g.beginPath(); g.moveTo(cx - 34, top); g.lineTo(cx + 34, top); g.lineTo(cx + 46 * wide, bot); g.lineTo(cx - 46 * wide, bot); g.closePath(); g.fill();
      if (L.vest) { g.fillStyle = L.vest; g.beginPath(); g.moveTo(cx - 40 * wide, top + 90); g.lineTo(cx, top + 130); g.lineTo(cx + 40 * wide, top + 90); g.lineTo(cx + 44 * wide, bot - 20); g.lineTo(cx - 44 * wide, bot - 20); g.closePath(); g.fill();
        g.fillStyle = '#f2c94a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(cx, top + 160 + k * 38, 6, 0, 7); g.fill(); } }
      if (L.chain) { g.strokeStyle = '#f2c94a'; g.lineWidth = 4; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(cx - 36 * wide, top + 180); g.quadraticCurveTo(cx - 6, top + 222, cx + 30 * wide, top + 176); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#f2c94a'; g.beginPath(); g.arc(cx + 32 * wide, top + 172, 9, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); }
      g.fillStyle = L.coat; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(cx + k * 34, top - 4); g.quadraticCurveTo(cx + k * 22, top + 70, cx + k * 44 * wide, top + 120); g.lineTo(cx + k * 46 * wide, bot + 10); g.lineTo(cx + k * bw * 1.2, bot + 10); g.lineTo(cx + k * bw * 1.2, top - 10); g.closePath(); g.fill();
        g.strokeStyle = shade(L.coat, 0.25); g.lineWidth = 3; g.beginPath(); g.moveTo(cx + k * 34, top - 2); g.quadraticCurveTo(cx + k * 22, top + 70, cx + k * 44 * wide, top + 120); g.lineTo(cx + k * 46 * wide, bot + 10); g.stroke(); } }
    if (L.tie) { g.fillStyle = L.tie; g.beginPath(); g.moveTo(cx - 16, top + 4); g.lineTo(cx + 16, top + 4); g.lineTo(cx + 9, top + 30); g.lineTo(cx + 18, top + 96); g.lineTo(cx, top + 112); g.lineTo(cx - 18, top + 96); g.lineTo(cx - 9, top + 30); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
    if (L.bow) { g.fillStyle = L.bow; g.strokeStyle = INK; g.lineWidth = 3; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(cx, top + 14); g.lineTo(cx + k * 30, top); g.lineTo(cx + k * 30, top + 30); g.closePath(); g.fill(); g.stroke(); } g.beginPath(); g.arc(cx, top + 15, 7, 0, 7); g.fill(); g.stroke(); }
    if (L.stripes) { g.strokeStyle = L.stripes; g.lineWidth = 4; for (let x = cx - 120; x < cx + 120; x += 16) { g.beginPath(); g.moveTo(x, top - 10); g.lineTo(x, bot + 10); g.stroke(); } }
    if (L.bib) { g.fillStyle = L.coat; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(cx - 48, top + 60, 96, 130, 8); g.fill(); g.stroke(); g.strokeStyle = L.stripes; g.lineWidth = 4; for (let x = cx - 40; x < cx + 48; x += 16) { g.beginPath(); g.moveTo(x, top + 62); g.lineTo(x, top + 188); g.stroke(); }
      g.fillStyle = '#f2c94a'; for (const k of [-1, 1]) { g.beginPath(); g.arc(cx + k * 38, top + 72, 7, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); } }
    if (L.bandana) { g.fillStyle = L.bandana; g.beginPath(); g.moveTo(cx - 40, top); g.lineTo(cx + 40, top); g.lineTo(cx, top + 50); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.8)'; for (const [a, b] of [[-14, 14], [10, 12], [0, 30]]) { g.beginPath(); g.arc(cx + a, top + b, 3.5, 0, 7); g.fill(); } }
    if (L.susp) { g.strokeStyle = L.susp; g.lineWidth = 13; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(cx + k * bw * 0.46, top - 4); g.lineTo(cx + k * bw * 0.4, bot); g.stroke(); g.fillStyle = '#f2c94a'; g.beginPath(); g.arc(cx + k * bw * 0.42, top + 150, 6, 0, 7); g.fill(); } }
    if (L.braid) { g.strokeStyle = '#f2c94a'; g.lineWidth = 7; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cx - 52, top + 70 + i * 38); g.quadraticCurveTo(cx, top + 82 + i * 38, cx + 52, top + 70 + i * 38); g.stroke(); } g.fillStyle = '#f2c94a'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(cx + k * bw * 0.72, top + 12, 26, 10, k * 0.2, 0, 7); g.fill(); } }
    if (L.dots) { const rr = rng(this.seed * 7); for (let i = 0; i < 26; i++) { const x = cx - bw + rr() * bw * 2, y = top + rr() * (bot - top); g.fillStyle = i % 2 ? '#fff6a0' : '#ffffff'; for (let p2 = 0; p2 < 5; p2++) { g.beginPath(); g.arc(x + Math.cos(p2 * 1.256) * 8, y + Math.sin(p2 * 1.256) * 8, 6, 0, 7); g.fill(); } g.fillStyle = '#f2a020'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }
    if (L.hivis) { for (const y of [top + 150, top + 205]) { g.fillStyle = '#e8eef4'; g.fillRect(cx - 140, y, 280, 16); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(cx - 140, y + 3, 280, 4); } g.fillStyle = '#e8eef4'; for (const k of [-1, 1]) g.fillRect(cx + k * bw * 0.45 - 8, top - 10, 16, 165); }
    if (L.mchain) { g.strokeStyle = '#ffcf3a'; g.lineWidth = 9; g.setLineDash([10, 5]); g.beginPath(); g.moveTo(cx - bw * 0.62, top + 6); g.quadraticCurveTo(cx, top + 170, cx + bw * 0.62, top + 6); g.stroke(); g.setLineDash([]); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#ffcf3a'; g.beginPath(); g.arc(cx, top + 112, 24, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.fillStyle = '#c4102a'; g.beginPath(); g.arc(cx, top + 112, 11, 0, 7); g.fill(); }
    if (L.press) { g.save(); g.translate(cx + bw * 0.42, top + 70); g.rotate(-0.12); g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(-30, -18, 60, 36, 4); g.fill(); g.stroke(); g.fillStyle = '#1a1220'; g.font = '900 17px Nunito'; g.textAlign = 'center'; g.fillText('PRESS', 0, 7); g.restore(); }
    if (L.soot) { g.fillStyle = 'rgba(30,20,20,0.35)'; for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(cx - 60 + this.rand() * 0 + (k * 37) % 120, top + 60 + (k * 53) % 200, 14, 9, k, 0, 7); g.fill(); } }
    this.crayon(g, cx - 130, top - 20, 260, bot - top + 40, base);
    g.fillStyle = 'rgba(30,10,50,0.16)'; g.beginPath(); g.ellipse(cx + bw * 0.9, top + 180, bw * 0.5, 200, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.ellipse(cx - bw * 0.55, top + 120, 10, 70, 0.05, 0, 7); g.fill();
    g.restore(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(br); g.lineWidth = 2; g.globalAlpha = 0.4; g.save(); g.translate(1.5, 1); g.stroke(br); g.restore(); g.globalAlpha = 1;
    g.restore();
    // ---- arms (2-bone) + hands
    const sh = s => R([cx + s * (bw * 0.82), top + 56]);
    const hands = [];
    for (const [side, A, hand] of [[-1, LA, P.hL], [1, RA, P.hR]]) {
      const s0 = sh(side); const a1 = (A[0] * D) * side + lean, a2 = a1 + A[1] * D * side;
      const el = [s0[0] + Math.sin(a1) * 94, s0[1] + Math.cos(a1) * 94]; const hd = [el[0] + Math.sin(a2) * 88, el[1] + Math.cos(a2) * 88];
      const sleeve = L0.sleeves ? L0.shirt : (L0.coat || L0.shirt);
      g.strokeStyle = sleeve; g.lineWidth = 22 * Math.min(1.15, wide); g.beginPath(); g.moveTo(...s0); g.lineTo(...el); g.lineTo(...hd); g.stroke();
      g.strokeStyle = INK; g.lineWidth = 3.2; for (const off of [-11, 11]) { const n1 = [Math.cos(a1), -Math.sin(a1)], n2 = [Math.cos(a2), -Math.sin(a2)];
        g.beginPath(); g.moveTo(s0[0] + n1[0] * off, s0[1] + n1[1] * off); g.lineTo(el[0] + (n1[0] + n2[0]) / 2 * off, el[1] + (n1[1] + n2[1]) / 2 * off); g.lineTo(hd[0] + n2[0] * off, hd[1] + n2[1] * off); g.stroke(); }
      if (L.sleeves && L.vest) { g.fillStyle = L.vest; } // rolled cuff
      g.strokeStyle = shade(sleeve, -0.25); g.lineWidth = 8; g.beginPath(); const cu = [hd[0] - Math.sin(a2) * 16, hd[1] - Math.cos(a2) * 16]; g.moveTo(cu[0] + Math.cos(a2) * 12, cu[1] - Math.sin(a2) * 12); g.lineTo(cu[0] - Math.cos(a2) * 12, cu[1] + Math.sin(a2) * 12); g.stroke();
      hands.push([hd, a2, hand, side]);
    }
    // ---- head (with tilt about neck, nod, turn)
    const neck = R([cx, top + 6]);
    if (L.scarf) { g.save(); g.fillStyle = L.scarf; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(neck[0], neck[1] + 14, 66, 26, lean, 0, 7); g.fill(); g.stroke();
      const sw = 6 * Math.sin(t * 2.2 + this.seed); g.beginPath(); g.moveTo(neck[0] + 22, neck[1] + 26); g.lineTo(neck[0] + 50 + sw, neck[1] + 150); g.lineTo(neck[0] + 14 + sw, neck[1] + 156); g.lineTo(neck[0] - 4, neck[1] + 30); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = shade(L.scarf, -0.3); g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(neck[0] - 50 + i * 30, neck[1] + 4); g.lineTo(neck[0] - 44 + i * 30, neck[1] + 34); g.stroke(); }
      g.strokeStyle = L.scarf; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(neck[0] + 18 + i * 8 + sw, neck[1] + 154); g.lineTo(neck[0] + 18 + i * 8 + sw, neck[1] + 172); g.stroke(); } g.restore(); }
    g.save(); g.translate(neck[0], neck[1]); g.rotate(lean * 0.4 + tilt); g.translate(0, headNod * 0.5);
    this.drawHead(g, t, st, sp, F, o);
    g.restore();
    // hands on top (in front of body)
    for (const [hd, a2, hand, side] of hands) this.drawHand(g, hd, a2, hand, side, t, st);
    this.drawProp(g, P.prop || st.prop, hands, t, o);
    if (P.prop === 'roll' || st.prop === 'roll') { const [hd, a2] = hands[0]; g.save(); g.translate(hd[0], hd[1]); g.rotate(-0.4); g.fillStyle = '#f4e8c8'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-110, -18, 220, 36, 16); g.fill(); g.stroke();
      g.fillStyle = '#e4d0a0'; g.beginPath(); g.ellipse(110, 0, 8, 18, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#c8202a'; g.lineWidth = 4; g.beginPath(); g.moveTo(-20, -18); g.lineTo(-20, 18); g.stroke(); g.restore(); }
    if (P.prop === 'shovel') { const [hd] = hands[1]; g.save(); g.translate(hd[0], hd[1]); g.rotate(0.5); g.strokeStyle = '#8a5a2a'; g.lineWidth = 10; g.beginPath(); g.moveTo(-60, -120); g.lineTo(40, 120); g.stroke(); g.fillStyle = '#5a5a62'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(25, 110); g.lineTo(80, 120); g.lineTo(70, 190); g.lineTo(20, 180); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    g.restore();
    if (o.clipBelow != null) { g.setTransform(1, 0, 0, 1, 0, 0); const cy = (FEET - o.clipBelow / this.L.h * (FEET - TOP)) * this.S; g.clearRect(0, cy, this.cv.width, this.cv.height - cy); }
    this.tex.needsUpdate = true;
  }
  drawProp(g, pr, hands, t, o) { if (!pr || pr === 'roll' || pr === 'shovel') return; const [hl, , , ] = hands[0], [hr, a2r] = hands[1]; g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
    const mid = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2];
    if (pr === 'thermo') { g.save(); g.translate(hr[0], hr[1]); g.rotate(-0.1); g.fillStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.roundRect(-14, -170, 28, 190, 14); g.fill(); g.stroke(); g.fillStyle = '#e8241a'; g.fillRect(-5, -120 + 30 * Math.sin(t * 0.7), 10, 130 - 30 * Math.sin(t * 0.7)); g.beginPath(); g.arc(0, 18, 18, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
      g.lineWidth = 2.5; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(6, -150 + i * 22); g.lineTo(14, -150 + i * 22); g.stroke(); } g.restore(); }
    if (pr === 'slideRule') { g.fillStyle = '#f8f0d8'; g.lineWidth = 5; g.beginPath(); g.roundRect(hl[0] - 40, mid[1] - 22, hr[0] - hl[0] + 80, 44, 6); g.fill(); g.stroke(); g.fillStyle = '#e8dcb8'; const off = 30 * Math.sin(t * 2); g.fillRect(hl[0] - 30 + off, mid[1] - 7, hr[0] - hl[0] + 40, 14); g.lineWidth = 2;
      for (let x = hl[0] - 34; x < hr[0] + 38; x += 9) { g.beginPath(); g.moveTo(x, mid[1] - 22); g.lineTo(x, mid[1] - (x % 27 < 9 ? 10 : 15)); g.stroke(); } g.strokeStyle = '#c8202a'; g.lineWidth = 3; g.beginPath(); g.moveTo(mid[0] + off * 0.5, mid[1] - 26); g.lineTo(mid[0] + off * 0.5, mid[1] + 26); g.stroke(); }
    if (pr === 'tape') { g.fillStyle = '#f2c020'; g.lineWidth = 5; g.beginPath(); g.roundRect(hl[0] - 36, hl[1] - 30, 60, 56, 14); g.fill(); g.stroke(); g.fillStyle = '#1a1220'; g.beginPath(); g.arc(hl[0] - 6, hl[1] - 2, 10, 0, 7); g.fill();
      g.strokeStyle = '#f6d24a'; g.lineWidth = 12; g.beginPath(); g.moveTo(hl[0] + 20, hl[1] + 10); g.lineTo(hr[0], hr[1] + 8); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2; for (let u = 0.1; u < 1; u += 0.1) { const x = hl[0] + 20 + (hr[0] - hl[0] - 20) * u, y = hl[1] + 10 + (hr[1] - hl[1] - 2) * u; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y); g.stroke(); } }
    if (pr === 'notebook') { g.save(); g.translate(hl[0] + 30, hl[1] - 20); g.rotate(0.25); g.fillStyle = '#8a3a22'; g.lineWidth = 5; g.beginPath(); g.roundRect(-46, -60, 92, 120, 8); g.fill(); g.stroke(); g.fillStyle = '#fffbea'; g.fillRect(-38, -52, 76, 104); g.strokeStyle = 'rgba(60,90,180,0.6)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-32, -36 + i * 16); g.lineTo(32 - (i % 3) * 10, -36 + i * 16); g.stroke(); } g.restore(); }
    if (pr === 'book') { g.save(); g.translate(mid[0], mid[1] - 46); g.fillStyle = '#2f6a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(-90, -60); g.lineTo(0, -40); g.lineTo(90, -60); g.lineTo(90, 60); g.lineTo(0, 76); g.lineTo(-90, 60); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f2c94a'; g.font = '900 26px Nunito'; g.textAlign = 'center'; g.fillText('MYSTERY', -44, 10); g.fillText('NOVEL', 44, 10); g.restore(); }
    if (pr === 'bucket') { g.save(); g.translate(hl[0], hl[1] + 10); g.fillStyle = '#9aa0aa'; g.lineWidth = 5; g.beginPath(); g.moveTo(-46, 20); g.lineTo(46, 20); g.lineTo(36, 120); g.lineTo(-36, 120); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c8c0b0'; g.beginPath(); g.ellipse(0, 22, 44, 10, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(0, 20, 46, Math.PI, 0); g.stroke(); g.restore();
      g.save(); g.translate(hr[0], hr[1]); g.rotate(Math.atan2(Math.cos(a2r), Math.sin(a2r)) - Math.PI / 2 + 0.4); g.fillStyle = '#8a5a2a'; g.lineWidth = 4; g.beginPath(); g.roundRect(-8, -40, 16, 46, 6); g.fill(); g.stroke(); g.fillStyle = '#c8ccd4'; g.beginPath(); g.moveTo(0, 6); g.lineTo(-30, 70); g.lineTo(30, 70); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    if (pr === 'scissors') { const op = o.snip != null ? o.snip : 0.5; g.save(); g.translate(mid[0], mid[1] - 10); for (const sgn of [-1, 1]) { g.save(); g.rotate(sgn * op * 0.35); g.fillStyle = '#dfe6ee'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -6); g.lineTo(230, -sgn * 6); g.lineTo(230, sgn * 8); g.lineTo(0, 10); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d8241a'; g.beginPath(); g.ellipse(-50, sgn * 30, 34, 22, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-50, sgn * 30, 16, 9, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#f2c94a'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.stroke(); g.restore(); }
    if (pr === 'trumpet') { g.save(); g.translate(200, 390); g.fillStyle = '#f2c24a'; g.lineWidth = 5; g.beginPath(); g.roundRect(0, -10, 150, 20, 8); g.fill(); g.stroke(); g.beginPath(); g.moveTo(150, -10); g.lineTo(200, -40); g.lineTo(200, 40); g.lineTo(150, 10); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c8962a'; for (const x of [50, 70, 90]) { g.fillRect(x, -26, 10, 16); } g.restore(); }
    if (pr === 'drum') { g.save(); g.translate(200, 700); g.fillStyle = '#f6f0e0'; g.lineWidth = 6; g.beginPath(); g.roundRect(-110, -60, 220, 120, 20); g.fill(); g.stroke(); g.strokeStyle = '#c8202a'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-100 + i * 40, -56); g.lineTo(-80 + i * 40, 56); g.stroke(); } g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -60, 110, 22, 0, 0, 7); g.fill(); g.stroke(); g.restore();
      for (const [hd] of hands) { g.strokeStyle = '#8a5a2a'; g.lineWidth = 8; g.beginPath(); g.moveTo(hd[0], hd[1]); g.lineTo(hd[0] + (hd[0] < 200 ? 50 : -50), hd[1] + 60); g.stroke(); } }
    if (pr === 'tuba') { g.save(); g.translate(205, 640); g.fillStyle = '#f0c24a'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 90, 110, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#d8a02a'; g.beginPath(); g.ellipse(0, 0, 50, 64, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#f0c24a'; g.beginPath(); g.moveTo(-40, -90); g.lineTo(-120, -300); g.lineTo(-30, -330); g.lineTo(-10, -100); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5a3a12'; g.beginPath(); g.ellipse(-76, -318, 48, 16, -0.3, 0, 7); g.fill(); g.stroke(); g.restore(); }
    if (pr === 'lunch') { g.save(); g.translate(hr[0], hr[1]); g.fillStyle = '#f2d8a0'; g.lineWidth = 4; g.beginPath(); g.roundRect(-34, -18, 68, 36, 10); g.fill(); g.stroke(); g.fillStyle = '#6ab03a'; g.fillRect(-34, -4, 68, 8); g.restore();
      g.save(); g.translate(200, 800); g.fillStyle = '#5a6a7a'; g.lineWidth = 5; g.beginPath(); g.roundRect(-60, -40, 120, 70, 12); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -40, 34, Math.PI, 0); g.stroke(); g.restore(); }
    if (pr === 'toolbox') { g.save(); g.translate(hl[0], hl[1] + 16); g.fillStyle = '#d8241a'; g.lineWidth = 5; g.beginPath(); g.roundRect(-70, 0, 140, 66, 8); g.fill(); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(-26, 0); g.lineTo(-26, -14); g.lineTo(26, -14); g.lineTo(26, 0); g.stroke(); g.restore(); }
    if (pr === 'hat') { g.save(); g.translate(mid[0], mid[1] - 20); g.fillStyle = this.L.hatColor || '#2fb07a'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 20, 96, 22, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, 14, 72, 52, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    if (pr === 'lantern') { g.save(); g.translate(hr[0], hr[1] + 10); const fl = 0.8 + 0.2 * Math.sin(t * 17) * Math.sin(t * 5.3); const gr = g.createRadialGradient(0, 60, 4, 0, 60, 110); gr.addColorStop(0, `rgba(255,220,120,${0.55 * fl})`); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.fillRect(-120, -60, 240, 240);
      g.fillStyle = '#2a2a30'; g.lineWidth = 4; g.beginPath(); g.roundRect(-30, 16, 60, 18, 4); g.fill(); g.stroke(); g.fillStyle = '#ffe08a'; g.beginPath(); g.roundRect(-24, 34, 48, 58, 10); g.fill(); g.stroke(); g.fillStyle = '#2a2a30'; g.beginPath(); g.roundRect(-30, 92, 60, 14, 4); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 14, 16, Math.PI, 0); g.stroke(); g.restore(); }
    if (pr === 'camera') { g.save(); g.translate(200, 395); g.fillStyle = '#2a2a30'; g.lineWidth = 5; g.beginPath(); g.roundRect(-60, -36, 120, 76, 10); g.fill(); g.stroke(); g.fillStyle = '#6a7a8a'; g.beginPath(); g.arc(0, 6, 24, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#dfe6ee'; g.beginPath(); g.ellipse(50, -70, 34, 30, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(44, -42); g.lineTo(40, -34); g.stroke();
      if (o.flash) { const gr = g.createRadialGradient(50, -70, 10, 50, -70, 160); gr.addColorStop(0, `rgba(255,255,255,${o.flash})`); gr.addColorStop(1, 'rgba(255,255,230,0)'); g.fillStyle = gr; g.fillRect(-150, -230, 400, 320); } g.restore(); }
    if (pr === 'torch') { g.save(); g.translate(hr[0], hr[1]); g.fillStyle = '#c8ccd4'; g.lineWidth = 4; g.beginPath(); g.roundRect(-8, -10, 16, 100, 6); g.fill(); g.stroke(); const fl = 1 + 0.2 * Math.sin(t * 40); g.fillStyle = '#7ad0ff'; g.beginPath(); g.ellipse(0, 108, 8, 22 * fl, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 100, 4, 10, 0, 0, 7); g.fill(); g.restore(); }
    if (pr === 'wrench') { g.save(); g.translate(hr[0], hr[1]); g.rotate(0.4 + 0.3 * Math.sin(t * 6)); g.fillStyle = '#b8bec8'; g.lineWidth = 4; g.beginPath(); g.roundRect(-7, -10, 14, 90, 5); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 90, 18, 0.6, Math.PI * 2 - 0.6 + Math.PI); g.fill(); g.stroke(); g.restore(); }
    if (pr === 'file') { g.strokeStyle = '#5a5a62'; g.lineWidth = 12; g.beginPath(); g.moveTo(hl[0], hl[1]); g.lineTo(hr[0] + 40, hr[1] + 6); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = '#8a5a2a'; g.beginPath(); g.roundRect(hl[0] - 30, hl[1] - 9, 34, 18, 6); g.fill(); }
    if (pr === 'jackhammer') { const j = Math.sin(t * 95) * 4; g.save(); g.translate(mid[0] + j * 0.4, mid[1] + j); g.fillStyle = '#ffcf00'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-60, -10, 120, 24, 10); g.fill(); g.stroke();
      g.fillStyle = '#2a2a32'; g.beginPath(); g.roundRect(-26, 10, 52, 150, 12); g.fill(); g.stroke(); g.fillStyle = '#ff6a00'; g.fillRect(-26, 60, 52, 18); g.fillStyle = '#b8bec8'; g.beginPath(); g.roundRect(-8, 156, 16, 120, 4); g.fill(); g.stroke(); g.restore(); }
    if (pr === 'letter' || pr === 'letter2') { const hp = pr === 'letter' ? hr : mid; g.save(); g.translate(hp[0], hp[1] - (pr === 'letter' ? 40 : 30)); g.rotate(pr === 'letter' ? 0.25 + 0.12 * Math.sin(t * 19) : -0.05); g.fillStyle = '#fffdf4'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-55, -70, 110, 140, 4); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(40,60,160,0.75)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-40, -50 + i * 17); for (let x = -40; x < 30 - (i % 3) * 12; x += 8) g.lineTo(x, -50 + i * 17 + Math.sin(x * 0.7 + i) * 2.5); g.stroke(); } g.fillStyle = '#d8102e'; g.font = '900 20px Nunito'; g.fillText('!!!', 12, 60); g.restore(); }
    if (pr === 'bags') { for (const [hd, , , side] of hands) { g.save(); g.translate(hd[0], hd[1] + 8); g.fillStyle = side < 0 ? '#ffe6a0' : '#ffffff'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, 20); g.lineTo(40, 20); g.lineTo(34, 120); g.lineTo(-34, 120); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 22, 22, Math.PI, 0); g.stroke();
      if (side < 0) { g.fillStyle = '#e8b060'; g.save(); g.rotate(-0.25); g.beginPath(); g.roundRect(-14, -70, 28, 110, 14); g.fill(); g.stroke(); g.restore(); } else { g.fillStyle = '#3ac040'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.ellipse(i * 12, 8, 7, 26, i * 0.3, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#ff4020'; g.beginPath(); g.arc(-18, 30, 12, 0, 7); g.fill(); g.stroke(); } g.restore(); } }
    if (pr === 'sign') { const tx = this.signText || 'MORE LIGHTS!'; g.save(); g.translate(mid[0], mid[1]); g.strokeStyle = '#8a5a2a'; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 40); g.lineTo(0, -110); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#fffbe8'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-150, -250, 300, 150, 10); g.fill(); g.stroke(); g.fillStyle = '#e8102e'; g.font = '900 ' + (tx.length > 10 ? 44 : 54) + 'px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ws = tx.split(' '); if (ws.length > 1 && tx.length > 9) { const h1 = Math.ceil(ws.length / 2); g.fillText(ws.slice(0, h1).join(' '), 0, -200); g.fillText(ws.slice(h1).join(' '), 0, -148); } else g.fillText(tx, 0, -175); g.restore(); }
    if (pr === 'report') { g.save(); g.translate(hl[0] + 20, hl[1] - 40); g.rotate(-0.15); g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-60, -80, 120, 160, 4); g.fill(); g.stroke(); g.fillStyle = '#1a5ad8'; g.fillRect(-40, -10, 22, 60); g.fillStyle = '#00b070'; g.fillRect(-10, -40, 22, 90); g.fillStyle = '#e8102e'; g.fillRect(20, 20, 22, 30); g.restore(); }
    if (pr === 'cane') { g.save(); g.strokeStyle = '#7a4a22'; g.lineWidth = 10; g.beginPath(); g.moveTo(hr[0], hr[1]); g.lineTo(hr[0] + 10, 930); g.stroke(); g.beginPath(); g.arc(hr[0] - 14, hr[1] - 4, 16, -0.3, Math.PI * 1.1, true); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2; g.restore(); }
    if (pr === 'fold') { const skin = this.L.skin || '#fbf6ee'; g.save(); g.translate(mid[0], mid[1] - 6); g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-46 + i * 23, -42 + (i % 2) * 6, 20, 70, 10); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(0, 10, 58, 38, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-38 + i * 23, 0); g.lineTo(-34 + i * 23, 36); g.stroke(); } g.restore(); }
    g.restore(); }
  crayon(g, x, y, w, h, base, dens = 1) {   // waxy diagonal hatching, re-seeded at 8 fps
    const r = this.hr; g.save(); g.lineCap = 'round';
    const n = Math.floor(70 * dens * (globalThis.HATCH ?? 1));   // HATCH: thumbnails only
    for (let i = 0; i < n; i++) { const px = x + r() * w, py = y + r() * h, len = 18 + r() * 40, a = -0.9 + r() * 0.25;
      g.strokeStyle = r() < 0.55 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.13)'; g.lineWidth = 2 + r() * 3.5;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); g.stroke(); }
    g.restore();
  }
  drawChair(g, cx, t, o) {
    g.save(); g.strokeStyle = INK; g.lineWidth = 6;
    for (const k of [-1, 1]) { const wx = cx + k * 96, wy = 860; g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(wx, wy, 82, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c9ccd6'; g.beginPath(); g.arc(wx, wy, 62, 0, 7); g.fill(); g.stroke();
      const rr = (o.wheelRot || 0); g.strokeStyle = '#6a6e7a'; g.lineWidth = 3; for (let s = 0; s < 6; s++) { const a = rr + s * Math.PI / 3; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + Math.cos(a) * 60, wy + Math.sin(a) * 60); g.stroke(); }
      g.fillStyle = '#e8eaf0'; g.beginPath(); g.arc(wx, wy, 10, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
    g.fillStyle = '#2f6ae8'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(cx - 100, 750, 200, 40, 10); g.fill(); g.stroke();
    g.strokeStyle = '#9aa0ae'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - 84, 760); g.lineTo(cx - 84, 600); g.moveTo(cx + 84, 760); g.lineTo(cx + 84, 600); g.stroke();
    // legs seated: knees toward viewer
    g.strokeStyle = this.L.trouser; g.lineWidth = 16; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(cx + k * 30, 780); g.lineTo(cx + k * 40, 830); g.lineTo(cx + k * 40, 905); g.stroke(); g.fillStyle = '#231a1e'; g.beginPath(); g.ellipse(cx + k * 48, 912, 24, 10, 0, 0, 7); g.fill(); }
    g.restore();
  }
  drawHand(g, hd, a2, hand, side, t, st) {
    if (hand === 'none') return; const skin = this.L.skin || '#fbf6ee'; g.save(); g.translate(hd[0], hd[1]); const dir = Math.atan2(Math.cos(a2), Math.sin(a2)); // direction along forearm
    g.rotate(dir); g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 4;
    const thumb = () => { g.beginPath(); g.ellipse(2, -side * 12, 10, 6, -side * 0.5, 0, 7); g.fill(); g.stroke(); };
    if (hand === 'point') { g.beginPath(); g.roundRect(-4, -5, 40, 11, 5); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); g.stroke(); thumb(); }
    else if (hand === 'two') { g.save(); g.rotate(-side * 0.18); g.beginPath(); g.roundRect(-4, -14, 42, 11, 5); g.fill(); g.stroke(); g.rotate(side * 0.36); g.beginPath(); g.roundRect(-4, 3, 42, 11, 5); g.fill(); g.stroke(); g.restore(); g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); g.stroke(); thumb(); }
    else if (hand === 'fist' || hand === 'grip') { g.beginPath(); g.roundRect(-14, -15, 28, 30, 10); g.fill(); g.stroke(); g.lineWidth = 2; for (const y of [-6, 3]) { g.beginPath(); g.moveTo(2, y); g.lineTo(13, y); g.stroke(); } }
    else if (hand === 'palm') { g.beginPath(); g.ellipse(6, 0, 18, 16, 0, 0, 7); g.fill(); g.stroke(); for (let k = -1.5; k <= 1.5; k++) { g.beginPath(); g.ellipse(24, k * 8, 9, 4.5, 0, 0, 7); g.fill(); g.stroke(); } thumb(); }
    else if (hand === 'pencil') { g.strokeStyle = '#f2c020'; g.lineWidth = 7; g.beginPath(); g.moveTo(-10, -26); g.lineTo(30, 18); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = skin; g.lineWidth = 4; g.beginPath(); g.roundRect(-13, -14, 26, 28, 10); g.fill(); g.stroke(); }
    else if (hand === 'cigar') { g.beginPath(); g.roundRect(-14, -15, 28, 30, 10); g.fill(); g.stroke(); }
    else { g.beginPath(); g.ellipse(4, 0, 16, 14, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(17, 0, 8, 12, 0, 0, 7); g.fill(); g.stroke(); thumb(); }
    g.restore();
  }
  drawHead(g, t, st, sp, F, o) {
    const L = this.L, hy = -102, rx = 112, ry = 104; const turn = clamp(st.turn, -1, 1), fx = turn * 26;
    const skin = L.skin || '#fbf6ee';
    if (o.back) { g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(0, hy, rx, ry, 0, 0, 7); g.fill(); g.stroke(); const hc = L.chops || L.hair || L.brows || '#6a4a2a';
      g.fillStyle = hc; g.beginPath(); g.ellipse(0, hy - 6, rx - 4, ry - 10, 0, Math.PI * 0.95, Math.PI * 2.05); g.lineTo(rx - 20, hy + 40); g.quadraticCurveTo(0, hy + 70, -rx + 20, hy + 40); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke();
      for (const k of [-1, 1]) { g.fillStyle = skin; g.beginPath(); g.ellipse(k * (rx - 2), hy + 10, 16, 24, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); }
      this.drawHat(g, hy, ry, 0, 0); return; }
    // back hair / chops behind head
    if (L.hat === 'bun') { g.fillStyle = L.hair; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(-turn * 30, hy - ry - 10, 42, 0, 7); g.fill(); g.stroke(); }
    const gr = g.createRadialGradient(-44 + fx * 0.3, hy - 50, 8, 0, hy, 130); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, skin); gr.addColorStop(1, shade(skin, -0.12));
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, hy, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    g.save(); g.beginPath(); g.ellipse(0, hy, rx, ry, 0, 0, 7); g.clip(); this.crayon(g, -rx, hy - ry, rx * 2, ry * 2, skin, 0.35);
    if (L.soot) { g.fillStyle = 'rgba(40,30,30,0.28)'; g.beginPath(); g.ellipse(50, hy + 40, 40, 22, 0.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(-60, hy - 10, 22, 14, 0, 0, 7); g.fill(); }
    g.restore();
    if (L.bald) { g.fillStyle = L.hair || '#ddd'; g.strokeStyle = INK; g.lineWidth = 4; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * (rx - 4), hy - 44); g.quadraticCurveTo(k * (rx + 16), hy - 8, k * (rx - 2), hy + 26); g.quadraticCurveTo(k * (rx - 22), hy - 6, k * (rx - 16), hy - 40); g.closePath(); g.fill(); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 7; g.beginPath(); g.arc(-30, hy - 62, 26, Math.PI * 1.1, Math.PI * 1.45); g.stroke(); }
    else if (L.hair && L.hat !== 'bun') { g.fillStyle = L.hair; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(0, hy, rx + 2, ry + 2, 0, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(30 + fx, hy - 52, -rx + 8, hy - 18); g.closePath(); g.fill(); g.stroke(); }
    if (L.hat === 'bun') { g.fillStyle = L.hair; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(0, hy, rx + 2, ry + 2, 0, Math.PI * 1.04, Math.PI * 1.96); g.quadraticCurveTo(fx, hy - 40, -rx + 6, hy - 24); g.closePath(); g.fill(); g.stroke(); }
    if (L.chops) { g.fillStyle = L.chops; g.strokeStyle = INK; g.lineWidth = 4; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * (rx - 6), hy - 20); g.quadraticCurveTo(k * (rx + 12), hy + 40, k * (rx - 40), hy + 78); g.quadraticCurveTo(k * (rx - 30), hy + 20, k * (rx - 24), hy - 10); g.closePath(); g.fill(); g.stroke(); } }
    // face features
    const sacc = this.saccades.reduce((a, s) => s[0] <= t ? s : a, this.saccades[0]);
    const gx = clamp((st.look[0] || 0) * 8 + sacc[1], -9, 9) + turn * 5, gy = clamp((st.look[1] || 0) * 6 + sacc[2], -7, 7);
    let blink = 0; for (const b of this.blinks) { if (b > t) break; const u = (t - b) / 0.14; if (u < 1) blink = Math.sin(u * Math.PI); }
    const ey = hy + 6, ex = 40;
    const lid = clamp(Math.max(F.lid, blink), -0.2, 1);
    for (const k of [-1, 1]) {
      const x = fx + k * ex * (1 - Math.abs(turn) * 0.15 * (k === Math.sign(turn) ? -1 : 1)), sx = (k === -Math.sign(turn) ? 1 - Math.abs(turn) * 0.25 : 1);
      const erx = 17 * sx, ery = 21 + Math.max(0, -F.lid) * 10;
      if (F.squeeze) { g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 16 * k, ey - 12); g.lineTo(x + 12 * k, ey + 1); g.lineTo(x - 16 * k, ey + 13); g.stroke(); continue; }   // eyes squeezed shut (> <): straining
      if (F.closed && F.lid > 0.7) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 17, ey + 2); g.quadraticCurveTo(x, ey + 13, x + 17, ey + 2); g.stroke(); g.lineWidth = 3; for (const d of [-10, 0, 10]) { g.beginPath(); g.moveTo(x + d, ey + 8 + (d ? 0 : 1)); g.lineTo(x + d * 1.3, ey + 15); g.stroke(); } continue; }
      if (F.arc && blink < 0.5) { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(x, ey + 10, 15, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); continue; }
      g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 4.5; g.beginPath(); g.ellipse(x, ey, erx, ery, 0, 0, 7); g.fill();
      g.save(); g.beginPath(); g.ellipse(x, ey, erx, ery, 0, 0, 7); g.clip();
      const pr = 9 * F.pup; g.fillStyle = INK; g.beginPath(); g.ellipse(x + gx, ey + gy + 2, pr * sx, pr * 1.1, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + gx - 3, ey + gy - 3, 2.8, 0, 7); g.fill();
      // upper lid
      const ly = ey - ery + lid * ery * 2 * (F.asym && k > 0 ? 0.6 : 1); g.fillStyle = skin; g.beginPath(); g.rect(x - 30, ey - 40, 60, ly - (ey - 40)); g.fill();
      g.strokeStyle = INK; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x - erx - 2, ly + 2); g.quadraticCurveTo(x, ly - 4, x + erx + 2, ly + 2); g.stroke();
      if (F.low > 0) { const lo = ey + ery - F.low * ery; g.fillStyle = skin; g.beginPath(); g.rect(x - 30, lo, 60, 40); g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - erx, lo + 3); g.quadraticCurveTo(x, lo - 5, x + erx, lo + 3); g.stroke(); }
      g.restore(); g.strokeStyle = INK; g.lineWidth = 4.5; g.beginPath(); g.ellipse(x, ey, erx, ery, 0, 0, 7); g.stroke();
      // brows
      const bh = F.brow[0] + (sp && sp.lip ? 9 * (sp.e || 0) : sp && sp.stress ? 6 * Math.sin(sp.u * Math.PI) : 0), ang = F.brow[1] * D * (F.asym && k > 0 ? -0.6 : 1);
      g.strokeStyle = L.brows || INK; g.lineWidth = L.browW || 8; g.save(); g.translate(x, ey - 36 - bh); g.rotate(-k * ang); g.beginPath(); g.moveTo(-18, 2); g.quadraticCurveTo(0, -6, 18, 2); g.stroke(); if (L.brows) { g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); } g.restore();
    }
    if (L.specs) { g.strokeStyle = '#3a2a1e'; g.lineWidth = 4; for (const k of [-1, 1]) { g.beginPath(); g.arc(fx + k * ex, ey, 26, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(fx - 14, ey - 2); g.quadraticCurveTo(fx, ey - 8, fx + 14, ey - 2); g.stroke();
      g.fillStyle = 'rgba(200,230,255,0.25)'; for (const k of [-1, 1]) { g.beginPath(); g.arc(fx + k * ex, ey, 24, 0, 7); g.fill(); } }
    if (L.cheeks || F.mouth === 'grin') { g.fillStyle = 'rgba(255,110,130,0.4)'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(fx + k * 70, hy + 46, 18, 10, 0, 0, 7); g.fill(); } }
    if (L.freckles) { g.fillStyle = '#c98a5a'; for (const [a, b] of [[-66, 40], [-54, 50], [-74, 54], [66, 40], [54, 50], [74, 54]]) { g.beginPath(); g.arc(fx + a, hy + b, 3.2, 0, 7); g.fill(); } }
    // nose (small, gives a human read of turn)
    g.strokeStyle = shade(skin, -0.35); g.lineWidth = 4; g.beginPath(); g.moveTo(fx + 4 + turn * 6, ey + 18); g.quadraticCurveTo(fx + 12 + turn * 10, ey + 34, fx + 2 + turn * 4, ey + 40); g.stroke();
    // mouth: speech visemes override
    const my = hy + 68; let m = F.mouth; let open = 0;
    const emo = /smile|grin|smirk|laugh/.test(F.mouth) ? 1 : /frown|shout|grimace|wobble/.test(F.mouth) ? -1 : 0;
    if (sp && !sp.rest) { m = 'V' + sp.vis; open = sp.open; }
    g.strokeStyle = INK; g.lineWidth = 6; const mx = fx;
    const dark = '#5a1424', tongue = '#ff7f8f';
    const openMouth = (w, h, teeth = true) => { g.fillStyle = dark; g.beginPath(); g.ellipse(mx, my, w, h, 0, 0, 7); g.fill(); g.save(); g.clip();
      if (teeth) { g.fillStyle = '#fff'; g.fillRect(mx - w, my - h, w * 2, Math.min(9, h * 0.45)); } g.fillStyle = tongue; g.beginPath(); g.ellipse(mx, my + h * 0.7, w * 0.6, h * 0.45, 0, 0, 7); g.fill(); g.restore();
      g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(mx, my, w, h, 0, 0, 7); g.stroke(); };
    const talk = (w, h, tongueUp = false) => { const k = emo; const c0 = my - 2 - 6 * k, top = my - 4 - h * 0.35 - 2 * Math.max(0, k), bot = my + h * 1.25 - 3 * k;
      const path = () => { g.beginPath(); g.moveTo(mx - w, c0); g.quadraticCurveTo(mx, top - h * 0.3, mx + w, c0); g.quadraticCurveTo(mx + w * 0.55, bot, mx, bot); g.quadraticCurveTo(mx - w * 0.55, bot, mx - w, c0); g.closePath(); };
      path(); g.fillStyle = dark; g.fill(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(mx - w, top - h, w * 2, h * 0.55 + Math.min(9, h * 0.5)); g.fillStyle = tongue; g.beginPath(); if (tongueUp) g.ellipse(mx, top + h * 0.25, w * 0.45, h * 0.35, 0, 0, 7); else g.ellipse(mx, bot - h * 0.2, w * 0.62, h * 0.5, 0, 0, 7); g.fill(); g.restore();
      path(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); };
    switch (m) {
      case 'shout': { const w = 30, h = 24 + 4 * Math.sin(t * 17); g.fillStyle = dark; g.beginPath(); g.moveTo(mx - w, my - 6); g.lineTo(mx + w, my - 6); g.quadraticCurveTo(mx + w * 0.9, my + h, mx, my + h + 4); g.quadraticCurveTo(mx - w * 0.9, my + h, mx - w, my - 6); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(mx - w, my - 8, w * 2, 10); g.fillStyle = tongue; g.beginPath(); g.ellipse(mx, my + h, 18, 9, 0, 0, 7); g.fill(); g.restore(); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(mx - w, my - 6); g.lineTo(mx + w, my - 6); g.quadraticCurveTo(mx + w * 0.9, my + h, mx, my + h + 4); g.quadraticCurveTo(mx - w * 0.9, my + h, mx - w, my - 6); g.closePath(); g.stroke(); break; }
      case 'smile': g.beginPath(); g.moveTo(mx - 26, my - 6); g.quadraticCurveTo(mx, my + 16, mx + 26, my - 6); g.stroke(); break;
      case 'grin': { g.fillStyle = dark; g.beginPath(); g.moveTo(mx - 40, my - 10); g.quadraticCurveTo(mx, my + 50, mx + 40, my - 10); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(mx - 40, my - 12, 80, 12); g.fillStyle = tongue; g.beginPath(); g.ellipse(mx, my + 26, 18, 9, 0, 0, 7); g.fill(); g.restore(); g.beginPath(); g.moveTo(mx - 40, my - 10); g.quadraticCurveTo(mx, my + 50, mx + 40, my - 10); g.closePath(); g.stroke(); break; }
      case 'frown': g.beginPath(); g.moveTo(mx - 24, my + 10); g.quadraticCurveTo(mx, my - 8, mx + 24, my + 10); g.stroke(); break;
      case 'smirk': g.beginPath(); g.moveTo(mx - 22, my + 2); g.quadraticCurveTo(mx + 6, my + 8, mx + 28, my - 12); g.stroke(); break;
      case 'smirkL': g.beginPath(); g.moveTo(mx + 22, my + 2); g.quadraticCurveTo(mx - 6, my + 8, mx - 28, my - 8); g.stroke(); break;
      case 'grimace': { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(mx - 30, my - 10, 60, 22, 8); g.fill(); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.moveTo(mx - 30, my + 1); g.lineTo(mx + 30, my + 1); for (let k = -18; k <= 18; k += 12) { g.moveTo(mx + k, my - 10); g.lineTo(mx + k, my + 12); } g.stroke(); break; }
      case 'shock': openMouth(19, 28); break;
      case 'O': openMouth(13, 16, false); break;
      case 'laugh': openMouth(34, 24 + 6 * Math.abs(Math.sin(t * 24))); break;
      case 'wobble': g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(mx - 24 + i * 8, my + 2 + (i % 2 ? 5 : -5)); g.stroke(); break;
      case 'VA': talk(23, 8 + 18 * open); break;
      case 'VE': talk(27, 5 + 10 * open); break;
      case 'VO': openMouth(14, 9 + 11 * open, false); break;
      case 'VU': openMouth(9, 6 + 5 * open, false); break;
      case 'VC': talk(19, 4 + 11 * open); break;
      case 'VL': talk(20, 6 + 11 * open, true); break;
      case 'VF': g.fillStyle = '#fff'; g.beginPath(); g.roundRect(mx - 18, my - 8, 36, 10, 4); g.fill(); g.stroke(); g.beginPath(); g.moveTo(mx - 22, my + 6); g.quadraticCurveTo(mx, my + 12, mx + 22, my + 6); g.stroke(); break;
      case 'VM': g.beginPath(); g.moveTo(mx - 21, my - 3 * emo); g.quadraticCurveTo(mx, my + 4, mx + 21, my - 3 * emo); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(mx - 10, my + 7); g.quadraticCurveTo(mx, my + 10, mx + 10, my + 7); g.stroke(); break;
      default: g.beginPath(); g.moveTo(mx - 18, my + 2); g.lineTo(mx + 18, my + 2); g.stroke();
    }
    if (L.walrus) { g.fillStyle = L.walrus; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(mx, my - 26);
      for (const k of [1, -1]) { } g.bezierCurveTo(mx - 30, my - 34, mx - 72, my - 14, mx - 70, my + 18); g.bezierCurveTo(mx - 52, my + 2, mx - 30, my - 4, mx, my - 8); g.bezierCurveTo(mx + 30, my - 4, mx + 52, my + 2, mx + 70, my + 18); g.bezierCurveTo(mx + 72, my - 14, mx + 30, my - 34, mx, my - 26); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(140,130,120,0.6)'; g.lineWidth = 2; for (let k = -50; k <= 50; k += 12) { g.beginPath(); g.moveTo(mx + k * 0.6, my - 20); g.lineTo(mx + k, my + 4); g.stroke(); } }
    if (L.tash) { g.fillStyle = L.tash; g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(mx, my - 22); g.bezierCurveTo(mx - 24, my - 30, mx - 50, my - 16, mx - 52, my - 4); g.bezierCurveTo(mx - 34, my - 12, mx - 16, my - 10, mx, my - 12); g.bezierCurveTo(mx + 16, my - 10, mx + 34, my - 12, mx + 52, my - 4); g.bezierCurveTo(mx + 50, my - 16, mx + 24, my - 30, mx, my - 22); g.fill(); g.stroke(); }
    if (st.cigar && st.cigar !== 'drop') { this.drawCigar(g, mx + 30, my + 4, t); }
    if (F.vein) { g.strokeStyle = '#e8343a'; g.lineWidth = 5; const vx = fx + 62, vy = hy - 56; g.beginPath(); for (const [a, b] of [[-1, -1], [1, 1]]) { g.moveTo(vx + a * 4, vy + b * 4); g.quadraticCurveTo(vx + a * 12, vy + b * 2, vx + a * 16, vy + b * 14); } g.moveTo(vx + 4, vy - 4); g.quadraticCurveTo(vx + 14, vy - 10, vx + 18, vy - 18); g.moveTo(vx - 4, vy + 4); g.quadraticCurveTo(vx - 14, vy + 10, vx - 18, vy + 18); g.stroke(); }
    if (F.sweat) { const u = (t * 0.7 + this.seed * 0.3) % 1; g.fillStyle = '#9ad8ff'; g.strokeStyle = INK; g.lineWidth = 3; for (const [sx2, d] of [[-rx + 14, 0], [rx - 22, 0.5]]) { const uu = (u + d) % 1; g.beginPath(); const yy = hy - 40 + uu * 60; g.moveTo(sx2, yy - 14); g.quadraticCurveTo(sx2 + 12, yy + 6, sx2, yy + 8); g.quadraticCurveTo(sx2 - 12, yy + 6, sx2, yy - 14); g.fill(); g.stroke(); } }
    // hats on top
    this.drawHat(g, hy, ry, fx, turn);
    if (L.pencil) { g.save(); g.translate(rx - 18, hy - 30); g.rotate(-0.9); g.fillStyle = '#f2c020'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.rect(-6, -40, 12, 70); g.fill(); g.stroke(); g.fillStyle = '#f0b090'; g.beginPath(); g.moveTo(-6, 30); g.lineTo(6, 30); g.lineTo(0, 46); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  }
  drawCigar(g, x, y, t) {
    g.save(); g.translate(x, y); g.rotate(0.25); g.fillStyle = '#7a4a22'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(0, -7, 56, 14, 6); g.fill(); g.stroke();
    g.fillStyle = '#e8463c'; g.beginPath(); g.roundRect(50, -7, 8, 14, 3); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(14, -7, 8, 14); g.restore();
    g.strokeStyle = 'rgba(220,220,230,0.8)'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 12; i++) g.lineTo(x + 62 + Math.sin(t * 3 + i * 0.7) * 8, y - 2 - i * 10); g.stroke();
  }
  drawHat(g, hy, ry, fx, turn) {
    const L = this.L; g.strokeStyle = INK; g.lineWidth = 6; const top = hy - ry;
    if (L.hat === 'bowler') { g.fillStyle = L.hatColor; g.beginPath(); g.ellipse(fx * 0.3, top + 18, 136, 20, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-92 + fx * 0.3, top + 16); g.bezierCurveTo(-96, top - 96, 96, top - 96, 92 + fx * 0.3, top + 16); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#8a1e2a'; g.fillRect(-90 + fx * 0.3, top - 2, 180, 14); g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(-40, top - 40, 14, 26, -0.4, 0, 7); g.fill(); }
    if (L.hat === 'flatcap') { g.fillStyle = L.hatColor; g.beginPath(); g.ellipse(fx * 0.4, top + 30, 120, 52, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(40 + fx * 0.8, top + 36, 84, 18, 0.06, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = shade(L.hatColor, -0.3); g.lineWidth = 3; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 30, top - 16); g.lineTo(k * 36, top + 26); g.stroke(); } this.crayon(g, -120, top - 20, 240, 60, L.hatColor, 0.3); }
    if (L.hat === 'engcap') { g.fillStyle = L.hatColor; g.beginPath(); g.ellipse(fx * 0.4, top + 30, 116, 62, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#e8eef8'; g.lineWidth = 4; for (let k = -90; k <= 90; k += 18) { g.beginPath(); g.moveTo(k * 0.9 + fx * 0.4, top - 26); g.lineTo(k + fx * 0.4, top + 28); g.stroke(); }
      g.fillStyle = shade(L.hatColor, -0.3); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(fx * 0.9, top + 34, 96, 14, 0, 0, Math.PI); g.fill(); g.stroke(); }
    if (L.hat === 'hardhat') { const c = L.hatColor; g.fillStyle = c; g.beginPath(); g.ellipse(fx * 0.3, top + 30, 140, 22, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-104 + fx * 0.3, top + 26); g.bezierCurveTo(-110, top - 92, 110, top - 92, 104 + fx * 0.3, top + 26); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = shade(c, -0.25); g.lineWidth = 8; g.beginPath(); g.moveTo(fx * 0.3, top - 46); g.lineTo(fx * 0.3, top + 22); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-46, top - 26, 14, 26, -0.5, 0, 7); g.fill(); this.crayon(g, -110, top - 70, 220, 100, c, 0.3); }
    if (L.hat === 'peaked') { const c = L.hatColor; g.fillStyle = c; g.beginPath(); g.roundRect(-96 + fx * 0.3, top - 40, 192, 70, 26); g.fill(); g.stroke(); g.fillStyle = '#1a1a22'; g.beginPath(); g.ellipse(fx * 0.8, top + 32, 100, 18, 0, 0, Math.PI); g.fill(); g.stroke(); g.fillStyle = '#f2c94a'; g.beginPath(); g.arc(fx * 0.5, top - 6, 16, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); }
    if (L.hat === 'stetson') { const c = L.hatColor; g.fillStyle = c; g.beginPath(); g.moveTo(-230 + fx * 0.3, top + 6); g.quadraticCurveTo(-250, top - 40, -200, top - 30); g.quadraticCurveTo(0, top + 10, 200, top - 30); g.quadraticCurveTo(250, top - 40, 230 + fx * 0.3, top + 6); g.quadraticCurveTo(0, top + 54, -230 + fx * 0.3, top + 6); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-110, top - 4); g.bezierCurveTo(-130, top - 190, -40, top - 170, 0, top - 140); g.bezierCurveTo(40, top - 170, 130, top - 190, 110, top - 4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#8a5a2a'; g.fillRect(-110, top - 34, 220, 26); g.strokeRect(-110, top - 34, 220, 26); this.crayon(g, -230, top - 190, 460, 240, c, 0.4); }
    if (L.hat === 'shako') { const c = L.hatColor; g.fillStyle = c; g.beginPath(); g.moveTo(-84, top + 20); g.lineTo(-74, top - 140); g.lineTo(74, top - 140); g.lineTo(84, top + 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1a1a22'; g.beginPath(); g.ellipse(fx * 0.6, top + 26, 96, 16, 0, 0, Math.PI); g.fill(); g.stroke(); g.fillStyle = '#f2c94a'; g.beginPath(); g.moveTo(0, top - 100); g.lineTo(22, top - 56); g.lineTo(0, top - 30); g.lineTo(-22, top - 56); g.closePath(); g.fill(); g.lineWidth = 3; g.stroke();
      g.fillStyle = '#d8241a'; g.beginPath(); g.ellipse(0, top - 182, 24, 50, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#c8962a'; g.fillRect(-82, top + 4, 164, 12); }
    if (L.hat === 'fedora') { const c = L.hatColor; g.fillStyle = c; g.beginPath(); g.ellipse(fx * 0.3, top + 20, 150, 26, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-90, top + 16); g.bezierCurveTo(-100, top - 80, -30, top - 70, 0, top - 52); g.bezierCurveTo(30, top - 70, 100, top - 80, 90, top + 16); g.closePath(); g.fill(); g.stroke(); g.fillStyle = shade(c, -0.4); g.fillRect(-90, top - 8, 180, 18); }
    if (L.hat === 'helmet') { const c = L.hatColor; g.fillStyle = c; g.beginPath(); g.moveTo(-112 + fx * 0.3, top + 30); g.bezierCurveTo(-118, top - 84, 118, top - 84, 112 + fx * 0.3, top + 30); g.quadraticCurveTo(0, top + 14, -112 + fx * 0.3, top + 30); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#1a1220'; for (const x of [-50, 0, 50]) { g.beginPath(); g.ellipse(x + fx * 0.3, top - 24, 12, 22, x * 0.006, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-62, top - 10, 12, 20, -0.6, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 96, top + 30); g.lineTo(k * 60, hy + 70); g.stroke(); } }
    if (L.hat === 'cap') { g.fillStyle = L.hatColor; g.beginPath(); g.ellipse(fx * 0.4, top + 28, 114, 50, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(46 + fx, top + 32, 80, 14, 0.05, 0, 7); g.fill(); g.stroke(); }
  }
}
function blendPose(a, b, u) { if (u >= 1) return b; const o = { ...b }; for (const k of ['L', 'R', 'LL', 'RL']) o[k] = [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u)];
  if (u < 0.5) { o.hL = a.hL; o.hR = a.hR; o.prop = a.prop; o.circ = a.circ; o.wave = a.wave; o.slide = a.slide; } return o; }
function blendFace(a, b, u) { if (u >= 1) return b; const o = { ...b }; o.lid = lerp(a.lid, b.lid, u); o.low = lerp(a.low, b.low, u); o.pup = lerp(a.pup, b.pup, u); o.brow = [lerp(a.brow[0], b.brow[0], u), lerp(a.brow[1], b.brow[1], u)];
  if (u < 0.4) { o.mouth = a.mouth; o.vein = a.vein; o.sweat = a.sweat; o.arc = a.arc; o.asym = a.asym; } return o; }
