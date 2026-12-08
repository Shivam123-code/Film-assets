#!/usr/bin/env python3
"""MakeHuman (CC0 data) -> compact skinned character files for three.js.
Reads base mesh, macro targets, rig + weights, proxies (.mhclo), ARKit face units and
visemes directly; writes web/mh/<name>.json + .bin. No Blender needed.
usage: python3 -I tools/mhbuild.py cast.json [names...]"""
import sys, os, json, gzip, struct, hashlib
import numpy as np
from PIL import Image

MP = '/home/user/mh/mpfb/data'
AS = '/home/user/mh/data'
OUT = '/home/user/prison/web/mh'
os.makedirs(OUT + '/tex', exist_ok=True)

# ---------------------------------------------------------------- loaders
def load_obj(path):
    V, T, F, FT, G = [], [], [], [], []
    g = None
    for ln in open(path, encoding='utf-8', errors='ignore'):
        if ln.startswith('v '):
            V.append([float(x) for x in ln.split()[1:4]])
        elif ln.startswith('vt '):
            T.append([float(x) for x in ln.split()[1:3]])
        elif ln.startswith('g '):
            g = ln.split(None, 1)[1].strip()
        elif ln.startswith('f '):
            vs = ln.split()[1:]
            vi = [int(s.split('/')[0]) - 1 for s in vs]
            ti = [int(s.split('/')[1]) - 1 if '/' in s and s.split('/')[1] else -1 for s in vs]
            for k in range(1, len(vi) - 1):   # fan triangulate
                F.append([vi[0], vi[k], vi[k + 1]]); FT.append([ti[0], ti[k], ti[k + 1]]); G.append(g)
    return np.array(V, np.float64), np.array(T or [[0, 0]], np.float64), np.array(F, np.int64), np.array(FT, np.int64), G

_tcache = {}
def load_target(path):
    if path in _tcache: return _tcache[path]
    op = gzip.open if path.endswith('.gz') else open
    idx, d = [], []
    with op(path, 'rt') as f:
        for ln in f:
            if not ln.strip() or ln[0] == '#': continue
            w = ln.split()
            idx.append(int(w[0])); d.append([float(w[1]), float(w[2]), float(w[3])])
    r = (np.array(idx, np.int64), np.array(d, np.float64).reshape(-1, 3))
    _tcache[path] = r
    return r

MACRO = json.load(open(MP + '/targets/macrodetails/macro.json'))['macrotargets']
def interp(name, v):
    out = []
    for p in MACRO[name]['parts']:
        if p['lowest'] < v < p['highest']:
            pct = (v - p['lowest']) / (p['highest'] - p['lowest'])
            if p['low']: out.append([p['low'], 1 - pct])
            if p['high']: out.append([p['high'], pct])
    return out

def macro_stack(m):
    C = {k: interp(k, m[k]) for k in ['gender', 'age', 'muscle', 'weight', 'proportions', 'height', 'cupsize', 'firmness']}
    T = []
    for race, rw in m['race'].items():
        if rw <= 1e-4: continue
        for a in C['age']:
            for g in C['gender']:
                T.append(['macrodetails/%s-%s-%s' % (race, g[0], a[0]), rw * g[1] * a[1]])
    for g in C['gender']:
        for a in C['age']:
            for mu in C['muscle']:
                for we in C['weight']:
                    w = g[1] * a[1] * mu[1] * we[1]
                    T.append(['macrodetails/universal-%s-%s-%s-%s' % (g[0], a[0], mu[0], we[0]), w])
                    for h in C['height']:
                        T.append(['macrodetails/height/%s-%s-%s-%s-%s' % (g[0], a[0], mu[0], we[0], h[0]), w * h[1]])
                    for p in C['proportions']:
                        if a[0] != 'baby':
                            T.append(['macrodetails/proportions/%s-%s-%s-%s-%s' % (g[0], a[0], mu[0], we[0], p[0]), w * p[1]])
                    if g[0] == 'female':
                        for cu in C['cupsize']:
                            for fi in C['firmness']:
                                n = 'breast/female-%s-%s-%s-%s-%s' % (a[0], mu[0], we[0], cu[0], fi[0])
                                if 'averagecup-averagefirmness' in n: continue
                                T.append([n, a[1] * mu[1] * we[1] * cu[1] * fi[1]])
    return [t for t in T if t[1] > 0.01]

def apply_targets(V, stack):
    for name, w in stack:
        p = MP + '/targets/' + name + '.target.gz'
        if not os.path.exists(p):
            continue
        i, d = load_target(p)
        V[i] += d * w
    return V

