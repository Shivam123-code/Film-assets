// Camera clearance probe. Run inside the film page (evalpage.js) after READY.
// For every frame in [f0, f1) it places the world with setState-equivalent
// (renderFrame without composer is not exposed, so we call window.stateOnly) and
// reports frames where the camera comes within RB metres of any bone of a visible
// actor, or within RW metres of a visible static mesh's bounding box.
// usage: node evalpage.js "$(cat qa_final/clear_probe.js)" with globals F0/F1 set first.
(() => {
  const { A, scene, camera } = window.__dbg;
  const F0 = window.F0 || 0, F1 = window.F1 || window.TOTAL, STEP = window.STEP || 1, RB = 0.42, RW = 0.3;
  const V3 = camera.position.constructor, M4 = camera.matrixWorld.constructor;
  const actorRoots = new Set(Object.values(A).map(a => a.root));
  const visUp = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
  const underActor = o => { while (o) { if (actorRoots.has(o)) return true; o = o.parent; } return false; };
  const meshes = []; scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !underActor(o)) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); meshes.push(o); } });
  const bones = {}; for (const [k, a] of Object.entries(A)) { const bs = []; a.root.traverse(o => { if (o.isBone) bs.push(o); }); bones[k] = bs; }
  const inv = new M4(), lp = new V3(), bp = new V3(), out = [];
  for (let f = F0; f < F1; f += STEP) {
    const t = f / 30; window.stateOnly(t); scene.updateMatrixWorld(true);
    const c = camera.position; const sec = window.secOnAt ? window.secOnAt(t) : false; const hits = [];
    for (const [k, a] of Object.entries(A)) {
      if (!visUp(a.root)) continue; let dm = 9;
      for (const b of bones[k]) { b.getWorldPosition(bp); const d = bp.distanceTo(c); if (d < dm) dm = d; }
      if (dm < RB) hits.push(k + ':' + dm.toFixed(2));
    }
    for (const m of meshes) {
      if (!visUp(m)) continue; const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      if (mat && (mat.transparent && mat.opacity < 0.5)) continue;
      if (sec && c.x > 46.15 && mat && mat.clippingPlanes && mat.clippingPlanes.length) continue;
      inv.copy(m.matrixWorld).invert(); lp.copy(c).applyMatrix4(inv); const bb = m.geometry.boundingBox; const s = m.matrixWorld.getMaxScaleOnAxis();
      const dx = Math.max(bb.min.x - lp.x, 0, lp.x - bb.max.x), dy = Math.max(bb.min.y - lp.y, 0, lp.y - bb.max.y), dz = Math.max(bb.min.z - lp.z, 0, lp.z - bb.max.z);
      const d = Math.hypot(dx, dy, dz) * s;
      if (d < RW) { const sz = bb.max.clone().sub(bb.min).multiplyScalar(s); hits.push('M[' + (m.name || m.parent?.name || 'mesh') + ' ' + sz.toArray().map(v => v.toFixed(1)).join('x') + ']:' + d.toFixed(2) + (d === 0 ? 'IN' : '')); }
    }
    if (hits.length) out.push(f + ' ' + t.toFixed(2) + ' cam(' + c.toArray().map(v => v.toFixed(2)).join(',') + ') ' + hits.join(' '));
  }
  return out.join('\n');
})()
