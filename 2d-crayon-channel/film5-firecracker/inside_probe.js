(() => {
  const { scene, camera, THREE } = window.__dbg; const rc = new THREE.Raycaster(); rc.near = 0; rc.far = 0.6; const out = [];
  const mats = new Set(); scene.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => mats.add(m)); });
  const keep = [...mats].map(m => [m, m.side]); keep.forEach(([m]) => m.side = THREE.DoubleSide);
  const dirs = []; for (let i = 0; i < 14; i++) { const th = Math.acos(1 - 2 * (i + 0.5) / 14), ph = Math.PI * (1 + Math.sqrt(5)) * i; dirs.push(new THREE.Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph))); }
  const vis = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
  const list = []; scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry.type !== 'SphereGeometry' || (o.isMesh && o.isInstancedMesh)) list.push(o); });
  for (let t = window.T0 ?? 0; t < (window.T1 ?? window.TOTAL / 30); t += window.DT ?? 0.1) {
    window.stateOnly(t); scene.updateMatrixWorld(true); const c = camera.position.clone(); let best = 9, who = '';
    for (const d of dirs) { rc.set(c, d); const h = rc.intersectObjects(list, false).find(h => vis(h.object) && !(h.object.material.transparent && h.object.material.opacity < 0.5)); if (h && h.distance < best) { best = h.distance; const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; who = (m.color ? m.color.getHexString() : m.type); } }
    if (best < 0.35) out.push(t.toFixed(2) + ' ' + best.toFixed(2) + ' #' + who + ' cam(' + c.toArray().map(v => v.toFixed(1)).join(',') + ')');
  }
  keep.forEach(([m, s]) => m.side = s); return out.join('\n') || 'clear';
})()