VG = json.load(open(MP + '/mesh_metadata/basemesh_vertex_groups.json'))
def group_idx(name):
    out = []
    for a, b in VG[name]: out.extend(range(a, b + 1))
    return np.array(out, np.int64)

RIG = json.load(open(MP + '/rigs/standard/rig.default.json'))
WTS = json.load(open(MP + '/rigs/standard/weights.default.json'))['weights']

def joint_pos(spec, V):
    s = spec['strategy']
    if s == 'CUBE': return V[group_idx(spec['cube_name'])].mean(0)
    if s == 'VERTEX': return V[spec['vertex_index']]
    if s == 'MEAN': return V[np.array(spec['vertex_indices'])].mean(0)
    raise ValueError(s)

FACEU = sorted(f[:-7] for f in os.listdir(AS + '/targets/faceunits') if f.endswith('.target'))
VISEM = sorted(f[:-7] for f in os.listdir(AS + '/targets/visemes') if f.endswith('.target'))

def parse_mhclo(path):
    d = {'verts': [], 'delete': [], 'scale': {}, 'obj': None, 'mat': None, 'zdepth': 50}
    st = ''
    folder = os.path.dirname(path)
    for ln in open(path, encoding='utf-8', errors='ignore'):
        ln = ln.split('#')[0].strip()
        if not ln: continue
        w = ln.split()
        if st == 'v' and w[0].isdigit() and len(w) in (1, 9):
            if len(w) == 1: d['verts'].append(([int(w[0])] * 3, [1, 0, 0], [0, 0, 0]))
            else: d['verts'].append(([int(w[0]), int(w[1]), int(w[2])], [float(w[3]), float(w[4]), float(w[5])], [float(w[6]), float(w[7]), float(w[8])]))
            continue
        if st == 'd':
            if w[0].isdigit() or w[0] == '-':
                seq = False; v0 = None
                for t in w:
                    if t == '-': seq = True; continue
                    v1 = int(t)
                    if seq: d['delete'].extend(range(v0, v1 + 1)); seq = False
                    else: d['delete'].append(v1)
                    v0 = v1
                continue
            st = ''
        k = w[0]
        if st == 'v' and k[0].isdigit(): continue
        if k == 'obj_file': d['obj'] = os.path.join(folder, w[1])
        elif k == 'material': d['mat'] = os.path.join(folder, w[1])
        elif k in ('x_scale', 'y_scale', 'z_scale'): d['scale'][k[0]] = (int(w[1]), int(w[2]), float(w[3]))
        elif k == 'verts': st = 'v'
        elif k == 'delete_verts': st = 'd'
        elif k == 'z_depth': d['zdepth'] = int(w[1])
    return d

def parse_mhmat(path):
    m = {}
    if not path or not os.path.exists(path): return m
    folder = os.path.dirname(path)
    for ln in open(path, encoding='utf-8', errors='ignore'):
        w = ln.strip().split(None, 1)
        if len(w) < 2 or w[0].startswith('#'): continue
        k, v = w
        if k.endswith('Texture'):
            p = os.path.join(folder, os.path.basename(v.strip()))
            if os.path.exists(p): m[k] = p
        elif k in ('diffuseColor',): m[k] = [float(x) for x in v.split()]
        elif k in ('transparent', 'alphaToCoverage', 'backfaceCull'): m[k] = v.strip() == 'True'
    return m

def find_asset(kind, name, ext):
    base = os.path.join(AS, kind, name)
    p = os.path.join(base, name + ext)
    if os.path.exists(p): return p
    for f in sorted(os.listdir(base)):
        if f.endswith(ext): return os.path.join(base, f)
    raise FileNotFoundError(base + '/*' + ext)

# ---------------------------------------------------------------- textures
TEXSEEN = {}
def export_tex(src, size, gray=False, alpha=False):
    key = (src, size, gray, alpha)
    if key in TEXSEEN: return TEXSEEN[key]
    im = Image.open(src)
    hasA = im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info)
    im = im.convert('RGBA' if (alpha and hasA) else 'RGB')
    if max(im.size) > size: im = im.resize((size, size), Image.LANCZOS)
    if gray:
        a = np.asarray(im).astype(np.float32) / 255
        L = a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11
        mask = (a[..., 3] > 0.5) if a.shape[-1] == 4 else np.ones(L.shape, bool)
        med = np.median(L[mask]) if mask.any() else 0.5
        G = np.clip(L / max(med, 0.05) * 0.78, 0, 1)
        out = np.stack([G, G, G] + ([a[..., 3]] if a.shape[-1] == 4 else []), -1)
        im = Image.fromarray((out * 255).astype(np.uint8))
    h = hashlib.md5(repr(key).encode()).hexdigest()[:10]
    nm = os.path.splitext(os.path.basename(src))[0] + ('_g' if gray else '') + '_' + h + ('.png' if im.mode == 'RGBA' else '.jpg')
    p = OUT + '/tex/' + nm
    if not os.path.exists(p):
        if im.mode == 'RGBA': im.save(p, optimize=True)
        else: im.save(p, quality=90)
    TEXSEEN[key] = 'mh/tex/' + nm
    return TEXSEEN[key]

