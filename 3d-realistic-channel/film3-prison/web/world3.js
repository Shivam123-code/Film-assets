// The prison film world: one connected city block (metres, +x east, +y up, +z south).
// Main Street (z 0) | north: City Bank (z -34..-9) | alley (z -38.5..-34) | prison (z -80..-38.5)
// south: Justice Building with courtroom + holding cell (z 9..42).  Section line x = 46 cuts cell, tunnel, vault, holding cell, bench.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { scene } from '/web/world.js';
import { lodBias } from '/web/mhchar.js';
const TL = new THREE.TextureLoader(), GL = new GLTFLoader();
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lin = (h) => new THREE.Color(h);
export const G = { root: new THREE.Group() }; scene.add(G.root);
export const ROOFS = [];     // { mesh, box:[x0,x1,z0,z1], y }
export const SECT = [];      // materials that get the section clip plane
export const LAYOUT = { SX: 46, cell: { x0: 44, x1: 47, z0: -42.5, z1: -39 }, bed: { x0: 44.15, x1: 46.05, z0: -39.88, z1: -39.06, h: 0.46 }, win: { x0: 46.2, x1: 46.95, y0: 1.45, y1: 1.92 },
  vault: { x0: 38, x1: 52, z0: -33.6, z1: -25 }, vdoor: { x: 43, z: -25 }, alley: { z0: -38.5, z1: -34 }, bank: { x0: 28, x1: 58, z0: -34, z1: -9 },
  prison: { x0: 24, x1: 66, z0: -80, z1: -38.5 }, court: { x0: 34, x1: 56, z0: 16, z1: 38 }, hold: { x0: 40, x1: 46.6, z0: 10, z1: 15.4 }, gate: { x: 66, z: -60 } };
export const SECTION = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 46);   // keeps x < 46

