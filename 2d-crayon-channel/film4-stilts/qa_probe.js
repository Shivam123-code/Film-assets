// camera clearance + occlusion probe for app4. Run: node evalpage.js "window.T0=0;window.T1=300;window.DT=0.25" "$(cat qa_probe.js)"
(() => {
  const { scene, camera, camAt, THREE } = window.__dbg; const T0 = window.T0 ?? 0, T1 = window.T1 ?? window.TOTAL / 30, DT = window.DT ?? 0.25;
  const rc = new THREE.Raycaster(); const out = [];
  const visUp = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
  const nm = o => { let s = []; let q = o; while (q && s.length < 3) { if (q.name) s.push(q.name); q = q.parent; } const m = Array.isArray(o.material) ? o.material[0] : o.material; return (s.join('<') || o.type) + (m && m.color ? '#' + m.color.getHexString() : ''); };
  const cand = []; scene.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && !o.isSprite) cand.push(o); });
  const small = cand.filter(o => { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); return o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() < 120; });
  const ok = h => { const o = h.object; if (!visUp(o)) return false; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m) return false; if (m.transparent && m.opacity < 0.6) return false; if (o.geometry && o.geometry.boundingSphere && o.geometry.boundingSphere.radius > 3000) return false; if (o.userData.noProbe) return false; return true; };
  const first = (org, dir, far, list = cand) => { rc.set(org, dir); rc.near = 0; rc.far = far; const hs = rc.intersectObjects(list, false); for (const h of hs) if (ok(h)) return h; return null; };
  for (let t = T0; t < T1; t += DT) {
    try { window.stateOnly(t); } catch (e) { out.push(t.toFixed(2) + ' STATE-ERR ' + e.message); continue; } scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); const c = camera.position.clone(), g = camAt(t).g.clone(); const L = c.distanceTo(g); const msg = [];
    const h = first(c, g.clone().sub(c).normalize(), L); if (h && h.distance < L - 1.2) msg.push('OCC ' + h.distance.toFixed(1) + '/' + L.toFixed(1) + ' ' + nm(h.object));
    // near geometry around the lens (6 axes) and screen coverage by close stuff (5x3 grid)
    let near = 9, nearN = ''; for (const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) { const hh = first(c, new THREE.Vector3(...d), 0.6, small); if (hh && hh.distance < near) { near = hh.distance; nearN = nm(hh.object); } }
    if (near < 0.45) msg.push('NEAR ' + near.toFixed(2) + ' ' + nearN);
    let cov = 0, covN = {}; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { rc.setFromCamera(new THREE.Vector2(-0.8 + i * 0.4, -0.6 + j * 0.6), camera); rc.far = Math.min(2.0, L * 0.4); const hs = rc.intersectObjects(small, false).filter(ok); if (hs.length) { cov++; const k = nm(hs[0].object); covN[k] = (covN[k] || 0) + 1; } }
    if (cov >= 4) msg.push('COVER ' + cov + '/15 ' + Object.entries(covN).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[0]).join(','));
    if (msg.length) out.push(t.toFixed(2) + ' cam(' + c.toArray().map(v => v.toFixed(1)).join(',') + ') ' + msg.join(' | '));
  }
  return out.join('\n');
})()
