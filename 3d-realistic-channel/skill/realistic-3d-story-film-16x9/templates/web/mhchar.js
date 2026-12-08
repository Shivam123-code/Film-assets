// Realistic MakeHuman characters (CC0 data built by tools/mhbuild.py) -> three.js SkinnedMesh
import * as THREE from 'three';

const TL = new THREE.TextureLoader();
const TEX = new Map();
export function tex(url, srgb = true) {
  const k = url + (srgb ? '|s' : '|l');
  if (TEX.has(k)) return TEX.get(k);
  const t = TL.load('/web/' + url);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8; t.flipY = false;   // OBJ uv: v up; we flip in geometry instead
  TEX.set(k, t); return t;
}
// slight negative-free LOD bias toward blur on fine textures: kills view-dependent shimmer
export function lodBias(mat, bias) {
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <map_fragment>', `#ifdef USE_MAP\n vec4 sampledDiffuseColor = texture2D( map, vMapUv, ${bias.toFixed(2)} );\n diffuseColor *= sampledDiffuseColor;\n#endif`)
      .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', `vec3 mapN = texture2D( normalMap, vNormalMapUv, ${(bias + 0.5).toFixed(2)} ).xyz * 2.0 - 1.0;`);
  };
  mat.customProgramCacheKey = () => 'lod' + bias;
  return mat;
}

const DATA = new Map(); const GEO = new Map();
export async function loadMH(name) {
  if (DATA.has(name)) return DATA.get(name);
  const p = (async () => {
    const meta = await (await fetch(`/web/mh/${name}.json`)).json();
    const buf = await (await fetch(`/web/mh/${name}.bin`)).arrayBuffer();
    return { meta, buf };
  })();
  DATA.set(name, p); return p;
}

function arr(buf, [off, n], T) { return new T(buf, off, n); }

export function makeMaterial(m, part, look = {}) {
  let mat;
  const t = m.type;
  if (t === 'skin') {
    mat = new THREE.MeshPhysicalMaterial({ map: tex(m.map), roughness: 0.58, metalness: 0, sheen: 0.35, sheenRoughness: 0.55, sheenColor: new THREE.Color('#d0583c'), specularIntensity: 0.32, specularColor: new THREE.Color('#ffe8dc') });
    if (look.skinTint) mat.color = new THREE.Color(look.skinTint);
    lodBias(mat, 0.0);
  } else if (t === 'eye') {
    mat = new THREE.MeshPhysicalMaterial({ map: tex(m.map), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, specularIntensity: 0.5, alphaTest: 0.5 });
  } else if (t === 'hair' || t === 'eyebrows' || t === 'eyelashes') {
    mat = new THREE.MeshStandardMaterial({ map: m.map ? tex(m.map) : null, color: new THREE.Color(m.color || '#ffffff'), roughness: 0.62, metalness: 0, alphaTest: t === 'hair' ? 0.2 : 0.32, side: THREE.DoubleSide });
    if (t === 'eyelashes') mat.color.set('#2a2018');
    lodBias(mat, 0.4);
  } else {
    mat = new THREE.MeshStandardMaterial({ map: m.map ? tex(m.map) : null, color: new THREE.Color(m.color || '#ffffff'), roughness: m.rough ?? 0.86, metalness: 0, side: m.cull === false ? THREE.DoubleSide : THREE.FrontSide });
    if (m.nmap) { mat.normalMap = tex(m.nmap, false); mat.normalScale = new THREE.Vector2(0.35, 0.35); }
    if (m.alpha) mat.alphaTest = 0.4;
    lodBias(mat, 0.6);
  }
  return mat;
}

export class MHBody {
  constructor({ meta, buf }, look = {}) {
    this.meta = meta;
    this.root = new THREE.Group();
    // skeleton: identity rest rotations, positions = head offsets
    const bones = [], byName = {};
    for (const b of meta.bones) {
      const bo = new THREE.Bone(); bo.name = b.name;
      const h = new THREE.Vector3(...b.head);
      if (b.parent) { const p = byName[b.parent]; bo.position.copy(h).sub(p.userData.head); p.add(bo); }
      else { bo.position.copy(h); this.root.add(bo); }
      bo.userData.head = h; bo.userData.tail = new THREE.Vector3(...b.tail);
      bones.push(bo); byName[b.name] = bo;
    }
    this.bones = bones; this.b = byName;
    this.root.updateMatrixWorld(true);
    this.skeleton = new THREE.Skeleton(bones);
    this.meshes = []; this.mdict = {};
    meta.parts.forEach((p, pi) => {
      if (look.hide && look.hide.includes(p.name)) return;
      const gk = meta.name + '#' + pi; let g = GEO.get(gk);
      if (!g) { g = new THREE.BufferGeometry(); GEO.set(gk, g);
      const pos = arr(buf, p.pos, Float32Array);
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(arr(buf, p.nrm, Float32Array), 3));
      const uv = arr(buf, p.uv, Float32Array).slice(); for (let i = 1; i < uv.length; i += 2) uv[i] = 1 - uv[i];
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      g.setIndex(new THREE.BufferAttribute(arr(buf, p.idx, Uint32Array), 1));
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(arr(buf, p.si, Uint16Array), 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(arr(buf, p.sw, Float32Array), 4));
      if (p.morphs.length) {
        const n = pos.length / 3; const mp = [], mn = [];
        for (const m of p.morphs) {
          const idx = arr(buf, m.idx, Uint32Array), dp = arr(buf, m.dp, Float32Array), dn = arr(buf, m.dn, Float32Array);
          const A = new Float32Array(n * 3), B = new Float32Array(n * 3);
          for (let k = 0; k < idx.length; k++) { const j = idx[k] * 3; A[j] = dp[k * 3]; A[j + 1] = dp[k * 3 + 1]; A[j + 2] = dp[k * 3 + 2]; B[j] = dn[k * 3]; B[j + 1] = dn[k * 3 + 1]; B[j + 2] = dn[k * 3 + 2]; }
          const a = new THREE.BufferAttribute(A, 3); a.name = m.name; mp.push(a);
          const bb = new THREE.BufferAttribute(B, 3); bb.name = m.name; mn.push(bb);
        }
        g.morphAttributes.position = mp; g.morphAttributes.normal = mn; g.morphTargetsRelative = true;
      }
      g.computeBoundingSphere(); g.boundingSphere.radius += 1.0; }
      const mat = makeMaterial(p.mat, p, look);
      const mesh = new THREE.SkinnedMesh(g, mat);
      mesh.name = p.name; mesh.userData.kind = p.kind;
      mesh.castShadow = !['eyes', 'eyelashes', 'tongue', 'teeth'].includes(p.kind); mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      if (p.kind === 'hair') mesh.renderOrder = 2;
      this.root.add(mesh); mesh.bind(this.skeleton, new THREE.Matrix4());
      if (p.morphs.length) { mesh.updateMorphTargets(); this.meshes.push(mesh); }
      mesh.userData.zdepth = p.zdepth;
    });
    this.allMeshes = this.root.children.filter(o => o.isSkinnedMesh);
    this.height = meta.height;
  }
  morph(name, v) {
    for (const m of this.meshes) { const i = m.morphTargetDictionary[name]; if (i !== undefined) m.morphTargetInfluences[i] = v; }
  }
  clearMorphs() { for (const m of this.meshes) m.morphTargetInfluences.fill(0); }
}