// ------------------------------------------------------------------------------------------ materials
const TEX = {};
function tset(name, dir) { const k = dir + name; if (TEX[k]) return TEX[k]; const ld = (s, srgb) => { const t = TL.load(`/${dir}/tex/${name}_${s}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return TEX[k] = { diff: ld('diff', true), nor: ld('nor'), arm: ld('arm') }; }
const A3 = new Set(['concrete_block_wall', 'concrete_floor_02', 'plastered_wall', 'marble_tiles', 'dark_paneled_wood', 'old_wooden_floor_01', 'excavated_soil_wall', 'dirty_tiles', 'grey_plaster', 'brick_wall_006', 'concrete_pavement', 'metal_plate_02', 'floor_tiles_06', 'rusty_metal_02', 'concrete_wall_008']);
// size = metres covered by one texture tile (geometry UVs are generated in metres / size)
export function tmat(name, o = {}) { const t = tset(name, A3.has(name) ? 'assets3' : 'assets');
  const m = new THREE.MeshStandardMaterial({ map: t.diff, normalMap: t.nor, roughnessMap: t.arm, roughness: o.rough ?? 1, metalness: o.metal ?? 0, color: lin(o.tint || '#ffffff'), side: o.side ?? THREE.FrontSide });
  m.normalScale = new THREE.Vector2(o.ns ?? 0.35, o.ns ?? 0.35); m.userData.size = o.size ?? 2; lodBias(m, o.bias ?? 0.6); SECT.push(m); return m; }
export function pmat(col, o = {}) { const m = new THREE.MeshStandardMaterial({ color: lin(col), roughness: o.rough ?? 0.75, metalness: o.metal ?? 0, emissive: o.em ? lin(o.em) : undefined, emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, opacity: o.opacity ?? 1 });
  if (o.ink) m.userData.ink = true; SECT.push(m); return m; }
export const M = {};
function makeMats() {
  M.asphalt = tmat('asphalt_02', { size: 6, tint: '#8a8794' }); M.walk = tmat('concrete_pavement', { size: 3, tint: '#c8b8a4' });
  M.cobble = tmat('cobblestone_floor_01', { size: 2.5, tint: '#9a8e88', rough: 0.9 }); M.brick = tmat('red_brick_03', { size: 2.4, tint: '#d89a84' });
  M.pbrick = tmat('brick_wall_006', { size: 3, tint: '#b8aca2' }); M.block = tmat('concrete_block_wall', { size: 2.4, tint: '#d8d2b8' });
  M.blockLow = tmat('concrete_block_wall', { size: 2.4, tint: '#6f8a78' }); M.cfloor = tmat('concrete_floor_02', { size: 3, tint: '#a8a29a' });
  M.plaster = tmat('painted_plaster_wall', { size: 3, tint: '#f2e0c4' }); M.plasterExt = tmat('painted_plaster_wall', { size: 4, tint: '#e8d8bc' });
  M.panel = tmat('dark_paneled_wood', { size: 2, tint: '#a8785a', rough: 0.8 }); M.parquet = tmat('herringbone_parquet', { size: 2.2, tint: '#c89a70' });
  M.marble = tmat('marble_tiles', { size: 2, tint: '#e8e0d4', rough: 0.55 }); M.soil = tmat('excavated_soil_wall', { size: 2.5, tint: '#b08a68', side: THREE.DoubleSide });
  M.soilIn = tmat('excavated_soil_wall', { size: 1.5, tint: '#c09a78', side: THREE.BackSide }); M.steel = tmat('metal_plate_02', { size: 2, tint: '#b8bcc4', metal: 0.75, rough: 0.6 });
  M.rust = tmat('rusty_metal_02', { size: 1.5, tint: '#b8a294', metal: 0.4 }); M.stoneExt = tmat('concrete_wall_008', { size: 4, tint: '#e6dcc8' });
  M.tiles = tmat('floor_tiles_06', { size: 2, tint: '#d8d0c0', rough: 0.7 }); M.gplaster = tmat('grey_plaster', { size: 3, tint: '#c8c4bc' });
  M.bars = pmat('#3a3c42', { metal: 0.8, rough: 0.38, ink: true }); M.iron = pmat('#2c2a2a', { metal: 0.6, rough: 0.5 }); M.wood = pmat('#6a4228', { rough: 0.6 }); M.woodD = pmat('#4a2c1a', { rough: 0.55 });
  M.white = pmat('#ece6da', { rough: 0.6 }); M.mattress = pmat('#9aa4b0', { rough: 0.9 }); M.blanket = pmat('#5a6a7c', { rough: 0.95 }); M.pillow = pmat('#e8e2d6', { rough: 0.9 });
  M.porc = pmat('#e8eaea', { rough: 0.25 }); M.gold = new THREE.MeshStandardMaterial({ color: lin('#f0b830'), metalness: 1, roughness: 0.28 }); SECT.push(M.gold);
  M.cash = pmat('#7a9a68', { rough: 0.8 }); M.band = pmat('#e8dcc0'); M.glass = new THREE.MeshPhysicalMaterial({ color: lin('#b8d0d8'), roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false, metalness: 0 }); SECT.push(M.glass);
  M.dark = pmat('#18161a', { rough: 0.9 }); M.green = pmat('#2f5a3a'); M.navy = pmat('#1e2a48'); M.brass = new THREE.MeshStandardMaterial({ color: lin('#d8a848'), metalness: 1, roughness: 0.3 }); SECT.push(M.brass);
  M.roof = tmat('concrete_floor_02', { size: 6, tint: '#8a8680' }); M.wire = pmat('#8a8c92', { metal: 0.8, rough: 0.4 });
  M.winGlow = new THREE.MeshStandardMaterial({ color: lin('#2a2a30'), emissive: lin('#ffc878'), emissiveIntensity: 0.0, roughness: 0.3 }); SECT.push(M.winGlow);
  M.puddle = new THREE.MeshStandardMaterial({ color: lin('#4a4a58'), roughness: 0.04, metalness: 0.6, transparent: true, opacity: 0.55, depthWrite: false }); SECT.push(M.puddle);
}
makeMats();

// ------------------------------------------------------------------------------------------ geometry helpers
// box with metre UVs: faces px,nx,py,ny,pz,nz
export function boxGeo(w, h, d, size = 2) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / size, uv.getY(i) * dims[f][1] / size); } return g; }
export function box(parent, x0, y0, z0, x1, y1, z1, mat, o = {}) { const w = x1 - x0, h = y1 - y0, d = z1 - z0; if (w <= 0.001 || h <= 0.001 || d <= 0.001) return null;
  const m = new THREE.Mesh(boxGeo(w, h, d, mat.userData.size || 2), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = o.shadow ?? true; m.receiveShadow = true; if (o.name) m.name = o.name; parent.add(m); return m; }
// wall from (x0,z0) to (x1,z1) axis-aligned, thickness t, with holes [[u0,u1,y0,y1]] along its length
export function wall(parent, x0, z0, x1, z1, y0, y1, t, mat, holes = [], o = {}) {
  const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0); const L0 = alongX ? Math.min(x0, x1) : Math.min(z0, z1), L1 = alongX ? Math.max(x0, x1) : Math.max(z0, z1); const c = alongX ? z0 : x0;
  const seg = (a, b, ya, yb) => alongX ? box(parent, a, ya, c - t / 2, b, yb, c + t / 2, mat, o) : box(parent, c - t / 2, ya, a, c + t / 2, yb, b, mat, o);
  const hs = holes.slice().sort((p, q) => p[0] - q[0]); let u = L0;
  for (const [a, b, ya, yb] of hs) { seg(u, a, y0, y1); seg(a, b, y0, ya); seg(a, b, yb, y1); u = b; } seg(u, L1, y0, y1); }
function cyl(parent, r, h, x, y, z, mat, seg = 12, o = {}) { const m = new THREE.Mesh(new THREE.CylinderGeometry(o.r1 ?? r, r, h, seg), mat); m.position.set(x, y + h / 2, z); m.castShadow = o.shadow ?? true; m.receiveShadow = true; parent.add(m); return m; }
function bars(parent, x0, z0, x1, z1, y0, y1, gap = 0.13, r = 0.016, o = {}) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / gap)); const g = new THREE.CylinderGeometry(r, r, y1 - y0, 8);
  const im = new THREE.InstancedMesh(g, M.bars, n + 1); const mm = new THREE.Matrix4(); for (let i = 0; i <= n; i++) { const u = i / n; mm.makeTranslation(x0 + (x1 - x0) * u, (y0 + y1) / 2, z0 + (z1 - z0) * u); im.setMatrixAt(i, mm); } im.castShadow = true; parent.add(im);
  if (o.rails !== false) for (const y of o.rails || [y0 + 0.08, y1 - 0.08, (y0 + y1) / 2]) { const rl = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0) + 0.04 || 0.05, 0.05, Math.abs(z1 - z0) + 0.04 || 0.05), M.bars); rl.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); rl.castShadow = true; parent.add(rl); }
  return im; }
export function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export function sign(parent, text, w, h, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (g, W, H) => { g.fillStyle = o.bg || '#1e2a48'; g.fillRect(0, 0, W, H); if (o.border) { g.strokeStyle = o.border; g.lineWidth = H * 0.06; g.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H - H * 0.1); }
    g.fillStyle = o.fg || '#f2e6c8'; g.font = `${o.weight || 900} ${Math.round(H * (o.fs || 0.55))}px ${o.font || 'Nunito'}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H * 0.53); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: o.glow ? lin('#ffffff') : undefined, emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0, transparent: !!o.transparent })); SECT.push(m.material); parent.add(m); return m; }
const models = {};
export async function model(name, dir = 'assets3') { if (!models[name]) models[name] = GL.loadAsync(`/${dir}/models/${name}/${name}.gltf`).then(g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { SECT.push(m); if (m.map) m.map.anisotropy = 8; }); } }); return g.scene; });
  return (await models[name]).clone(true); }
export async function place(parent, name, x, y, z, o = {}) { try { const m = await model(name, o.dir); m.position.set(x, y, z); m.rotation.y = o.ry || 0; if (o.s) m.scale.setScalar(o.s); if (o.sv) m.scale.set(...o.sv); parent.add(m); return m; } catch (e) { console.warn('model', name, e.message); return null; } }
function roof(parent, x0, z0, x1, z1, y, o = {}) { const g = new THREE.Group(); box(g, x0 - 0.3, y, z0 - 0.3, x1 + 0.3, y + 0.35, z1 + 0.3, o.mat || M.roof); if (o.parapet !== false) { const p = 0.9; wall(g, x0, z0, x1, z0, y, y + p, 0.3, o.pm || M.roof); wall(g, x0, z1, x1, z1, y, y + p, 0.3, o.pm || M.roof); wall(g, x0, z0, x0, z1, y, y + p, 0.3, o.pm || M.roof); wall(g, x1, z0, x1, z1, y, y + p, 0.3, o.pm || M.roof); }
  parent.add(g); ROOFS.push({ g, box: [x0, x1, z0, z1], y }); return g; }