def region_tint(src, part, t2, waistY, res):
    from PIL import ImageDraw
    im = Image.open(src).convert('RGB').resize((res, res), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255
    L = a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11
    G = np.clip(L / max(np.median(L), 0.05) * 0.78, 0, 1.25)
    mask = Image.new('L', (res, res), 0); dr = ImageDraw.Draw(mask)
    V, F, FT, T = part['V'], part['F'], part['FT'], part['T']
    split = waistY + t2.get('dy', 0.06) * 10
    top = V[F, 1].mean(1) > split
    for want, val in ((True, 255), (False, 0)):
        for f, ft, tp in zip(F, FT, top):
            if tp == want:
                poly = [(T[k, 0] * res, (1 - T[k, 1]) * res) for k in ft]
                dr.polygon(poly, fill=val, outline=val, width=3)
    M = np.asarray(mask).astype(np.float32)[..., None] / 255
    def col(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
    C = M * col(t2['top']) + (1 - M) * col(t2['bottom'])
    out = np.clip(G[..., None] * C, 0, 1)
    h = hashlib.md5((src + json.dumps(t2) + str(res)).encode()).hexdigest()[:10]
    nm = OUT + '/tex/tint2_' + h + '.jpg'
    Image.fromarray((out * 255).astype(np.uint8)).save(nm, quality=90)
    return nm

# ---------------------------------------------------------------- geometry helpers
def vnormals(V, F):
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    N = np.zeros_like(V)
    for k in range(3): np.add.at(N, F[:, k], fn)
    n = np.linalg.norm(N, axis=1, keepdims=True); n[n == 0] = 1
    return N / n

def split_uv(F, FT, nV):
    """unique (v, t) corners -> new vertex ids"""
    key = F.astype(np.int64) * 1000003 + np.maximum(FT, 0)
    uk, inv = np.unique(key.ravel(), return_inverse=True)
    vsrc = uk // 1000003; tsrc = uk % 1000003
    return vsrc, tsrc, inv.reshape(F.shape)

def top4(wlist):
    """wlist: list of dict bone->w per vertex"""
    n = len(wlist)
    SI = np.zeros((n, 4), np.uint16); SW = np.zeros((n, 4), np.float32)
    for i, d in enumerate(wlist):
        it = sorted(d.items(), key=lambda kv: -kv[1])[:4]
        s = sum(w for _, w in it) or 1
        for k, (b, w) in enumerate(it):
            SI[i, k] = b; SW[i, k] = w / s
        if not it: SW[i, 0] = 1
    return SI, SW

# ---------------------------------------------------------------- build one character
def build(name, spec):
    print('building', name, flush=True)
    V0, T0, F0, FT0, G0 = load_obj(MP + '/3dobjs/base.obj')
    nB = len(V0)
    m = dict(gender=0.5, age=0.5, muscle=0.5, weight=0.5, proportions=0.5, height=0.5, cupsize=0.5, firmness=0.5,
             race=dict(asian=0.0, caucasian=1.0, african=0.0))
    m.update({k: v for k, v in spec.get('macro', {}).items() if k != 'race'})
    if 'race' in spec.get('macro', {}): m['race'] = spec['macro']['race']
    V = apply_targets(V0.copy(), macro_stack(m))
    # extra detail targets (e.g. "nose/nose-scale-horiz-incr": 0.4)
    for tname, w in spec.get('targets', {}).items():
        p = MP + '/targets/' + tname + '.target.gz'
        if os.path.exists(p):
            i, d = load_target(p); V[i] += d * w
        else: print('  missing target', tname)

    # face morphs (relative, base-vertex space)
    morphs = {}
    for u in FACEU: morphs[u] = load_target(AS + '/targets/faceunits/' + u + '.target')
    for u in VISEM: morphs[u] = load_target(AS + '/targets/visemes/' + u + '.target')
    MD = {}
    for k, (i, d) in morphs.items():
        D = np.zeros((nB, 3)); D[i] = d; MD[k] = D

    # skeleton
    bones = list(RIG.keys())
    # parents before children
    order, seen = [], set()
    def visit(b):
        if b in seen: return
        p = RIG[b]['parent']
        if p: visit(p)
        seen.add(b); order.append(b)
    for b in bones: visit(b)
    bidx = {b: i for i, b in enumerate(order)}
    heads = {b: joint_pos(RIG[b]['head'], V) for b in order}
    tails = {b: joint_pos(RIG[b]['tail'], V) for b in order}

    # base weights
    BW = [dict() for _ in range(nB)]
    for b, lst in WTS.items():
        if b not in bidx: continue
        bi = bidx[b]
        for vi, w in lst:
            if w > 1e-4: BW[vi][bi] = BW[vi].get(bi, 0) + w

    parts = []
    deleted = np.zeros(nB, bool)
    proxies = []
    for kind, pname, opts in spec.get('proxies', []):
        mh = parse_mhclo(find_asset(kind, pname, '.mhclo'))
        proxies.append((kind, pname, opts, mh))
        if mh['delete'] and not opts.get('keep_body'):
            dl = np.array([x for x in mh['delete'] if x < nB]); deleted[dl] = True

    S = 0.1   # dm -> m
    # ---- body
    bodyF = np.array([g == 'body' for g in G0])
    F = F0[bodyF]; FT = FT0[bodyF]
    Nfull = vnormals(V, F)
    keep = ~deleted[F].any(1)
    F = F[keep]; FT = FT[keep]
    parts.append(dict(kind='skin', name='body', V=V, N=Nfull, T=T0, F=F, FT=FT, W=BW, MD=MD, mat=spec.get('skin')))

    # ---- proxies
    for kind, pname, opts, mh in proxies:
        PV, PT, PF, PFT, _ = load_obj(mh['obj'])
        n = len(mh['verts'])
        if len(PV) != n: print('  vert count mismatch', pname, len(PV), n); n = min(n, len(PV))
        ref = np.array([v[0] for v in mh['verts'][:n]]); wt = np.array([v[1] for v in mh['verts'][:n]]); off = np.array([v[2] for v in mh['verts'][:n]])
        sc = np.ones(3)
        for ax, k in (('x', 0), ('y', 1), ('z', 2)):
            if ax in mh['scale']:
                a, b, s = mh['scale'][ax]
                sc[k] = abs(V[a, k] - V[b, k]) / s
        P = (V[ref] * wt[..., None]).sum(1) + off * sc
        if opts.get('inflate'):
            pass
        PFm = PF[(PF < n).all(1)]; PFTm = PFT[(PF < n).all(1)]
        W = []
        for i in range(n):
            d = {}
            for r, w in zip(ref[i], wt[i]):
                for b, bw in BW[r].items(): d[b] = d.get(b, 0) + bw * w
            W.append(d)
        PMD = {}
        if opts.get('morph', kind in ('eyebrows', 'eyelashes', 'teeth', 'tongue', 'eyes')):
            for k, D in MD.items():
                PD = (D[ref] * wt[..., None]).sum(1)
                if np.abs(PD).max() > 1e-6: PMD[k] = PD
        # faces wound inward? compare with the body normals of their reference vertices
        fn = np.cross(P[PFm[:, 1]] - P[PFm[:, 0]], P[PFm[:, 2]] - P[PFm[:, 0]])
        bn = Nfull[ref[PFm[:, 0], 0]]
        if kind not in ('eyes', 'teeth', 'tongue') and (np.einsum('ij,ij->i', fn, bn) < 0).mean() > 0.6:
            PFm = PFm[:, ::-1].copy(); PFTm = PFTm[:, ::-1].copy(); print('  flipped winding', pname)
        parts.append(dict(kind=kind, name=pname, V=P, N=vnormals(P, PFm), T=PT, F=PFm, FT=PFTm, W=W, MD=PMD,
                          mat=opts.get('mat') or mh['mat'], opts=opts, zdepth=mh['zdepth']))

    # hats: tuck hair under the crown so it never pokes through
    hats = [p for p in parts if p.get('opts', {}).get('hat')]
    if hats:
        hc = heads['head'] + np.array([0, 0.9, -0.1])
        HV = np.concatenate([h['V'] for h in hats])
        hd = HV - hc; hr = np.linalg.norm(hd, axis=1); hu = hd / hr[:, None]
        ybot = HV[:, 1].min()
        for p in parts:
            if p['kind'] != 'hair': continue
            Q = p['V']; qd = Q - hc; qr = np.linalg.norm(qd, axis=1); qu = qd / qr[:, None]
            near = (qu @ hu.T).argmax(1)
            lim = hr[near] - 0.06
            sel = (Q[:, 1] > ybot - 0.15) & (qr > lim)
            Q[sel] = hc + qu[sel] * lim[sel, None]
            p['N'] = vnormals(Q, p['F'])
            print('  tucked hair verts', int(sel.sum()))
    # ground: lowest point of body / shoes -> y = 0
    ymin = min(p['V'][np.unique(p['F'])][:, 1].min() for p in parts if p['kind'] in ('skin', 'clothes'))
    shift = np.array([0, -ymin, 0])

    # ---- write
    blob = bytearray()
    def put(arr, dt):
        a = np.ascontiguousarray(arr, dt)
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(a.tobytes()); return [o, a.size]
    meta = dict(name=name, bones=[], parts=[], morphs=FACEU + VISEM, height=0)
    for b in order:
        meta['bones'].append(dict(name=b, parent=RIG[b]['parent'] or None,
                                  head=((heads[b] + shift) * S).round(5).tolist(), tail=((tails[b] + shift) * S).round(5).tolist()))
    for p in parts:
        vsrc, tsrc, Fn = split_uv(p['F'], p['FT'], len(p['V']))
        Pp = (p['V'][vsrc] + shift) * S
        Nn = p['N'][vsrc]
        Tt = p['T'][np.clip(tsrc, 0, len(p['T']) - 1)]
        SI, SW = top4([p['W'][v] for v in vsrc])
        mi = []
        for k, D in p['MD'].items():
            Dk = D[vsrc] * S
            sel = np.where(np.abs(Dk).max(1) > 1e-6)[0]
            if not len(sel): continue
            # normal deltas on the morphed proxy/body
            Vm = p['V'] + D
            Nm = vnormals(Vm, p['F'])[vsrc[sel]]
            mi.append(dict(name=k, idx=put(sel, np.uint32), dp=put(Dk[sel], np.float32), dn=put(Nm - Nn[sel], np.float32)))
        mat = {}
        mp = p['mat']
        opts = p.get('opts', {})
        if p['kind'] == 'skin':
            sk = mp or 'middleage_caucasian_male'
            mm = parse_mhmat(find_asset('skins', sk, '.mhmat'))
            mat = dict(type='skin', map=export_tex(mm['diffuseTexture'], spec.get('skinres', 1024)))
        else:
            mm = parse_mhmat(mp) if mp and mp.endswith('.mhmat') else {}
            if p['kind'] == 'eyes':
                em = parse_mhmat(find_asset('eyes', 'materials', '.mhmat') if False else os.path.join(AS, 'eyes/materials', spec.get('eyes', 'brown') + '.mhmat'))
                mat = dict(type='eye', map=export_tex(em['diffuseTexture'], 512, alpha=True))
            else:
                tint = opts.get('tint')
                res = opts.get('res', 1024)
                d = mm.get('diffuseTexture')
                if opts.get('tint2') and d:
                    d = region_tint(d, p, opts['tint2'], heads['root'][1], res)
                    tint = None
                if p['kind'] == 'eyebrows' and not tint: tint = spec.get('browC', '#3a2a20')
                mat = dict(type=p['kind'], color=tint or '#ffffff', alpha=bool(mm.get('transparent')) or p['kind'] in ('hair', 'eyebrows', 'eyelashes'),
                           cull=mm.get('backfaceCull', True), rough=opts.get('rough'))
                if d: mat['map'] = export_tex(d, res, gray=bool(tint) and not d.startswith(OUT), alpha=mat['alpha'])
                if mm.get('normalmapTexture') and opts.get('normal', True) and p['kind'] not in ('hair', 'eyebrows', 'eyelashes'):
                    mat['nmap'] = export_tex(mm['normalmapTexture'], min(res, 1024))
        meta['parts'].append(dict(kind=p['kind'], name=p['name'], mat=mat, zdepth=p.get('zdepth', 0),
                                  pos=put(Pp, np.float32), nrm=put(Nn, np.float32), uv=put(Tt, np.float32),
                                  idx=put(Fn, np.uint32), si=put(SI, np.uint16), sw=put(SW, np.float32), morphs=mi))
    body = parts[0]
    meta['height'] = float(((body['V'][:13380, 1].max()) + shift[1]) * S)
    open(OUT + '/' + name + '.bin', 'wb').write(bytes(blob))
    json.dump(meta, open(OUT + '/' + name + '.json', 'w'))
    print('  ok', name, 'h=%.3f' % meta['height'], 'parts', len(parts), 'bytes', len(blob), flush=True)

if __name__ == '__main__':
    cast = json.load(open(sys.argv[1]))
    names = sys.argv[2:] or list(cast.keys())
    for n in names: build(n, cast[n])
