import * as THREE from 'three';
import { renderer, scene, camera, sun, hemi } from '/web/world.js';
import { skyState, applySky } from '/web/sky.js';
import { composer, grade, dof, inkSetup } from '/web/post.js';
import { build, G, P, LAYOUT, setSection, updateRoofs } from '/web/world3.js';
renderer.localClippingEnabled = true;
await document.fonts.ready;
await build();
inkSetup(scene);
await new Promise(r => setTimeout(r, 3000));
const VIEWS = {
  plan: [[45, 120, -10], [45, 0, -14], 50], street: [[20, 3.5, 5], [42, 4, -14], 50], court: [[45, 2.2, 18], [45, 1.6, 34], 52], court2: [[37, 3.5, 30], [47, 1.2, 25], 55],
  cell: [[45.8, 1.6, -42.2], [45.4, 0.8, -39.2], 60], corridor: [[33, 1.7, -44.3], [50, 1.2, -44], 55], station: [[30, 1.8, -44.2], [26.5, 1.1, -46], 55],
  vault: [[43, 1.7, -23], [46, 1.0, -31], 60], vaultIn: [[40, 1.7, -26.5], [48, 1.0, -32], 62], alley: [[30, 1.7, -36.2], [52, 2.0, -36.5], 55], alley2: [[46.5, 1.6, -35.2], [46.5, 1.7, -38.6], 50],
  section: [[75, 2, -12], [45, -0.5, -12], 62], section2: [[55, 0.5, -36], [45, -1, -36], 60], gate: [[80, 2, -60], [66, 2.5, -60], 50], hold: [[47, 1.8, 13], [42, 0.8, 14], 60], front: [[45, 2.2, 2], [45, 5, 9], 60],
};
window.shot = (name) => {
  const st = skyState([[0, name.endsWith('N') ? 'night' : 'golden', 1]], 0); applySky(st, 0);
  grade.uniforms.boil.value.set(0, 0); dof.uniforms.aper.value = 0;
  const v = VIEWS[name.replace(/N$/, '')]; camera.position.set(...v[0]); camera.fov = v[2]; camera.lookAt(...v[1]); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  setSection(name.startsWith('section')); updateRoofs(camera.position, name === 'plan' ? true : null);
  sun.target.position.copy(new THREE.Vector3(...v[1])); sun.position.copy(sun.target.position).add(st.sun.clone().multiplyScalar(120)); sun.target.updateMatrixWorld();
  composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.88);
};
window.READY = true;