// ------------------------------------------------------------------------------------------ the sets
export const P = {};   // named props for animation
export async function build() {
  const W = G.root;
  // ---------------- ground / streets
  const street = new THREE.Group(); W.add(street); G.street = street;
  box(street, -80, -0.3, -5, 150, 0.0, 5, M.asphalt, { shadow: false });
  box(street, -80, -0.3, -9, 150, 0.14, -5, M.walk, { shadow: false }); box(street, -80, -0.3, 5, 150, 0.14, 9, M.walk, { shadow: false });
  box(street, 12, -0.3, -100, 20, 0.0, -9, M.asphalt, { shadow: false }); box(street, 66, -0.3, -100, 74, 0.0, -9, M.asphalt, { shadow: false });   // West Lane, East Street
  box(street, 10, -0.3, -100, 12, 0.14, -9, M.walk, { shadow: false }); box(street, 74, -0.3, -100, 76, 0.14, -9, M.walk, { shadow: false });
  box(street, 20, -0.3, -38.5, 66, 0.02, -34, M.cobble, { shadow: false });   // alley
  box(street, 20, -0.3, -100, 66, 0.0, -80, M.asphalt, { shadow: false });   // north lot
  // road markings (centre dashes)
  const dash = pmat('#d8cfb8', { rough: 0.8 }); for (let x = -76; x < 148; x += 6) box(street, x, 0.0, -0.08, x + 3, 0.012, 0.08, dash, { shadow: false });
  // far ground
  const far = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), pmat('#7a7466', { rough: 1 })); far.rotation.x = -Math.PI / 2; far.position.y = -0.32; far.receiveShadow = true; W.add(far); G.far = far;
  // ---------------- filler city blocks (keep the skyline full)
  const city = new THREE.Group(); W.add(city); G.city = city;
  const facade = (x0, z0, x1, z1, h, col, seed) => { const m = tmat(seed % 2 ? 'plastered_wall' : 'brick_wall_006', { size: 3.5, tint: col }); box(city, x0, 0, z0, x1, h, z1, m);
    const wm = M.winGlow; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 1.5, 0.08), wm, 400); let n = 0; const mm = new THREE.Matrix4();
    for (let y = 2.2; y < h - 1.5; y += 3.2) { for (let x = x0 + 1.4; x < x1 - 1; x += 2.6) { for (const z of [z0 - 0.02, z1 + 0.02]) { if (n < 400) { mm.makeTranslation(x, y, z); im.setMatrixAt(n++, mm); } } } for (let z = z0 + 1.4; z < z1 - 1; z += 2.6) for (const x of [x0 - 0.02, x1 + 0.02]) { if (n < 400) { mm.makeRotationY(Math.PI / 2).setPosition(x, y, z); im.setMatrixAt(n++, mm); } } }
    im.count = n; city.add(im); };
  facade(-60, -40, -30, -9, 16, '#e0c8a8', 1); facade(-28, -40, 8, -9, 12, '#c8a890', 2); facade(78, -40, 110, -9, 14, '#d8b898', 3); facade(112, -40, 140, -9, 18, '#c8b8a8', 4);
  facade(-60, 9, -20, 40, 14, '#d8c0a0', 5); facade(-18, 9, 26, 40, 10, '#c8a088', 6); facade(62, 9, 100, 40, 15, '#e0c8b0', 7); facade(102, 9, 140, 40, 11, '#c0a890', 8);
  facade(-30, -95, 8, -45, 9, '#b8a898', 9); facade(78, -95, 120, -45, 10, '#c8b098', 10); facade(24, -130, 70, -102, 12, '#b8aca0', 11);
  // street lamps + benches + kiosk
  for (const x of [8, 26, 44, 62, 80]) { await place(street, 'street_lamp_02', x, 0.14, -7.6, { dir: 'assets', ry: Math.PI / 2 }); await place(street, 'street_lamp_02', x + 9, 0.14, 7.6, { dir: 'assets', ry: -Math.PI / 2 }); }
  // newspaper vending box in the alley (by the bank's back door) and a kiosk on Main Street
  const nb = new THREE.Group(); nb.position.set(36.2, 0.02, -34.55); nb.rotation.y = Math.PI; W.add(nb); P.paperBox = nb;
  box(nb, -0.28, 0, -0.22, 0.28, 0.95, 0.22, pmat('#2a5aa8', { rough: 0.5, ink: true })); box(nb, -0.24, 0.5, 0.215, 0.24, 0.88, 0.23, M.glass, { shadow: false });
  P.paperFront = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.36), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 })); P.paperFront.position.set(0, 0.69, 0.2235); nb.add(P.paperFront); SECT.push(P.paperFront.material);

  // ---------------- CITY BANK
  const bank = new THREE.Group(); W.add(bank); G.bank = bank; const B = LAYOUT.bank, BH = 11;
  wall(bank, B.x0, B.z0, B.x1, B.z0, 0, BH, 0.5, M.brick, [[32.6, 34.2, 0.02, 2.3]]);   // back wall: red brick, no windows, one iron door
  wall(bank, B.x0, B.z0, B.x0, B.z1, 0, BH, 0.5, M.pbrick); wall(bank, B.x1, B.z0, B.x1, B.z1, 0, BH, 0.5, M.pbrick);
  const fh = []; for (const x of [30.5, 34.5, 41.5, 45.5, 52.5]) fh.push([x, x + 2.4, 1.0, 4.6]); fh.push([37.6, 39.4, 0.15, 3.4]);
  wall(bank, B.x0, B.z1, B.x1, B.z1, 0, BH, 0.5, M.stoneExt, fh);
  for (const [a, b, y0, y1] of fh) { if (y0 > 0.5) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(b - a, y1 - y0), M.glass); gl.position.set((a + b) / 2, (y0 + y1) / 2, B.z1 + 0.05); bank.add(gl); } }
  for (const x of [29.8, 33.8, 40.9, 44.9, 51.9, 55.9]) { cyl(bank, 0.32, 7.2, x + 0.1, 0.14, B.z1 + 0.75, M.white, 18); }
  box(bank, B.x0 - 0.4, 7.2, B.z1 + 0.2, B.x1 + 0.4, 8.0, B.z1 + 1.3, M.white); box(bank, 36.5, 0, B.z1 + 0.25, 40.5, 0.3, B.z1 + 2.2, M.white);
  const bsign = sign(bank, 'CITY BANK', 9, 1.2, { bg: '#1e2a48', fg: '#e8c060', border: '#e8c060' }); bsign.position.set(38.5, 8.9, B.z1 + 0.27);
  P.adPoster = sign(bank, 'NIGHT CLEANER WANTED', 2.0, 1.2, { bg: '#f4ecd8', fg: '#a8281e', fs: 0.2 }); P.adPoster.position.set(46.7, 2.6, B.z1 + 0.09); P.adPoster.visible = false;
  box(bank, B.x0, -0.3, B.z0, B.x1, 0.02, B.z1, M.marble, { shadow: false });   // floor
  // iron back door
  P.bankDoor = box(bank, 32.6, 0.02, B.z0 - 0.27, 34.2, 2.3, B.z0 - 0.2, M.rust); box(bank, 33.85, 1.0, B.z0 - 0.34, 33.95, 1.25, B.z0 - 0.27, M.iron);
  // vault room
  const VL = LAYOUT.vault; const vault = new THREE.Group(); bank.add(vault); G.vault = vault;
  wall(vault, VL.x0, VL.z1, VL.x1, VL.z1, 0, 4.2, 0.6, M.steel, [[42.0, 44.0, 0.05, 2.05]]);   // vault front wall with round-door opening (square cut, door covers it)
  wall(vault, VL.x0, VL.z0, VL.x0, VL.z1, 0, 4.2, 0.6, M.steel); wall(vault, VL.x1, VL.z0, VL.x1, VL.z1, 0, 4.2, 0.6, M.steel);
  box(vault, VL.x0, 4.2, VL.z0, VL.x1, 4.5, VL.z1, M.steel); ROOFS.push({ g: vault.children[vault.children.length - 1], box: [VL.x0, VL.x1, VL.z0, VL.z1], y: 4.2 });
  box(vault, VL.x0 + 0.3, 0.02, VL.z0 + 0.3, VL.x1 - 0.3, 0.04, VL.z1 - 0.3, M.tiles, { shadow: false });
  // round door, a foot thick, hinged on its west edge
  const vd = new THREE.Group(); vd.position.set(42.0, 1.05, VL.z1 + 0.32); vault.add(vd); P.vaultDoor = vd;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.3, 48).rotateX(Math.PI / 2), pmat('#c0c4cc', { metal: 0.85, rough: 0.32, ink: true })); disc.position.set(1.0, 0, 0.15); disc.castShadow = true; vd.add(disc);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 10).rotateX(Math.PI / 2), M.brass); b.position.set(1.0 + Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.17); vd.add(b); }
  const wheel = new THREE.Group(); wheel.position.set(1.0, 0, 0.35); vd.add(wheel); P.vaultWheel = wheel; wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 10, 32), M.brass));
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8), M.brass); s.rotation.z = i * Math.PI / 3; wheel.add(s); }
  // six-number lock: a panel with 6 dials
  const lock = canvasTex(512, 160, (g, W2, H2) => { g.fillStyle = '#20242a'; g.fillRect(0, 0, W2, H2); for (let i = 0; i < 6; i++) { g.fillStyle = '#e8e2d0'; g.fillRect(18 + i * 82, 30, 66, 100); g.fillStyle = '#20242a'; g.font = '900 78px Nunito'; g.textAlign = 'center'; g.fillText('0', 51 + i * 82, 108); } });
  const lk = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.19), new THREE.MeshStandardMaterial({ map: lock, roughness: 0.4, metalness: 0.3 })); lk.position.set(1.0, 0.55, 0.305); vd.add(lk); SECT.push(lk.material); P.lock = lk;
  // the door's edge shows its thickness when open
  // shelves with gold and cash (instanced so a "missing" bar is just a hidden instance)
  const shelf = pmat('#8a8e96', { metal: 0.25, rough: 0.6 }); const shelves = [];
  for (const [x0, x1, z] of [[38.4, 45.4, -33.2], [46.2, 51.6, -33.2]]) { for (const y of [0.35, 1.0, 1.65, 2.3]) box(vault, x0, y, z, x1, y + 0.04, z + 0.55, shelf); for (const x of [x0, x1 - 0.05]) box(vault, x, 0, z, x + 0.05, 2.6, z + 0.55, shelf); shelves.push([x0, x1, z]); }
  for (const [z0, z1, x] of [[-32.2, -26.4, 51.45]]) { for (const y of [0.35, 1.0, 1.65, 2.3]) box(vault, x - 0.55, y, z0, x, y + 0.04, z1, shelf); }
  const barG = new THREE.BoxGeometry(0.26, 0.075, 0.12); barG.translate(0, 0.0375, 0); const cashG = new THREE.BoxGeometry(0.16, 0.12, 0.07); cashG.translate(0, 0.06, 0);
  const goldI = new THREE.InstancedMesh(barG, M.gold, 520), cashI = new THREE.InstancedMesh(cashG, M.cash, 400); const mm = new THREE.Matrix4(); let ng = 0, nc = 0; P.goldSlots = []; P.cashSlots = [];
  for (const [x0, x1, z] of shelves) for (const y of [0.39, 1.04, 1.69, 2.34]) { const gold = y < 1.2; for (let x = x0 + 0.25; x < x1 - 0.2; x += gold ? 0.3 : 0.2) for (const dz of [0.15, 0.38]) { if (gold) { for (const lay of [0, 1]) { mm.makeTranslation(x, y + lay * 0.075, z + dz); goldI.setMatrixAt(ng, mm); P.goldSlots.push({ i: ng, p: V(x, y + lay * 0.075, z + dz) }); ng++; } } else { for (const lay of [0, 1, 2]) { mm.makeTranslation(x, y + lay * 0.12, z + dz); cashI.setMatrixAt(nc, mm); P.cashSlots.push({ i: nc, p: V(x, y + lay * 0.12, z + dz) }); nc++; } } } }
  goldI.count = ng; cashI.count = nc; goldI.castShadow = cashI.castShadow = true; vault.add(goldI, cashI); P.goldI = goldI; P.cashI = cashI;
  P.vaultCams = [await place(vault, 'security_camera_02', 38.7, 3.9, -25.6, { ry: Math.PI * 0.75 }), await place(vault, 'security_camera_02', 51.3, 3.9, -25.6, { ry: -Math.PI * 0.75 })];
  // the tunnel mouth in the vault's darkest corner (NE), a loose floor tile
  P.vaultHole = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2), M.dark); P.vaultHole.position.set(45.6, 0.045, -32.0); vault.add(P.vaultHole); P.vaultHole.visible = false;
  P.vaultTile = box(vault, 45.15, 0.03, -32.45, 46.05, 0.07, -31.55, M.tiles);
  // lobby: teller counter, desks, rope posts
  box(bank, 30, 0, -19.5, 50, 1.1, -18.8, M.woodD); box(bank, 30, 1.1, -19.5, 50, 1.16, -18.6, M.marble); for (let x = 31; x < 50; x += 3) box(bank, x, 1.16, -19.2, x + 0.04, 2.2, -19.16, M.brass);
  const glassP = new THREE.Mesh(new THREE.PlaneGeometry(20, 1.0), M.glass); glassP.position.set(40, 1.7, -19.18); bank.add(glassP);
  await place(bank, 'metal_office_desk', 52.5, 0.02, -14, { dir: 'assets', ry: -Math.PI / 2 }); P.hrDesk = V(52.5, 0, -14);
  await place(bank, 'WoodenChair_01', 51.3, 0.02, -14, { dir: 'assets', ry: Math.PI / 2 }); await place(bank, 'WoodenChair_01', 53.7, 0.02, -14, { dir: 'assets', ry: -Math.PI / 2 });
  await place(bank, 'wall_clock', 40, 3.2, -24.6, { dir: 'assets' });
  // second (new) vault on the west side, used after the move
  const nv = new THREE.Group(); bank.add(nv); G.newVault = nv; wall(nv, 28.5, -24, 36, -24, 0, 4.2, 0.5, M.steel, [[31.2, 33.4, 0.05, 2.1]]); wall(nv, 36, -33.6, 36, -24, 0, 4.2, 0.5, M.steel); nv.visible = false;
  roof(bank, B.x0, B.z0, B.x1, B.z1, BH, { pm: M.stoneExt });

  // ---------------- ALLEY dressing
  const alley = new THREE.Group(); W.add(alley); G.alley = alley;
  for (const [x, z, ry] of [[24, -37.6, 0], [29.5, -37.8, 0.4], [55, -34.6, 1.2], [61, -37.7, 0.3]]) await place(alley, 'trashbag', x, 0.02, z, { ry, s: 1 });
  for (const [x, z] of [[22.5, -34.8], [57.5, -37.9], [58.3, -37.9]]) await place(alley, 'Barrel_01', x, 0.02, z, { s: 0.9 });
  P.alleyLamp = await place(alley, 'industrial_wall_lamp', 33.4, 3.2, -34.3, { ry: 0 }); await place(alley, 'industrial_wall_lamp', 52, 3.6, -38.3, { ry: Math.PI });
  for (const [x, z, s] of [[30, -36.2, 1.6], [42, -35.4, 1.1], [49.5, -37.1, 1.4], [58, -36, 0.9]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(s, 24).rotateX(-Math.PI / 2), M.puddle); p.position.set(x, 0.03, z); p.scale.z = 0.55; alley.add(p); }
  box(alley, 44.6, 0.02, -36.6, 45.4, 0.035, -35.8, M.iron);   // drain
  P.rats = []; for (let i = 0; i < 3; i++) { const r = await place(alley, 'street_rat', 30 + i * 10, 0.02, -37.9, { s: 1.8 }); P.rats.push(r); }

  // ---------------- PRISON
  const pr = new THREE.Group(); W.add(pr); G.prison = pr; const PR = LAYOUT.prison, PH = 9.5;
  // outer walls; south wall faces the alley with one small barred window per cell
  const cells = []; for (let i = 0; i < 9; i++) cells.push(32 + 3 * i);   // cell x0s: 32..56, prof = 44
  const swH = cells.map(x0 => [x0 + 2.2, x0 + 2.95, LAYOUT.win.y0, LAYOUT.win.y1]);
  wall(pr, PR.x0, PR.z1, PR.x1, PR.z1, 0, PH, 0.5, M.pbrick, swH);
  for (const x0 of cells) { bars(pr, x0 + 2.2, PR.z1 - 0.05, x0 + 2.95, PR.z1 - 0.05, LAYOUT.win.y0, LAYOUT.win.y1, 0.12, 0.012, { rails: [] }); }
  wall(pr, PR.x0, PR.z0, PR.x1, PR.z0, 0, PH, 0.5, M.pbrick); wall(pr, PR.x0, PR.z0, PR.x0, PR.z1, 0, PH, 0.5, M.pbrick);
  wall(pr, PR.x1, PR.z0, PR.x1, PR.z1, 0, PH, 0.5, M.pbrick, [[LAYOUT.gate.z - 3, LAYOUT.gate.z + 3, 0, 4.2]]);
  // razor wire
  const wire = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 200 }, (_, i) => V(PR.x0 + i * (PR.x1 - PR.x0) / 199, PH + 0.35 + Math.sin(i * 1.3) * 0.18, PR.z1 + Math.cos(i * 1.3) * 0.18))), 600, 0.012, 4); pr.add(new THREE.Mesh(wire, M.wire));
  P.gate = await place(pr, 'large_iron_gate', PR.x1 + 0.3, 0, LAYOUT.gate.z, { ry: -Math.PI / 2, s: 1.0 });
  const gs = sign(pr, 'STATE PRISON', 5, 0.8, { bg: '#2a2e36', fg: '#e8dcc0' }); gs.position.set(PR.x1 + 0.27, 5.2, LAYOUT.gate.z); gs.rotation.y = Math.PI / 2;
  // floor
  box(pr, PR.x0, -0.3, PR.z0, PR.x1, 0.02, PR.z1, M.cfloor, { shadow: false });
  // south cell row + corridor + north cell row
  const cz0 = LAYOUT.cell.z0, cz1 = LAYOUT.cell.z1 - 0.0, CH = 3.0; G.cells = [];
  for (const x0 of cells) { const c = new THREE.Group(); pr.add(c); G.cells.push(c);
    wall(c, x0, cz0, x0, PR.z1 - 0.25, 0, CH, 0.22, M.block); box(c, x0 + 0.11, 0.02, cz0, x0 + 3, 0.04, PR.z1 - 0.25, M.cfloor, { shadow: false });
    box(c, x0, 0.04, PR.z1 - 0.27, x0 + 3, 1.0, PR.z1 - 0.24, M.blockLow, { shadow: false });
    bars(c, x0 + 0.12, cz0, x0 + 2.9, cz0, 0.02, CH, 0.13, 0.017); box(c, x0, CH, cz0 - 0.12, x0 + 3, CH + 0.25, PR.z1 - 0.25, M.block); }
  wall(pr, 59, cz0, 59, PR.z1 - 0.25, 0, CH, 0.22, M.block);
  ROOFS.push(...G.cells.map((c, i) => ({ g: c.children[c.children.length - 1], box: [cells[i], cells[i] + 3, cz0, PR.z1], y: CH })));
  const cnz0 = -49.5; for (let i = 0; i < 9; i++) { const x0 = 32 + 3 * i; wall(pr, x0, cnz0, x0, -46, 0, CH, 0.22, M.block); bars(pr, x0 + 0.12, -46, x0 + 2.9, -46, 0.02, CH, 0.13, 0.017); }
  wall(pr, 24, cnz0, 66, cnz0, 0, CH, 0.3, M.block); box(pr, 24, CH, cnz0, 59, CH + 0.25, -46.1, M.block);
  // corridor dressing: lights, drain, painted line
  for (let x = 30; x < 60; x += 6) await place(pr, 'caged_hanging_light', x, CH + 1.4, -44.25, { s: 1 });
  P.drain = box(pr, 44.7, 0.02, -44.65, 45.3, 0.035, -44.05, M.iron); box(pr, 24.3, 0.021, -46.0, 59, 0.03, -45.85, pmat('#c8a83a', { rough: 0.8 }), { shadow: false });
  // upper walls of the corridor block (cheap)
  box(pr, 24, CH + 0.25, cnz0, 59, PH - 0.3, PR.z1 - 0.25, M.gplaster).visible = false;
  // guard station (west end of the corridor)
  const gst = new THREE.Group(); pr.add(gst); G.station = gst;
  box(gst, 24.3, 0, -46.2, 29.5, 1.0, -45.6, M.woodD); box(gst, 24.3, 1.0, -46.25, 29.5, 1.05, -45.55, M.tiles);
  P.coffee = new THREE.Group(); P.coffee.position.set(27.2, 1.05, -45.92); gst.add(P.coffee); const cm = pmat('#3a3e46', { metal: 0.4, rough: 0.4, ink: true });
  box(P.coffee, -0.2, 0, -0.18, 0.2, 0.48, 0.18, cm); box(P.coffee, -0.14, 0.06, 0.0, 0.14, 0.1, 0.2, M.iron); box(P.coffee, -0.06, 0.38, 0.17, 0.06, 0.44, 0.19, pmat('#e8e0d0'));
  P.coffeeLed = box(P.coffee, 0.1, 0.38, 0.18, 0.14, 0.42, 0.19, new THREE.MeshStandardMaterial({ color: '#300', emissive: lin('#ff2a1a'), emissiveIntensity: 2.2 }), { shadow: false });
  P.coffeePot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.14, 16), M.glass.clone()); P.coffeePot.position.set(0, 0.17, 0.07); P.coffee.add(P.coffeePot);
  P.coffeeFill = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.06, 0.06, 16), pmat('#2a1408', { rough: 0.2 })); P.coffeeFill.position.set(0, 0.13, 0.07); P.coffee.add(P.coffeeFill); P.coffeeFill.visible = false;
  for (const x of [25.0, 25.3, 28.6]) cyl(gst, 0.045, 0.1, x, 1.05, -45.85, pmat('#e8e2d6'), 14);
  await place(gst, 'metal_office_desk', 26.5, 0.02, -48.0, { dir: 'assets', ry: 0 }); await place(gst, 'SchoolChair_01', 26.5, 0.02, -47.0, { ry: Math.PI });
  await place(gst, 'vintage_radio_transceiver', 25.6, 0.78, -48.2, {}); await place(gst, 'wall_clock', 27.5, 2.4, -49.3, { dir: 'assets' });
  // cell furniture: prof's cell + neighbours
  const PC = new THREE.Group(); pr.add(PC); G.profCell = PC; const BD = LAYOUT.bed;
  P.bed = new THREE.Group(); PC.add(P.bed);
  const bedFrame = await place(P.bed, 'old_bed_frame', 0, 0, 0, {}); if (bedFrame) { const bb = new THREE.Box3().setFromObject(bedFrame); const sz = bb.getSize(V()); const sx = (BD.x1 - BD.x0) / Math.max(sz.x, sz.z), long = sz.x > sz.z; bedFrame.scale.setScalar(sx); if (!long) bedFrame.rotation.y = Math.PI / 2; const b2 = new THREE.Box3().setFromObject(bedFrame); const c = b2.getCenter(V()); bedFrame.position.set((BD.x0 + BD.x1) / 2 - c.x, -b2.min.y, (BD.z0 + BD.z1) / 2 - c.z); P.bedTop = b2.max.y - b2.min.y; }
  P.mattress = box(P.bed, BD.x0 + 0.05, 0.36, BD.z0 + 0.03, BD.x1 - 0.05, 0.5, BD.z1 - 0.03, M.mattress); P.blanket = box(P.bed, BD.x0 + 0.7, 0.5, BD.z0 + 0.02, BD.x1 - 0.04, 0.53, BD.z1 - 0.02, M.blanket);
  P.pillow = box(P.bed, BD.x0 + 0.1, 0.5, BD.z0 + 0.12, BD.x0 + 0.55, 0.6, BD.z1 - 0.12, M.pillow);
  // toilet + sink (NW corner)
  const toilet = new THREE.Group(); toilet.position.set(44.45, 0.03, -42.0); PC.add(toilet); P.toilet = toilet;
  { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 20), M.porc); tb.position.set(0.05, 0.21, 0); tb.castShadow = true; toilet.add(tb); }
  box(toilet, -0.22, 0.3, -0.18, -0.05, 0.75, 0.18, M.porc); P.toiletSeat = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 24).rotateX(Math.PI / 2), M.porc); P.toiletSeat.position.set(0.05, 0.44, 0); toilet.add(P.toiletSeat);
  box(PC, 44.12, 0.75, -41.4, 44.45, 0.82, -40.9, M.porc); cyl(PC, 0.04, 0.75, 44.3, 0.0, -41.15, M.porc);
  // the cut brick in the south wall under the bed
  P.brick = box(PC, 44.9, 0.06, -38.79, 45.2, 0.16, -38.74, tmat('red_brick_03', { size: 0.3, tint: '#b8aca2' })); P.brickHole = box(PC, 44.9, 0.06, -38.75, 45.2, 0.16, -38.72, M.dark, { shadow: false }); P.brickHole.visible = false;
  // window light shaft target, mop in the corner
  P.cellMop = new THREE.Group(); P.cellMop.position.set(46.75, 0.03, -42.2); PC.add(P.cellMop);
  // neighbour beds
  for (const x0 of [41, 47, 38, 50]) { box(pr, x0 + 0.15, 0.36, -39.9, x0 + 2.05, 0.5, -39.06, M.mattress); box(pr, x0 + 0.15, 0, -39.9, x0 + 0.2, 0.36, -39.06, M.iron); box(pr, x0 + 2.0, 0, -39.9, x0 + 2.05, 0.36, -39.06, M.iron); box(pr, x0 + 0.2, 0.5, -39.85, x0 + 0.65, 0.6, -39.1, M.pillow); }
  roof(pr, PR.x0, PR.z0, PR.x1, PR.z1, PH, { parapet: true, pm: M.pbrick });
  // yard: chain-link around the east lot, guard line-up spot outside the gate
  // ---------------- JUSTICE BUILDING (courtroom + holding cell)
  const ju = new THREE.Group(); W.add(ju); G.justice = ju; const JX0 = 30, JX1 = 60, JZ0 = 9.2, JZ1 = 42, JH = 8;
  const jwin = []; for (let z = 18.5; z < 36; z += 4.5) jwin.push([z, z + 2.0, 2.2, 6.2]);
  wall(ju, JX0, JZ0, JX0, JZ1, 0, JH, 0.5, M.stoneExt, jwin); wall(ju, JX1, JZ0, JX1, JZ1, 0, JH, 0.5, M.stoneExt); wall(ju, JX0, JZ1, JX1, JZ1, 0, JH, 0.5, M.stoneExt);
  wall(ju, JX0, JZ0, JX1, JZ0, 0, JH, 0.5, M.stoneExt, [[49.8, 52.2, 0.15, 3.6], [41.2, 43.4, 1.4, 3.2], [33, 35, 1.4, 3.2], [55, 57, 1.4, 3.2]]);
  bars(ju, 41.2, JZ0 + 0.05, 43.4, JZ0 + 0.05, 1.4, 3.2, 0.12, 0.014, { rails: [] });
  for (const x of [32, 36.5, 46, 54.5, 58.5]) cyl(ju, 0.36, 7.0, x, 0.14, JZ0 - 0.9, M.white, 18);
  box(ju, JX0 - 0.5, 7.0, JZ0 - 1.5, JX1 + 0.5, 7.9, JZ0 + 0.1, M.white); const stepM = pmat('#b9ab96', { rough: 0.85 }); for (let i = 0; i < 4; i++) box(ju, 47 - i * 0.0, 0.14 + i * 0.0, JZ0 - 2.4 + i * 0.5, 55, 0.14 + (i + 1) * 0.12, JZ0 - 1.9 + i * 0.5, stepM);   // warm stone steps (were near-white in the sun)
  const js = sign(ju, 'COURTHOUSE', 10, 1.1, { bg: '#e8dcc4', fg: '#3a2e24' }); js.position.set(45, 7.45, JZ0 - 1.52); js.rotation.y = Math.PI;
  box(ju, JX0, -0.3, JZ0, JX1, 0.02, JZ1, M.parquet, { shadow: false });
  // courtroom interior walls
  const C = LAYOUT.court; const cr = new THREE.Group(); ju.add(cr); G.court = cr;
  wall(cr, C.x0, C.z0, C.x1, C.z0, 0, 7, 0.3, M.plaster); wall(cr, C.x0, C.z1, C.x1, C.z1, 0, 7, 0.3, M.plaster, [[44, 46.4, 0.02, 2.6]]);
  wall(cr, C.x0, C.z0, C.x0, C.z1, 0, 7, 0.3, M.plaster, jwin); wall(cr, C.x1, C.z0, C.x1, C.z1, 0, 7, 0.3, M.plaster);
  for (const [a, b] of [[C.x0 + 0.16, C.x0 + 0.24], [C.x1 - 0.24, C.x1 - 0.16]]) box(cr, a, 0, C.z0, b, 1.25, C.z1, M.panel);
  box(cr, C.x0, 0, C.z0 + 0.16, C.x1, 1.25, C.z0 + 0.24, M.panel);
  for (const [a, b] of jwin) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 4.0), M.glass); gl.rotation.y = Math.PI / 2; gl.position.set(JX0 - 0.05, 4.2, (a + b) / 2); cr.add(gl); }
  // judge's bench: platform + front panel, judge chair
  box(cr, 40.5, 0, 16.4, 49.5, 0.9, 19.8, M.woodD); box(cr, 41, 0.9, 19.45, 49, 1.68, 19.8, M.panel); box(cr, 40.8, 1.68, 19.0, 49.2, 1.75, 19.9, M.woodD); box(cr, 41, 0, 19.8, 49, 0.9, 19.85, M.panel);
  P.judgeSeat = V(45.0, 0.9, 18.05); await place(cr, 'ArmChair_01', 45.0, 0.9, 17.75, { dir: 'assets', ry: 0 });
  P.gavelBlock = cyl(cr, 0.07, 0.03, 44.3, 1.75, 19.35, M.woodD, 20);
  const seal = new THREE.Mesh(new THREE.CircleGeometry(0.9, 48), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (g) => { g.fillStyle = '#c8a050'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.fillStyle = '#1e2a48'; g.beginPath(); g.arc(256, 256, 205, 0, 7); g.fill(); g.strokeStyle = '#e8c060'; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 150, 0, 7); g.stroke(); g.fillStyle = '#e8c060'; g.font = '900 64px Nunito'; g.textAlign = 'center'; g.fillText('⚖', 256, 290); g.font = '900 36px Nunito'; g.fillText('JUSTICE', 256, 370); }), roughness: 0.5, metalness: 0.2 }));
  seal.position.set(45, 4.2, C.z0 + 0.17); cr.add(seal); SECT.push(seal.material);
  for (const x of [41.2, 48.8]) { cyl(cr, 0.03, 3.0, x, 0.9, 16.9, M.brass, 10); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.3, 8, 1), pmat(x < 45 ? '#1e3a7a' : '#7a1e24', { side: THREE.DoubleSide, rough: 0.9 })); fl.position.set(x + 0.47, 3.2, 16.9); fl.rotation.y = -0.3; cr.add(fl); }
  // tables, chairs, rail, gallery
  for (const [x0, x1] of [[39.4, 43.6], [46.8, 51.0]]) { box(cr, x0, 0.74, 26.0, x1, 0.79, 27.1, M.woodD); for (const x of [x0 + 0.1, x1 - 0.15]) for (const z of [26.05, 27.0]) box(cr, x, 0, z, x + 0.06, 0.74, z + 0.06, M.woodD); }
  box(cr, 34.3, 0, 29.6, 44.2, 1.0, 29.7, M.woodD); box(cr, 46.2, 0, 29.6, 55.7, 1.0, 29.7, M.woodD);
  for (let z = 30.6; z < 36.5; z += 1.5) { box(cr, 35, 0.42, z, 43.6, 0.47, z + 0.45, M.wood); box(cr, 35, 0.47, z + 0.4, 43.6, 1.0, z + 0.46, M.wood); box(cr, 46.6, 0.42, z, 55, 0.47, z + 0.45, M.wood); box(cr, 46.6, 0.47, z + 0.4, 55, 1.0, z + 0.46, M.wood); }
  // court reporter's stenotype desk
  box(cr, 49.2, 0, 21.0, 50.0, 0.66, 22.0, M.woodD); P.steno = box(cr, 49.35, 0.66, 21.25, 49.75, 0.74, 21.75, pmat('#2a2c32', { rough: 0.4, ink: true }));
  await place(cr, 'wall_clock', C.x1 - 0.18, 4.0, 27, { dir: 'assets', ry: -Math.PI / 2 }); await place(cr, 'WoodenChair_01', 50.5, 0, 21.5, { dir: 'assets', ry: -Math.PI / 2 });
  // holding cell (front, west of the lobby)
  const H0 = LAYOUT.hold; const hc = new THREE.Group(); ju.add(hc); G.holding = hc;
  wall(hc, H0.x0, H0.z0, H0.x0, H0.z1, 0, 3.2, 0.25, M.block); wall(hc, H0.x0, H0.z1, H0.x1, H0.z1, 0, 3.2, 0.25, M.block); bars(hc, H0.x1, H0.z0 + 0.1, H0.x1, H0.z1, 0.02, 3.2, 0.13, 0.017);
  box(hc, H0.x0 + 0.15, 0, 13.6, 45.4, 0.46, 15.2, M.wood); P.holdBench = V(43.0, 0.46, 14.5);
  box(hc, H0.x0, 3.2, H0.z0, H0.x1, 3.45, H0.z1, M.block); ROOFS.push({ g: hc.children[hc.children.length - 1], box: [H0.x0, H0.x1, H0.z0, H0.z1], y: 3.2 });
  roof(ju, JX0, JZ0, JX1, JZ1, JH, { pm: M.stoneExt });

  // ---------------- UNDERGROUND: soil block for the section view + the tunnel
  const ug = new THREE.Group(); W.add(ug); G.under = ug;
  const soil = box(ug, 30, -40, -72, 62, -0.36, 52, M.soil, { shadow: false });   // top 6 cm under the floor slabs; the ground plane drops to -0.7 during the section view (both were coplanar at -0.32: z-fight flicker) soil.material = M.soil;
  const tun = new THREE.Group(); ug.add(tun); G.tunnel = tun;
  const path = [V(45.05, -0.2, -39.0), V(45.05, -1.15, -38.6), V(45.2, -1.75, -37.6), V(45.4, -1.8, -35.5), V(45.5, -1.8, -33.6), V(45.6, -1.6, -32.4), V(45.6, -0.9, -32.05), V(45.6, 0.0, -32.0)];
  const curve = new THREE.CatmullRomCurve3(path, false, 'centripetal'); P.tunnelCurve = curve;
  const tg = new THREE.TubeGeometry(curve, 160, 0.46, 18, false); const uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * curve.getLength() / 1.5, uv.getY(i) * 2.9 / 1.5);
  const tube = new THREE.Mesh(tg, M.soilIn); tun.add(tube); P.tunnelTube = tube;
  // the stash chamber under the alley (gold piles up here)
  P.stash = new THREE.Group(); P.stash.position.set(45.4, -1.8, -36.0); tun.add(P.stash);
  const stashG = new THREE.InstancedMesh(barG, M.gold, 220); stashG.count = 0; P.stash.add(stashG); P.stashI = stashG;
  // glowing x-ray path (same curve)
  const glow = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.12, 10, false), new THREE.MeshBasicMaterial({ color: lin('#ffb030'), transparent: true, opacity: 0.9, depthTest: false, toneMapped: false })); glow.renderOrder = 30; glow.visible = false; ug.add(glow); P.glow = glow;
  glow.geometry.setDrawRange(0, 0); P.glowCount = glow.geometry.index.count;
  // ---------------- per-material section plane registration done by setSection()
  W.traverse(o => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { if (!SECT.includes(m)) SECT.push(m); }); } });
  return G;
}

// ------------------------------------------------------------------------------------------ runtime toggles
let secOn = false;
export function setSection(on, x = 46, extra = []) { SECTION.constant = x; if (on === secOn) return; secOn = on; const set = new Set([...SECT, ...extra]); for (const m of set) { m.clippingPlanes = on ? [SECTION] : null; m.clipShadows = true; m.needsUpdate = true; } }
export function updateRoofs(cam, force = null, hideAt = null) { for (const r of ROOFS) { const [x0, x1, z0, z1] = r.box; const inside = cam.x > x0 - 2 && cam.x < x1 + 2 && cam.z > z0 - 2 && cam.z < z1 + 2 && cam.y < r.y + 2.2; const hit = hideAt && hideAt[0] > x0 && hideAt[0] < x1 && hideAt[1] > z0 && hideAt[1] < z1; r.g.visible = hit ? false : (force ?? !inside); } }
