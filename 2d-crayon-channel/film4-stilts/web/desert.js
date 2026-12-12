// THE DESERT TOWN ON STILTS - one connected world (metres, +y up). Valley runs north (-z, mountains) to south (+z).
// The dry riverbed winds through the middle of the town; stilt houses stand on both banks; the merchant's palace sits in the bed.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { scene } from '/web/world.js';
import { Kit, V } from '/web/kit.js';

const lin = h => new THREE.Color(h);
const rng = (s => () => (s = (s * 16807) % 2147483647) / 2147483647);
const R = rng(4242);
// ---------------------------------------------------------------- materials (matte, deep desert palette)
const matte = (c, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o }); return m; };
const inked = (c, o = {}) => { const m = matte(c, o); m.userData.ink = true; return m; };
export const M = {
  wood: inked('#7a4f2e'), woodD: inked('#5a3820'), woodL: inked('#a8743e'), plank: inked('#9a6a3c'), rope: inked('#c8a868'),
  adobe: [inked('#c97a44'), inked('#d8a060'), inked('#b8603a'), inked('#e0b27a'), inked('#c4704e'), inked('#d08a5a'), inked('#cf8f7a'), inked('#8fb0c0'), inked('#e2c49a')],
  trim: inked('#f0dcb4'), roofEdge: inked('#b87444'),
  door: [inked('#2a5aa8'), inked('#1f8a8a'), inked('#c8302a'), inked('#2f8a5a'), inked('#e0a020'), inked('#6a3a8a')],
  win: matte('#2a1c22', { roughness: 1 }), winGlow: new THREE.MeshStandardMaterial({ color: '#2a1c22', emissive: '#ffb050', emissiveIntensity: 0, roughness: 1 }),
  cloth: [inked('#c8302a'), inked('#e0a020'), inked('#1f8a8a'), inked('#2a5aa8'), inked('#8a2438')],
  stone: inked('#c9a27a'), stoneD: inked('#a07850'), carve: inked('#d8b88e'),
  marble: inked('#e4b486', { roughness: 0.75 }), marbleR: inked('#2f8f96', { roughness: 0.7 }), gold: inked('#d8a028', { roughness: 0.55, metalness: 0.3 }),
  green: inked('#3f8a3a'), greenD: inked('#2f6a32'), palm: inked('#4a8a3a'), trunk: inked('#8a6038'), pot: inked('#b8582e'),
  goat: inked('#ece2d2'), goatD: inked('#5a4030'), horn: inked('#d8c8a8'), hen: inked('#f2ece0'), henR: inked('#c8302a'), henY: inked('#e8b030'),
  camel: inked('#b8834e'), camelD: inked('#8e5f34'), saddle: inked('#a8283a'), saddleS: inked('#5a3220'), bagA: inked('#7a4a2c'), bagB: inked('#3a5a7a'),
  water: inked('#6aa0c8', { roughness: 0.35 }), dark: matte('#2a2028'),
};
M.win.userData.ink = false;
// ---------------------------------------------------------------- the river (centreline, half-width, bed depth)
export const cx = z => 16 * Math.sin((z + 40) / 85) + 5 * Math.sin(z / 37) - (z < -120 ? 38 * Math.pow(Math.min(1, (-120 - z) / 160), 1.6) : 0);
export const halfW = z => 17 + 3 * Math.sin(z / 53) + (z < -200 ? 6 : 0);
export const BED = -1.1;                              // riverbed level below the banks
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const noise2 = (x, z) => Math.sin(x * 0.013 + 1.7) * Math.cos(z * 0.011 - 0.4) * 0.5 + Math.sin(x * 0.031 + z * 0.027) * 0.3 + Math.sin(x * 0.071 - z * 0.059 + 2.1) * 0.2;
/** distance from the river centre, in half-widths (0 = centre, 1 = bank toe) */
export const riverU = (x, z) => Math.abs(x - cx(z)) / halfW(z);
export function ground(x, z) {
  const u = riverU(x, z);
  const bank = sstep(0.95, 1.1, u);                   // 0 in the bed, 1 on the bank (a short, cut bank)
  let h = BED * (1 - bank);
  const dunes = noise2(x, z) * 1.6 + 0.5 * Math.sin(x * 0.05) * Math.sin(z * 0.043);
  h += bank * (0.35 * dunes + 0.18 * (u - 1.2) * sstep(1.2, 3.0, u));   // banks rise gently away from the bed
  // the bend: two rocky hills shoulder the bed between z -150 and -320 (the flood "comes around the bend")
  const hill = (hx, hz, r, a) => a * Math.exp(-((x - hx) ** 2 + (z - hz) ** 2) / (r * r));
  h += bank * (hill(cx(-210) + 70, -205, 55, 26) + hill(cx(-260) - 75, -275, 60, 30) + hill(cx(-330) + 60, -350, 70, 34));
  // valley walls rise toward the mountains in the north and the far sides
  h += bank * 0.55 * Math.max(0, -z - 380) * 0.12 + bank * Math.max(0, Math.abs(x - cx(z)) - 260) * 0.05;
  // town flats (houses stand level): flatten the banks inside the town
  const town = sstep(140, 100, Math.abs(z - 5)) * sstep(170, 120, Math.abs(x - cx(z)));
  h = h * (1 - 0.75 * town * bank) + town * bank * 0.0;
  return h;
}
// ---------------------------------------------------------------- terrain (detailed core + coarse far ring)
function terrainMesh(size, seg, cxo, czo, drop) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  const sand = lin('#c98a4c'), sandD = lin('#b0703c'), bed = lin('#c99c68'), bedD = lin('#a97e50'), rock = lin('#9a5a36'), bankA = lin('#a8623a'), bankB = lin('#c88a56');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + cxo, z = p.getZ(i) + czo; let y = ground(x, z);
    if (drop && Math.abs(x) < 296 && Math.abs(z - 20) < 296) y -= 3;
    p.setXYZ(i, x, y, z);
    const u = riverU(x, z), bank = sstep(0.97, 1.12, u), n = noise2(x * 2.3, z * 2.3);
    c.copy(bed).lerp(bedD, 0.35 + 0.25 * Math.sin((x - cx(z)) * 1.7) * Math.sin(z * 0.21) + 0.25 * n);   // ripple bands along the bed
    const s = sand.clone().lerp(sandD, 0.45 + 0.35 * n); c.lerp(s, bank);
    const cut = sstep(0.93, 1.0, u) * (1 - sstep(1.06, 1.14, u)); if (cut > 0) c.lerp((Math.sin(y * 9) > 0 ? bankA : bankB), cut * 0.85);   // the cut bank shows layered red strata
    if (y > 8) c.lerp(rock, sstep(8, 30, y) * 0.7);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0 }));
  m.receiveShadow = true; m.userData.outlineParameters = { visible: false }; return m;
}
export const GRP = { world: new THREE.Group(), town: new THREE.Group(), palace: new THREE.Group(), newTown: new THREE.Group(), palace2: new THREE.Group(), mud: new THREE.Group(), gateLine2: null };
scene.add(GRP.world); GRP.world.add(GRP.town, GRP.palace, GRP.newTown, GRP.palace2, GRP.mud);
GRP.world.add(terrainMesh(600, 300, 0, 20, false));
GRP.world.add(terrainMesh(4000, 160, 0, -900, true));
// sand grain detail texture over everything near: pebbles in the bed (instanced), cracked crust decals near the palace
// ---------------------------------------------------------------- mountains (faceted mesas + peaks in the north, rose-violet with distance)
function mountain(x, z, r, h, seed, colA, colB, mesa = 0) {
  const g = mesa ? new THREE.CylinderGeometry(r * mesa, r, h, 11, 5, false) : new THREE.ConeGeometry(r, h, 9, 6, false); const p = g.attributes.position, rr = rng(seed);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > h / 2 - 0.01) continue; const k = 1 - (y + h / 2) / h; p.setX(i, p.getX(i) * (0.82 + rr() * 0.36)); p.setZ(i, p.getZ(i) * (0.82 + rr() * 0.36)); p.setY(i, y + (rr() - 0.5) * h * 0.08 * k); }
  const ng = g.toNonIndexed(); ng.computeVertexNormals();
  const cA = lin(colA), cB = lin(colB), cc = new Float32Array(ng.attributes.position.count * 3);
  for (let i = 0; i < ng.attributes.position.count; i++) { const y = ng.attributes.position.getY(i); const c = cA.clone().lerp(cB, (y + h / 2) / h); cc.set([c.r, c.g, c.b], i * 3); }
  ng.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const m = new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true })); m.position.set(x, h / 2 - 4, z); m.receiveShadow = true; m.userData.outlineParameters = { visible: false }; return m;
}
export const PEAKS = [];
for (let i = 0; i < 15; i++) { const x = -900 + i * 128 + (R() - 0.5) * 60, z = -1050 - R() * 260, h = 150 + R() * 220; const m = mountain(x, z, 120 + R() * 90, h, 10 + i, '#7a3e2a', i % 3 ? '#b8704a' : '#c88a5a', i % 4 === 0 ? 0.55 : 0); GRP.world.add(m); PEAKS.push(m); }
for (let i = 0; i < 9; i++) { const x = -700 + i * 175 + (R() - 0.5) * 60, z = -1500 - R() * 200; GRP.world.add(mountain(x, z, 200, 260 + R() * 200, 40 + i, '#6a4a6a', '#9a7088')); }
for (const [x, z, r, h] of [[-420, -520, 90, 70], [380, -560, 110, 85], [-520, -160, 80, 55], [560, -120, 90, 60], [-600, 260, 100, 45], [620, 300, 110, 50], [-300, 420, 70, 40], [330, 460, 80, 42]]) GRP.world.add(mountain(x, z, r, h, x * 7 + z, '#8a4a30', '#c8784a', 0.72));
// ---------------------------------------------------------------- helpers
const kitTo = (kit, grp, o = {}) => { const ms = kit.build(grp, { ink: true, shadow: true, thick: 0.0024, ...o }); return ms; };
function canvasTex(w, h, draw, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep[0] !== 1 || rep[1] !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
export { canvasTex };
// ---------------------------------------------------------------- ladders (animated: down = leaning to the sand, up = lying on the porch)
export const LADDERS = [];
function ladderGeo(len) { const k = new Kit(); k.box(0.07, len, 0.07, M.woodL, -0.22, len / 2, 0, [0, 0, 0], 0.02); k.box(0.07, len, 0.07, M.woodL, 0.22, len / 2, 0, [0, 0, 0], 0.02);
  for (let y = 0.3; y < len - 0.1; y += 0.34) k.box(0.46, 0.05, 0.05, M.woodL, 0, y, 0, [0, 0, 0], 0.015); return k; }
function addLadder(parent, base, deckY, dirXZ, home) {
  // base: world point on the porch edge (x, z); dirXZ: unit vector pointing away from the house (where the ladder foot rests)
  const len = Math.hypot(deckY, 1.2) + 0.25, grp = new THREE.Group(); const k = ladderGeo(len); kitTo(k, grp);
  const piv = new THREE.Group(); piv.position.set(base[0], deckY, base[1]); piv.rotation.y = Math.atan2(dirXZ[0], dirXZ[1]); piv.add(grp); parent.add(piv);
  const L = { piv, grp, len, deckY, lean: Math.atan2(1.2, deckY), up: 0, home };
  L.set = (u) => { L.up = u;   // 0 = down (top at the porch edge, foot 1.2 m out on the sand), 1 = pulled up flat onto the porch
    const a = Math.PI - L.lean, b = -(Math.PI / 2 + 0.02); grp.rotation.x = a + (b - a) * u;   // down: foot 1.2 m OUT on the sand; swings up through vertical and over onto the porch grp.position.set(0, 0.06 * u, -0.25 * u - (1 - u) * 0.05);
    const s = Math.sin(Math.PI * u); grp.position.y += s * 0.4; };
  L.set(0); LADDERS.push(L); return L;
}
// ---------------------------------------------------------------- stilt house
export const HOUSES = [];
const STILT = 3.05;                                    // ten feet
function stiltHouse(x, z, rot, o = {}) {
  const w = o.w ?? 4.2 + R() * 1.6, d = o.d ?? 3.8 + R() * 1.2, hh = o.h ?? 2.7 + R() * 0.5, h0 = ground(x, z), legH = STILT, col = o.col ?? M.adobe[Math.floor(R() * M.adobe.length)];
  const door = o.door ?? M.door[Math.floor(R() * M.door.length)], grp = new THREE.Group(); grp.position.set(x, h0, z); grp.rotation.y = rot; GRP.town.add(grp);
  const k = new Kit(), pd = o.porch ?? 1.6;             // porch depth in front (+z local)
  // legs + bracing
  const legs = []; for (const lx of [-w / 2 + 0.2, 0, w / 2 - 0.2]) for (const lz of [-d / 2 + 0.2, d / 2 - 0.1, d / 2 + pd - 0.15]) legs.push([lx, lz]);
  for (const [lx, lz] of legs) { k.cylY(0.13, 0.11, legH + 0.4, M.wood, lx, (legH + 0.4) / 2 - 0.4, lz, 8); k.cylY(0.2, 0.2, 0.12, M.woodD, lx, -0.02, lz, 8); }
  for (const lz of [-d / 2 + 0.2, d / 2 - 0.1]) { k.beam(V(-w / 2 + 0.2, 0.5, lz), V(w / 2 - 0.2, legH - 0.5, lz), 0.07, 0.1, M.woodD, 0.02); k.beam(V(w / 2 - 0.2, 0.5, lz), V(-w / 2 + 0.2, legH - 0.5, lz), 0.07, 0.1, M.woodD, 0.02); }
  // deck (planks) + porch
  for (let px = -w / 2 - 0.1; px < w / 2 + 0.1; px += 0.3) k.box(0.28, 0.1, d + pd + 0.1, M.plank, px + 0.14, legH + 0.05, (pd) / 2, [0, 0, 0], 0.02);
  k.box(w + 0.3, 0.14, 0.16, M.woodD, 0, legH - 0.06, d / 2 + pd, [0, 0, 0], 0.03); k.box(w + 0.3, 0.14, 0.16, M.woodD, 0, legH - 0.06, -d / 2, [0, 0, 0], 0.03);
  // adobe box + parapet roof + vigas
  k.box(w, hh, d, col, 0, legH + 0.1 + hh / 2, 0, [0, 0, 0], 0.12);
  k.box(w + 0.12, 0.22, d + 0.12, M.roofEdge, 0, legH + 0.1 + hh + 0.06, 0, [0, 0, 0], 0.06);
  k.box(w - 0.4, 0.06, d - 0.4, col, 0, legH + 0.1 + hh + 0.12, 0, [0, 0, 0], 0.02);
  for (let vx = -w / 2 + 0.45; vx < w / 2 - 0.2; vx += 0.7) k.cylZ(0.08, 0.5, M.woodD, vx, legH + hh - 0.15, d / 2 + 0.12, 8);
  { const ry2 = legH + 0.1 + hh + 0.17; for (let px = -w / 2 + 0.2; px < w / 2; px += 0.55) { k.box(0.32, 0.26, 0.2, col, px, ry2 + 0.13, -d / 2 + 0.06, [0, 0, 0], 0.05); k.box(0.32, 0.26, 0.2, col, px, ry2 + 0.13, d / 2 - 0.06, [0, 0, 0], 0.05); }
    if (R() < 0.7) k.lathe([[0, 0], [0.25, 0.05], [0.32, 0.35], [0.24, 0.6], [0.12, 0.66], [0, 0.66]], M.pot, w / 2 - 0.7, ry2, -d / 2 + 0.7, 12);
    if (R() < 0.5) { k.box(0.05, 1.1, 0.05, M.woodD, -w / 2 + 0.5, ry2 + 0.55, 0, [0, 0, 0], 0.01); k.box(0.05, 1.1, 0.05, M.woodD, w / 2 - 0.5, ry2 + 0.55, 0, [0, 0, 0], 0.01);
      for (let i = 0; i < 3; i++) k.box(0.6, 0.55, 0.02, M.cloth[(i + Math.floor(R() * 5)) % 5], -w / 2 + 1.0 + i * 0.8, ry2 + 0.8, 0, [0, 0, 0], 0.01); }
    k.box(0.8, 0.12, 0.8, M.woodD, -w / 2 + 0.8, ry2 + 0.02, 0.4, [0, 0, 0], 0.03); }
  // door + frame, windows with shutters
  k.box(0.95, 1.85, 0.1, M.trim, 0, legH + 0.1 + 0.96, d / 2 + 0.02, [0, 0, 0], 0.04); k.box(0.78, 1.72, 0.12, door, 0, legH + 0.1 + 0.9, d / 2 + 0.04, [0, 0, 0], 0.03);
  k.sphere(0.04, M.gold, 0.25, legH + 1.0, d / 2 + 0.12);
  const winY = legH + 0.1 + hh * 0.56; const wins = [];
  for (const wx of [-w / 2 + 0.85, w / 2 - 0.85]) { k.box(0.78, 0.82, 0.08, M.trim, wx, winY, d / 2 + 0.01, [0, 0, 0], 0.04); k.box(0.58, 0.62, 0.1, M.win, wx, winY, d / 2 + 0.02, [0, 0, 0], 0.02); wins.push([wx, winY, d / 2 + 0.075]);
    k.box(0.32, 0.64, 0.05, door, wx - 0.47, winY, d / 2 + 0.06, [0, 0.3, 0], 0.02); k.box(0.32, 0.64, 0.05, door, wx + 0.47, winY, d / 2 + 0.06, [0, -0.3, 0], 0.02); }
  // back and side windows too (no blank walls from any angle): [x, z, rotY]
  const backW = [[-w / 2 + 0.95, -d / 2 - 0.01, Math.PI], [w / 2 - 0.95, -d / 2 - 0.01, Math.PI], [-w / 2 - 0.01, 0, -Math.PI / 2], [w / 2 + 0.01, 0, Math.PI / 2]];
  for (const [bx, bz, br] of backW) { const nx = Math.sin(br), nz = Math.cos(br); k.box(0.7, 0.74, 0.08, M.trim, bx, winY, bz, [0, br, 0], 0.04); k.box(0.5, 0.54, 0.1, M.win, bx + nx * 0.01, winY, bz + nz * 0.01, [0, br, 0], 0.02);
    k.box(0.62, 0.07, 0.16, M.trim, bx + nx * 0.05, winY - 0.42, bz + nz * 0.05, [0, br, 0], 0.02); wins.push([bx + nx * 0.07, winY, bz + nz * 0.07, br]); }
  // porch railing (front) with a gap for the ladder
  const ry = legH + 0.1, gap = o.gap ?? (w / 2 - 0.7);
  for (let px = -w / 2; px <= w / 2 + 0.01; px += 0.42) { if (Math.abs(px - gap) < 0.45) continue; k.box(0.06, 0.9, 0.06, M.woodL, px, ry + 0.45, d / 2 + pd - 0.05, [0, 0, 0], 0.015); }
  k.box(gap - 0.45 + w / 2, 0.07, 0.08, M.woodL, (-w / 2 + gap - 0.45) / 2, ry + 0.92, d / 2 + pd - 0.05, [0, 0, 0], 0.02);
  if (gap + 0.45 < w / 2) k.box(w / 2 - gap - 0.45, 0.07, 0.08, M.woodL, (w / 2 + gap + 0.45) / 2, ry + 0.92, d / 2 + pd - 0.05, [0, 0, 0], 0.02);
  for (const sx of [-1, 1]) { for (let pz = d / 2 + 0.3; pz < d / 2 + pd; pz += 0.42) k.box(0.06, 0.9, 0.06, M.woodL, sx * w / 2, ry + 0.45, pz, [0, 0, 0], 0.015); k.box(0.08, 0.07, pd, M.woodL, sx * w / 2, ry + 0.92, d / 2 + pd / 2, [0, 0, 0], 0.02); }
  // dressing: water jar, rope coil, rug hanging over the rail, potted plant
  k.lathe([[0, 0], [0.18, 0.04], [0.24, 0.25], [0.2, 0.45], [0.1, 0.55], [0.12, 0.6], [0, 0.6]], M.pot, -w / 2 + 0.45, ry, d / 2 + 0.45, 14);
  k.torus(0.2, 0.05, M.rope, [w / 2 - 0.5, ry + 0.06, d / 2 + 0.5], [Math.PI / 2, 0, 0]);
  if (R() < 0.6) k.box(0.9, 0.7, 0.03, M.cloth[Math.floor(R() * 5)], -w / 2 + 1.3, ry + 0.62, d / 2 + pd + 0.01, [0, 0, 0], 0.01);
  kitTo(k, grp);
  // windows that glow at night (lamp light inside)
  const glow = new THREE.Group(); for (const [wx, wy, wz, wr] of wins) { const m = new THREE.Mesh(new THREE.PlaneGeometry(wr === undefined ? 0.56 : 0.48, wr === undefined ? 0.6 : 0.52), M.winGlow); m.position.set(wx, wy, wz); if (wr !== undefined) m.rotation.y = wr; glow.add(m); } grp.add(glow);
  grp.updateMatrixWorld(true);
  const lad = o.noLadder ? null : (() => { const wp = new THREE.Vector3(gap, 0, d / 2 + pd + 0.02).applyMatrix4(grp.matrixWorld), dirv = new THREE.Vector3(0, 0, 1).applyAxisAngle(V(0, 1, 0), rot);
    return addLadder(GRP.town, [wp.x, wp.z], h0 + legH + 0.1, [dirv.x, dirv.z], grp); })();
  const H = { grp, x, z, rot, w, d, pd, legH, h0, deck: h0 + legH + 0.1, ladder: lad, gap,
    porch: (lx = 0, lz = 0) => new THREE.Vector3(lx, legH + 0.1, d / 2 + pd * 0.5 + lz).applyMatrix4(grp.matrixWorld), front: (dist = 3) => new THREE.Vector3(0, 0, d / 2 + pd + dist).applyMatrix4(grp.matrixWorld) };
  HOUSES.push(H); return H;
}
// ---------------------------------------------------------------- flat house (the new houses built in the riverbed)
export const FLATS = [];
function flatHouse(x, z, rot, o = {}) {
  const w = o.w ?? 5 + R() * 1.5, d = o.d ?? 4.4 + R(), hh = o.h ?? 2.9 + R() * 0.4, h0 = ground(x, z), col = o.col ?? M.adobe[Math.floor(R() * M.adobe.length)], door = M.door[Math.floor(R() * M.door.length)];
  const grp = new THREE.Group(); grp.position.set(x, h0, z); grp.rotation.y = rot; GRP.newTown.add(grp); const k = new Kit();
  k.box(w, hh, d, col, 0, hh / 2, 0, [0, 0, 0], 0.12); k.box(w + 0.12, 0.22, d + 0.12, M.roofEdge, 0, hh + 0.06, 0, [0, 0, 0], 0.06);
  k.box(0.95, 1.95, 0.1, M.trim, 0, 0.98, d / 2 + 0.02, [0, 0, 0], 0.04); k.box(0.8, 1.84, 0.12, door, 0, 0.92, d / 2 + 0.04, [0, 0, 0], 0.03);
  for (const wx of [-w / 2 + 0.9, w / 2 - 0.9]) { k.box(0.78, 0.82, 0.08, M.trim, wx, hh * 0.56, d / 2 + 0.01, [0, 0, 0], 0.04); k.box(0.58, 0.62, 0.1, M.win, wx, hh * 0.56, d / 2 + 0.02, [0, 0, 0], 0.02); }
  // courtyard wall + garden
  const cw = w + 2.4, cd = 3.6; for (const sx of [-1, 1]) k.box(0.3, 1.1, cd, col, sx * cw / 2, 0.55, d / 2 + cd / 2, [0, 0, 0], 0.08);
  k.box(cw / 2 - 0.8, 1.1, 0.3, col, -cw / 4 - 0.4, 0.55, d / 2 + cd, [0, 0, 0], 0.08); k.box(cw / 2 - 0.8, 1.1, 0.3, col, cw / 4 + 0.4, 0.55, d / 2 + cd, [0, 0, 0], 0.08);
  for (let i = 0; i < 5; i++) k.sphere(0.35 + R() * 0.25, i % 2 ? M.green : M.greenD, (R() - 0.5) * (cw - 1.2), 0.3, d / 2 + 0.8 + R() * (cd - 1.4), [1, 0.8, 1]);
  kitTo(k, grp); if (o.palm !== false) palm(GRP.newTown, ...new THREE.Vector3(cw / 2 - 0.8, 0, d / 2 + cd - 0.8).applyAxisAngle(V(0, 1, 0), rot).add(V(x, 0, z)).toArray().filter((_, i) => i !== 1), 4.5 + R() * 2);
  FLATS.push({ grp, x, z, rot }); return grp;
}
// ---------------------------------------------------------------- palms, branches, pebbles, lizards
function palm(parent, x, z, h = 6, y = null) {
  const g = new THREE.Group(); g.position.set(x, y ?? ground(x, z), z); parent.add(g); const k = new Kit(); const lean = (R() - 0.5) * 0.3;
  let px = 0, py = 0; for (let i = 0; i < 9; i++) { const nx = px + lean * 0.12 * (1 + i * 0.2), ny = py + h / 9; k.beam(V(px, py, 0), V(nx, ny, 0), 0.26 - i * 0.012, 0.26 - i * 0.012, M.trunk, 0.06); px = nx; py = ny; }
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, L = 2.3 + R() * 0.6; const tip = V(px + Math.cos(a) * L, py - 0.7 - R() * 0.5, Math.sin(a) * L), mid = V(px + Math.cos(a) * L * 0.5, py + 0.35, Math.sin(a) * L * 0.5);
    k.beam(V(px, py, 0), mid, 0.5, 0.05, M.palm, 0.02); k.beam(mid, tip, 0.42, 0.05, M.palm, 0.02); }
  k.sphere(0.28, M.trunk, px, py, 0); kitTo(k, g); return g;
}
export { palm };
// ---------------------------------------------------------------- the town layout: stilt houses on both banks facing the riverbed
const bankPt = (z, side, off) => cx(z) + side * (halfW(z) + off);
const faceRiver = (x, z) => Math.atan2(cx(z) - x, 0) ;   // rotate so local +z faces the river (east/west)
export const ELDER_HOUSES = {};
{
  const spots = [];
  for (const side of [-1, 1]) for (let z = -70; z <= 85; z += 11.5) { spots.push({ x: bankPt(z, side, 4.5 + R() * 1.5), z: z + (R() - 0.5) * 2, side }); if (R() < 0.55) spots.push({ x: bankPt(z, side, 13 + R() * 4), z: z + 4 + (R() - 0.5) * 3, side }); }
  for (const s of spots) { const h = stiltHouse(s.x, s.z, (s.side < 0 ? Math.PI / 2 : -Math.PI / 2) + (R() - 0.5) * 0.35); h.side = s.side; }
}
// named houses for story beats: the elder's house on the west bank opposite the palace, the rescue house
const near = (x, z) => HOUSES.reduce((b, h) => !b || Math.hypot(h.x - x, h.z - z) < Math.hypot(b.x - x, b.z - z) ? h : b, null);
ELDER_HOUSES.main = near(bankPt(6, -1, 5), 6);
ELDER_HOUSES.rescue = near(bankPt(40, 1, 5), 40);
ELDER_HOUSES.east = near(bankPt(-12, 1, 5), -12);
ELDER_HOUSES.west2 = near(bankPt(-25, -1, 5), -25);
// goat + chicken platforms, the well with its staircase
export const PLATS = {};
function platform(x, z, w, d, h, rot) { const g = new THREE.Group(); g.position.set(x, ground(x, z), z); g.rotation.y = rot; GRP.town.add(g); const k = new Kit();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cylY(0.1, 0.09, h, M.wood, sx * (w / 2 - 0.15), h / 2, sz * (d / 2 - 0.15), 8);
  for (let px = -w / 2; px < w / 2; px += 0.3) k.box(0.28, 0.09, d, M.plank, px + 0.15, h, 0, [0, 0, 0], 0.02);
  return { g, k, top: h + 0.05 }; }
{ // goat pen on stilts (west bank) with a plank ramp
  const x = bankPt(-30, -1, -1.6), z = -30, P = platform(x, z, 3.2, 3.2, 2.4, Math.PI / 2);   // on the bank edge, facing the bed
  for (let a = -1.6; a <= 1.61; a += 0.4) { P.k.box(0.06, 0.8, 0.06, M.woodL, a, 2.85, -1.6); P.k.box(0.06, 0.8, 0.06, M.woodL, a, 2.85, 1.6); P.k.box(0.06, 0.8, 0.06, M.woodL, -1.6, 2.85, a); }
  P.k.box(3.2, 0.06, 0.08, M.woodL, 0, 3.2, -1.6); P.k.box(3.2, 0.06, 0.08, M.woodL, 0, 3.2, 1.6); P.k.box(0.08, 0.06, 3.2, M.woodL, -1.6, 3.2, 0);
  P.k.beam(V(1.6, 2.45, 0), V(4.8, 0.05, 0), 0.7, 0.08, M.plank, 0.02); for (let i = 0; i < 9; i++) P.k.box(0.06, 0.05, 0.7, M.woodD, 1.8 + i * 0.36, 2.3 - i * 0.27, 0);
  P.k.box(1.0, 0.5, 0.6, M.woodL, -1.0, 2.7, -1.0); kitTo(P.k, P.g); PLATS.goat = P;
}
{ // chicken coop on stilts
  const x = bankPt(-40, -1, -1.2), z = -40, P = platform(x, z, 2.2, 1.8, 2.0, Math.PI / 2);
  P.k.box(1.8, 1.0, 1.2, M.adobe[1], 0, 2.6, -0.2, [0, 0, 0], 0.08); P.k.box(2.0, 0.12, 1.4, M.roofEdge, 0, 3.15, -0.2, [0, 0, 0], 0.04); P.k.box(0.45, 0.45, 0.06, M.dark, 0, 2.45, 0.41);
  P.k.beam(V(0.9, 2.0, 0.7), V(2.6, 0.05, 0.7), 0.4, 0.06, M.plank, 0.02); kitTo(P.k, P.g); PLATS.hens = P;
}
{ // the well, raised on a stone drum, with its own little staircase "like it was afraid of the ground"
  const x = bankPt(-50, -1, -1.0), z = -50, g = new THREE.Group(); g.position.set(x, ground(x, z), z); g.rotation.y = 0.4; GRP.town.add(g); const k = new Kit();
  k.cylY(1.6, 1.6, 2.2, M.stone, 0, 1.1, 0, 20); k.cylY(1.75, 1.75, 0.18, M.stoneD, 0, 2.25, 0, 20);
  k.lathe([[0.9, 0], [1.05, 0], [1.05, 0.75], [0.9, 0.75]], M.stone, 0, 2.3, 0, 20); k.cylY(0.88, 0.88, 0.05, M.water, 0, 2.6, 0, 20);
  k.box(0.14, 1.8, 0.14, M.wood, -1.0, 3.2, 0); k.box(0.14, 1.8, 0.14, M.wood, 1.0, 3.2, 0); k.cylX(0.08, 0.08, 2.2, M.woodD, 0, 3.95, 0, 10); k.box(2.4, 0.12, 0.5, M.roofEdge, 0, 4.15, 0, [0, 0, 0], 0.04);
  k.lathe([[0, 0], [0.18, 0], [0.22, 0.3], [0.2, 0.32], [0, 0.32]], M.woodL, 0, 3.0, 0, 12); k.box(0.02, 0.9, 0.02, M.rope, 0, 3.5, 0, [0, 0, 0], 0.005);
  for (let i = 0; i < 9; i++) k.box(1.0, 0.25, 0.4, i % 2 ? M.stone : M.stoneD, 0, 0.125 + i * 0.25, 4.6 - i * 0.36, [0, 0, 0], 0.04);
  for (const sx of [-0.55, 0.55]) k.beam(V(sx, 0.9, 4.8), V(sx, 3.2, 1.65), 0.05, 0.05, M.woodL, 0.01);
  kitTo(k, g); PLATS.well = { g, x, z };
}
// ---------------------------------------------------------------- the gate with the carved rule
const GATE_X = cx(14) - 52, GATE_Z = 14;
export const GATE = { x: GATE_X, z: GATE_Z, y: ground(GATE_X, GATE_Z) };
function carvedText(lines, w, h, col = '#d8b88e') { return canvasTex(1024, Math.round(1024 * h / w), (g, W, H) => {
  g.fillStyle = col; g.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { const v = 150 + Math.random() * 60; g.fillStyle = `rgba(${v},${v * 0.8},${v * 0.6},0.12)`; g.fillRect(Math.random() * W, Math.random() * H, 3, 3); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = Math.round(H / (lines.length + 0.7) * 0.62); g.font = `900 ${fs}px Nunito, Arial Black, sans-serif`;
  lines.forEach((s, i) => { const y = H * (i + 0.85) / (lines.length + 0.7); g.fillStyle = 'rgba(255,240,210,0.6)'; g.fillText(s, W / 2 + 3, y + 4); g.fillStyle = '#4a2e1a'; g.fillText(s, W / 2, y); });
  g.strokeStyle = '#7a5434'; g.lineWidth = 10; g.strokeRect(14, 14, W - 28, H - 28); }); }
{
  const g = new THREE.Group(); g.position.set(GATE_X, GATE.y, GATE_Z); g.rotation.y = -Math.PI / 2; GRP.town.add(g); GATE.grp = g; const k = new Kit();
  for (const sx of [-1, 1]) { k.box(2.4, 6.6, 2.4, M.adobe[2], sx * 3.6, 3.3, 0, [0, 0, 0], 0.15); k.box(2.7, 0.35, 2.7, M.roofEdge, sx * 3.6, 6.7, 0, [0, 0, 0], 0.08);
    for (const bx of [-0.8, 0, 0.8]) k.box(0.5, 0.5, 0.5, M.adobe[2], sx * 3.6 + bx, 7.1, 1.1, [0, 0, 0], 0.06); }
  k.box(4.8, 1.6, 2.2, M.adobe[2], 0, 5.9, 0, [0, 0, 0], 0.12);   // lintel block holding the carved stone
  for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; k.box(0.5, 0.42, 2.3, M.adobe[4], Math.cos(a) * 2.35, 4.4 + Math.sin(a) * 0.9, 0, [0, 0, a + Math.PI / 2], 0.06); }
  k.box(2.4, 6.6, 2.4, M.adobe[2], 0, -10, 0);   // (placeholder, hidden under the sand)
  kitTo(k, g);
  const t1 = carvedText(['NEVER BUILD', 'IN THE RIVERBED'], 4.2, 1.3), p1 = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), new THREE.MeshStandardMaterial({ map: t1, roughness: 0.95 }));
  p1.position.set(0, 5.95, 1.12); g.add(p1); GATE.stone1 = p1;
  const t2 = carvedText(['BELIEVE THE OLD-TIMERS'], 4.2, 0.62), p2 = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.62), new THREE.MeshStandardMaterial({ map: t2, roughness: 0.95 }));
  p2.position.set(0, 5.0, 1.42); g.add(p2); GATE.stone2 = p2; p2.visible = false;   // proud of the arch stones so nothing hides it
  const blank = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.62), new THREE.MeshStandardMaterial({ map: carvedText([''], 4.2, 0.62), roughness: 0.95 })); blank.position.copy(p2.position); g.add(blank); GATE.blank2 = blank;
  // a low town wall running from the gate toward the banks
  const wk = new Kit(); for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) wk.box(4.3, 2.4, 0.7, M.adobe[1], sx * (7.1 + i * 4.3), 1.2, 0.4, [0, 0, 0], 0.1); kitTo(wk, g);
}
// caravan road: a darker beaten track from the far west to the gate
{
  const pts = []; for (let i = 0; i <= 40; i++) { const x = GATE_X - i * 12, z = GATE_Z + Math.sin(i * 0.25) * 10 * (i / 40); pts.push(V(x, ground(x, z) + 0.03, z)); }
  const curve = new THREE.CatmullRomCurve3(pts); const geo = new THREE.TubeGeometry(curve, 160, 2.6, 4, false); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, ground(x, z) + 0.04); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, matte('#c48a52', { roughness: 1, transparent: true, opacity: 0.55, depthWrite: false })); m.receiveShadow = true; m.userData.outlineParameters = { visible: false }; GRP.world.add(m);
}
// palms + market dressing on the banks
for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, z = -80 + R() * 170, x = bankPt(z, side, 20 + R() * 30); palm(GRP.town, x, z, 5 + R() * 3); }
// ---------------------------------------------------------------- riverbed dressing: pebbles, dead branches, lizards
export const LIZARDS = [];
{
  const pg = new THREE.IcosahedronGeometry(1, 0), n = 900, im = new THREE.InstancedMesh(pg, matte('#b89070', { flatShading: true }), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const z = -260 + R() * 420, u = (R() - 0.5) * 1.8, x = cx(z) + u * halfW(z), s = 0.06 + R() * 0.18;
    q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)); m4.compose(V(x, ground(x, z) + s * 0.3, z), q, V(s, s * 0.6, s)); im.setMatrixAt(i, m4); c.set(['#b89070', '#9a7a60', '#d0b090', '#8a6a58'][i % 4]); im.setColorAt(i, c); }
  im.castShadow = true; im.receiveShadow = true; im.userData.outlineParameters = { visible: false }; GRP.world.add(im); GRP.pebbles = im;
  const bk = new Kit(); for (let i = 0; i < 26; i++) { const z = -120 + R() * 220, x = cx(z) + (R() - 0.5) * 1.5 * halfW(z), y = ground(x, z) + 0.06, a = R() * 6.28, L = 1.2 + R() * 2;
    const A = V(x, y, z), B = V(x + Math.cos(a) * L, y + 0.05, z + Math.sin(a) * L); bk.beam(A, B, 0.09, 0.09, M.woodD, 0.03);
    for (let j = 0; j < 3; j++) { const t = 0.3 + R() * 0.5, P = A.clone().lerp(B, t), b = a + (R() - 0.5) * 2; bk.beam(P, V(P.x + Math.cos(b) * 0.6, P.y + 0.25, P.z + Math.sin(b) * 0.6), 0.05, 0.05, M.woodD, 0.02); } }
  GRP.branches = new THREE.Group(); GRP.world.add(GRP.branches); kitTo(bk, GRP.branches);
  for (let i = 0; i < 6; i++) { const z = -30 + R() * 70, x = cx(z) + (R() - 0.5) * halfW(z), g = new THREE.Group(), k = new Kit();
    k.sphere(0.05, M.greenD, 0, 0.03, 0, [1, 0.5, 2.4]); k.sphere(0.035, M.greenD, 0, 0.03, 0.13, [1, 0.6, 1.3]); k.beam(V(0, 0.02, -0.1), V(0.02, 0.02, -0.32), 0.02, 0.02, M.greenD, 0.008);
    for (const s of [-1, 1]) for (const zz of [-0.05, 0.06]) k.beam(V(0, 0.02, zz), V(s * 0.07, 0.0, zz + 0.03), 0.015, 0.015, M.greenD, 0.005);
    kitTo(k, g); g.position.set(x, ground(x, z), z); g.rotation.y = R() * 6.28; g.scale.setScalar(1.6); GRP.world.add(g); LIZARDS.push(g); }
}
// ---------------------------------------------------------------- THE PALACE (in the riverbed): marble floors, fountain, no stairs
export const PALACE = {};
{
  const z0 = 8, x0 = cx(z0), y0 = BED, g = GRP.palace; g.position.set(x0, y0, z0); PALACE.x = x0; PALACE.z = z0; PALACE.y = y0;
  const k = new Kit(), W = 22, D = 18;
  // marble floor slab, flush with the sand (no step!), tiled in two tones
  const floorT = canvasTex(1024, 1024, (gg, w, h) => { const n = 8; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { gg.fillStyle = (i + j) % 2 ? '#e2b088' : '#b8664a'; gg.fillRect(i * w / n, j * h / n, w / n, h / n);
      gg.strokeStyle = 'rgba(160,120,100,.25)'; gg.lineWidth = 2; for (let v = 0; v < 3; v++) { gg.beginPath(); gg.moveTo(i * w / n + Math.random() * w / n, j * h / n); gg.bezierCurveTo(i * w / n + Math.random() * w / n, j * h / n + h / n * 0.3, i * w / n + Math.random() * w / n, j * h / n + h / n * 0.6, i * w / n + Math.random() * w / n, (j + 1) * h / n); gg.stroke(); } }
    gg.strokeStyle = '#b8907a'; gg.lineWidth = 3; for (let i = 0; i <= n; i++) { gg.beginPath(); gg.moveTo(i * w / n, 0); gg.lineTo(i * w / n, h); gg.stroke(); gg.beginPath(); gg.moveTo(0, i * h / n); gg.lineTo(w, i * h / n); gg.stroke(); } }, [3, 2.5]);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.12, D), [M.marble, M.marble, new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.6 }), M.marble, M.marble, M.marble]);
  floor.position.set(0, 0.06, 0); floor.receiveShadow = true; floor.userData.outlineParameters = { visible: false }; floor.userData.stage = 0; g.add(floor);
  // arcade walls on three sides (open toward the south/front), columns with gold caps, cusped arches
  const walls = new Kit(), wallH = 4.2;
  const side = (ax, az, len, rot) => { for (let i = 0; i < len / 3; i++) { const t = -len / 2 + 1.5 + i * 3; const p = V(ax, 0, az).add(V(Math.cos(rot) * t, 0, -Math.sin(rot) * t));
      walls.cylY(0.22, 0.2, wallH - 0.6, M.marble, p.x, (wallH - 0.6) / 2 + 0.12, p.z, 14); walls.cylY(0.32, 0.3, 0.28, M.gold, p.x, wallH - 0.44, p.z, 14); walls.cylY(0.32, 0.32, 0.2, M.marble, p.x, 0.22, p.z, 14); }
    walls.box(len + 0.6, 1.0, 0.7, M.marble, ax, wallH, az, [0, rot, 0], 0.08); walls.box(len + 0.8, 0.22, 0.9, M.marbleR, ax, wallH + 0.6, az, [0, rot, 0], 0.06); };
  side(0, -D / 2 + 0.4, W, 0); side(-W / 2 + 0.4, 0, D, Math.PI / 2); side(W / 2 - 0.4, 0, D, Math.PI / 2);
  // central domed hall (back) + corner domes
  walls.box(8, 5.2, 6, M.marble, 0, 2.72, -D / 2 + 3.6, [0, 0, 0], 0.12); walls.lathe([[0, 0], [3.0, 0], [3.1, 0.6], [2.8, 1.8], [2.0, 2.8], [1.0, 3.4], [0.35, 3.8], [0.1, 4.3], [0, 4.4]], M.marbleR, 0, 5.3, -D / 2 + 3.6, 24);
  walls.sphere(0.25, M.gold, 0, 9.85, -D / 2 + 3.6); walls.box(2.2, 3.3, 0.1, M.door[0], 0, 1.77, -D / 2 + 6.62, [0, 0, 0], 0.05); walls.box(2.6, 3.6, 0.08, M.gold, 0, 1.9, -D / 2 + 6.6, [0, 0, 0], 0.04);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { walls.cylY(1.0, 1.0, 1.0, M.marble, sx * (W / 2 - 0.4), wallH + 0.4, sz * (D / 2 - 0.4), 16); walls.lathe([[0, 0], [1.1, 0], [1.0, 0.8], [0.6, 1.4], [0.15, 1.8], [0, 1.9]], M.marbleR, sx * (W / 2 - 0.4), wallH + 0.9, sz * (D / 2 - 0.4), 16); }
  kitTo(walls, g).forEach(m => m.userData.stage = 2);
  // the fountain (tiered basin, sparkling jets: animated in app)
  const fk = new Kit(); fk.lathe([[0, 0], [2.6, 0], [2.7, 0.55], [2.45, 0.6], [2.4, 0.2], [0, 0.2]], M.marble, 0, 0.12, 1.2, 28); fk.cylY(0.28, 0.35, 1.5, M.marbleR, 0, 0.8, 1.2, 16);
  fk.lathe([[0, 0], [1.1, 0.0], [1.2, 0.3], [1.05, 0.34], [0, 0.18]], M.marble, 0, 1.5, 1.2, 24); fk.cylY(0.1, 0.12, 0.6, M.gold, 0, 1.9, 1.2, 12); kitTo(fk, g).forEach(m => m.userData.stage = 1);
  const wat = new THREE.Mesh(new THREE.CircleGeometry(2.42, 32).rotateX(-Math.PI / 2), M.water); wat.position.set(0, 0.58, 1.2); wat.userData.stage = 1; g.add(wat); PALACE.fountainWater = wat;
  PALACE.fountain = V(x0, y0, z0 + 1.2);
  // carpets, cushions, the terrace dining table (east side, under the arcade)
  const carpet = (w, d, x, z, cols) => { const t = canvasTex(512, Math.round(512 * d / w), (gg, W2, H2) => { gg.fillStyle = cols[0]; gg.fillRect(0, 0, W2, H2); gg.strokeStyle = cols[1]; gg.lineWidth = 18; gg.strokeRect(20, 20, W2 - 40, H2 - 40);
      gg.fillStyle = cols[2]; for (let i = 0; i < 5; i++) { gg.beginPath(); gg.moveTo(W2 / 2, 60 + i * (H2 - 120) / 4 - 30); gg.lineTo(W2 / 2 + 40, 60 + i * (H2 - 120) / 4); gg.lineTo(W2 / 2, 60 + i * (H2 - 120) / 4 + 30); gg.lineTo(W2 / 2 - 40, 60 + i * (H2 - 120) / 4); gg.fill(); }
      gg.strokeStyle = cols[2]; gg.lineWidth = 6; gg.strokeRect(48, 48, W2 - 96, H2 - 96); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 1 })); m.position.set(x, 0.135, z); m.receiveShadow = true; m.userData.stage = 3; g.add(m); return m; };
  carpet(4.2, 3, -6.5, 2.5, ['#8a2438', '#e0a020', '#1f6f9a']); carpet(3.6, 2.6, 6.8, -1.5, ['#2a5aa8', '#e9b64a', '#c8302a']); carpet(3.2, 5, 0, -4.2, ['#c8302a', '#f2e3c0', '#2a5aa8']);
  const tk = new Kit(); tk.box(2.2, 0.08, 1.2, M.woodL, 7.2, 0.62, 3.2, [0, 0, 0], 0.03); for (const sx of [-1, 1]) for (const sz of [-1, 1]) tk.box(0.08, 0.5, 0.08, M.woodD, 7.2 + sx * 0.95, 0.37, 3.2 + sz * 0.5);
  tk.cylY(0.22, 0.22, 0.05, M.gold, 6.8, 0.68, 3.1, 14); tk.cylY(0.22, 0.22, 0.05, M.gold, 7.6, 0.68, 3.3, 14); tk.lathe([[0, 0], [0.06, 0], [0.07, 0.12], [0.05, 0.14], [0, 0.14]], M.gold, 7.3, 0.66, 2.9, 10);
  for (const [cx2, cz2, c] of [[7.2, 2.2, M.cloth[0]], [7.2, 4.2, M.cloth[1]], [5.7, 3.2, M.cloth[3]]]) tk.box(0.9, 0.26, 0.9, c, cx2, 0.26, cz2, [0, 0, 0], 0.12);
  kitTo(tk, g).forEach(m => m.userData.stage = 3); PALACE.table = V(x0 + 7.2, y0 + 0.62, z0 + 3.2); PALACE.cup = V(x0 + 7.3, y0 + 0.66, z0 + 2.9);
  // potted palms + a gilded gate in the front opening (no steps: the gate opens on the sand)
  for (const [px, pz] of [[-9.5, 7.5], [9.5, 7.5], [-9.5, -6.5], [9.5, -6.5]]) { const pg = new THREE.Group(); pg.position.set(px, 0, pz); pg.userData.stage = 3; g.add(pg); const pk = new Kit(); pk.lathe([[0, 0], [0.5, 0], [0.6, 0.6], [0.5, 0.7], [0, 0.7]], M.pot, 0, 0.12, 0, 14); kitTo(pk, pg); const p = palm(pg, 0, 0, 3.2, 0.7); p.scale.setScalar(0.8); }
  const gk = new Kit(); for (const sx of [-1, 1]) { gk.box(0.5, 3.4, 0.5, M.marbleR, sx * 2.4, 1.82, D / 2 - 0.2, [0, 0, 0], 0.08); gk.sphere(0.3, M.gold, sx * 2.4, 3.7, D / 2 - 0.2); }
  for (let i = 0; i < 9; i++) gk.box(0.06, 2.6, 0.06, M.gold, -2.0 + i * 0.5, 1.4, D / 2 - 0.2, [0, 0, 0], 0.02); gk.box(4.4, 0.1, 0.1, M.gold, 0, 2.7, D / 2 - 0.2, [0, 0, 0], 0.03); gk.box(4.4, 0.1, 0.1, M.gold, 0, 0.3, D / 2 - 0.2, [0, 0, 0], 0.03);
  kitTo(gk, g).forEach(m => m.userData.stage = 2); PALACE.gate = V(x0, y0, z0 + D / 2 - 0.2); PALACE.W = W; PALACE.D = D;
  // the merchant's front door (the one he floats on later) = the domed hall door
  PALACE.door = V(x0, y0 + 1.77, z0 - D / 2 + 6.62);
}
// ---------------------------------------------------------------- the new flat town around the palace (in the riverbed)
{
  const P = [[-15, 38, 2.9], [15, 40, -2.95], [-13, 60, 3.1], [12, 64, -3.0], [0, 52, Math.PI]];   // all downstream of the palace: the view up the bed stays open
  for (const [dx, dz, r] of P) { const z = PALACE.z + dz, x = cx(z) + dx * Math.min(1, halfW(z) / 17) * 0.75; flatHouse(x, z, r); }
}
// ---------------------------------------------------------------- the rebuilt palace ON STILTS at the edge of the riverbed (a month later)
{
  const z0 = 58, x0 = bankPt(z0, 1, 10), g = GRP.palace2; g.position.set(x0, ground(x0, z0), z0); g.rotation.y = -Math.PI / 2; PALACE.p2 = V(x0, ground(x0, z0), z0); const k = new Kit(), W = 14, D = 10, S = STILT;
  for (let ix = -2; ix <= 2; ix++) for (let iz = -1; iz <= 1; iz++) { k.cylY(0.2, 0.18, S + 0.3, M.marble, ix * 3.2, (S + 0.3) / 2 - 0.3, iz * 4.2, 12); }
  k.box(W + 1, 0.3, D + 1, M.marble, 0, S + 0.1, 0, [0, 0, 0], 0.06);
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { k.cylY(0.2, 0.18, 3.3, M.marble, sx * (W / 2 - 0.3), S + 1.9, -D / 2 + 0.5 + i * 2.25, 12); k.cylY(0.28, 0.28, 0.22, M.gold, sx * (W / 2 - 0.3), S + 3.5, -D / 2 + 0.5 + i * 2.25, 12); }
  k.box(W + 0.6, 0.8, D + 0.6, M.marble, 0, S + 3.95, 0, [0, 0, 0], 0.08); k.lathe([[0, 0], [2.6, 0], [2.4, 1.4], [1.6, 2.4], [0.4, 3.2], [0, 3.4]], M.marbleR, 0, S + 4.35, 0, 22); k.sphere(0.22, M.gold, 0, S + 7.85, 0);
  k.box(5, 3.3, 3.5, M.marble, 0, S + 1.9, -D / 2 + 2, [0, 0, 0], 0.1);
  for (let i = 0; i < 12; i++) k.box(0.9, 0.2, 0.7, M.marble, 0, 0.1 + i * 0.27, D / 2 + 0.7 + (11 - i) * 0.32, [0, 0, 0], 0.03);   // a staircase now!
  k.lathe([[0, 0], [1.6, 0], [1.7, 0.45], [1.5, 0.5], [0, 0.2]], M.marble, 2.5, S + 0.25, 1.5, 22); k.cylY(0.15, 0.2, 0.9, M.marbleR, 2.5, S + 0.7, 1.5, 12);
  kitTo(k, g); GRP.palace2.visible = false;
}
// ---------------------------------------------------------------- mud after the flood (morning): a brown, wet skin over the bed with debris
{
  const L = [], Rr = [], idx = [], N = 160, z0 = -200, z1 = 240;
  for (let i = 0; i <= N; i++) { const z = z0 + (z1 - z0) * i / N, c = cx(z), w = halfW(z) * 1.02; for (const s of [-1, 1]) { const x = c + s * w; L.push(x, Math.max(ground(x, z), BED) + 0.05, z); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(L, 3));
  for (let i = 0; i < N; i++) { const a = i * 2, b = a + 1, c2 = a + 2, d = a + 3; idx.push(a, c2, b, b, c2, d); } geo.setIndex(idx); geo.computeVertexNormals();
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, BED + 0.12);
  const mudT = canvasTex(512, 512, (gg, w, h) => { gg.fillStyle = '#7a5434'; gg.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { gg.fillStyle = `rgba(${90 + Math.random() * 60},${60 + Math.random() * 40},${30 + Math.random() * 20},0.5)`; gg.beginPath(); gg.ellipse(Math.random() * w, Math.random() * h, 8 + Math.random() * 30, 4 + Math.random() * 14, Math.random() * 3, 0, 7); gg.fill(); }
    gg.strokeStyle = 'rgba(40,24,12,.5)'; gg.lineWidth = 2; for (let i = 0; i < 40; i++) { gg.beginPath(); let x = Math.random() * w, y = Math.random() * h; gg.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (Math.random() - 0.5) * 60; y += (Math.random() - 0.5) * 60; gg.lineTo(x, y); } gg.stroke(); } }, [1, 1]);
  const uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - cx(p.getZ(i))) / 12; uv[i * 2 + 1] = p.getZ(i) / 12; } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  mudT.wrapS = mudT.wrapT = THREE.RepeatWrapping;
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: mudT, roughness: 0.55, color: '#ffffff' })); m.receiveShadow = true; m.userData.outlineParameters = { visible: false }; GRP.mud.add(m);
  const dk = new Kit(); for (let i = 0; i < 40; i++) { const z = -60 + R() * 160, x = cx(z) + (R() - 0.5) * 1.6 * halfW(z), y = BED + 0.15, a = R() * 6.28;
    if (i % 3 === 0) dk.beam(V(x, y, z), V(x + Math.cos(a) * 3, y + 0.2, z + Math.sin(a) * 3), 0.25, 0.25, M.trunk, 0.08);
    else if (i % 3 === 1) dk.add(new THREE.DodecahedronGeometry(0.4 + R() * 0.5, 0), M.stoneD, [x, y + 0.1, z], [R(), R(), R()]);
    else dk.box(1.2 + R(), 0.12, 0.9, i % 2 ? M.marble : M.plank, x, y + 0.05, z, [0, a, 0.1], 0.03); }
  kitTo(dk, GRP.mud); GRP.mud.visible = false;
}
GRP.world.traverse(o => { if (o.isMesh && !o.userData.outlineParameters) o.userData.outlineParameters = { visible: false }; });
GRP.newTown.visible = false;
export const STILT_H = STILT;
