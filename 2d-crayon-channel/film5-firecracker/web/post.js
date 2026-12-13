// Post stack (exact recipe): ink outlines -> DOF from real depth -> bloom -> output -> grade + crayon (boils at 8 fps)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { Pass } from 'three/addons/postprocessing/Pass.js';
import { W, H, renderer, scene, camera } from '/web/world.js';
export const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }));
export const outline = new OutlineEffect(renderer, { defaultThickness: 0.0034, defaultColor: [0.06, 0.04, 0.08], defaultAlpha: 1 });
for (const rt of [composer.renderTarget1, composer.renderTarget2]) { rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.UnsignedIntType; }
class InkPass extends Pass { constructor() { super(); this.needsSwap = false; } render(r, w, read) { r.setRenderTarget(this.renderToScreen ? null : read); r.clear(); if (window.NOINK) r.render(scene, camera); else outline.render(scene, camera); dof.uniforms.tDepth.value = read.depthTexture; } }
export const dof = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, focus: { value: 5 }, aper: { value: 0 }, near: { value: 0.05 }, far: { value: 6000 }, res: { value: new THREE.Vector2(W, H) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse, tDepth; uniform float focus, aper, near, far; uniform vec2 res; varying vec2 vUv;
  float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
  float coc(vec2 uv){ float d = lin(texture2D(tDepth, uv).r); return clamp(abs(d - focus) / max(d, 0.001) * aper, 0.0, 14.0); }
  vec4 fx(vec4 c){ return (any(isnan(c)) || any(isinf(c))) ? vec4(0.0, 0.0, 0.0, 1.0) : min(c, vec4(48.0)); }
  void main(){ vec4 c0 = fx(texture2D(tDiffuse, vUv)); if (aper < 0.01) { gl_FragColor = c0; return; } float r0 = coc(vUv); vec3 acc = c0.rgb; float wsum = 1.0;
    for (int i = 1; i < 20; i++) { float fi = float(i); float a = fi * 2.39996; float rr = sqrt(fi / 20.0) * 14.0; vec2 o = vec2(cos(a), sin(a)) * rr / res; vec2 uv = vUv + o;
      float rs = coc(uv); float w = smoothstep(rr - 1.0, rr + 1.0, min(rs, r0 + 1.0)); acc += fx(texture2D(tDiffuse, uv)).rgb * w; wsum += w; }
    gl_FragColor = vec4(acc / wsum, 1.0); }` });
// NaN/Inf guard: a single bad HDR pixel would be smeared by DOF/bloom into a solid black block
export const sanitize = new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0); gl_FragColor = vec4(clamp(c.rgb, 0.0, 48.0), 1.0); }` });
composer.addPass(new InkPass()); composer.addPass(dof); export const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.13, 0.35, 1.12); composer.addPass(bloom); composer.addPass(new OutputPass());
const grainT = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, 512, 512); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.lineCap = 'round'; for (let i = 0; i < 9000; i++) { const x = r() * 560 - 24, y = r() * 560 - 24, L = 6 + r() * 22, a = -0.62 + (r() - 0.5) * 0.3, v = r() < 0.5 ? 70 + r() * 40 : 170 + r() * 50; g.strokeStyle = `rgba(${v},${v},${v},${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  for (let i = 0; i < 26000; i++) { const v = r() * 255 | 0; g.fillStyle = `rgba(${v},${v},${v},0.08)`; g.fillRect(r() * 512, r() * 512, 1.2, 1.2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
export const grade = new ShaderPass({ uniforms: { sepia: { value: 0 }, smoke: { value: 0 }, tDiffuse: { value: null }, tGrain: { value: grainT }, res: { value: new THREE.Vector2(W, H) }, boil: { value: new THREE.Vector2() }, warm: { value: 0 }, flash: { value: 0 }, crayon: { value: 1 }, sat: { value: 1 }, heat: { value: 0 }, time: { value: 0 }, cool: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse, tGrain; uniform vec2 res, boil; uniform float warm, flash, crayon, sat, heat, time, cool, sepia, smoke; varying vec2 vUv;
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 1.7; a *= .5; } return s; }
  void main(){ vec2 px=1./res; vec2 uv = vUv + heat * vec2(sin(vUv.y * 90. + time * 7.) * 0.0011, sin(vUv.x * 60. + time * 5.) * 0.0006) * smoothstep(0.75, 0.35, vUv.y);
    vec3 c=texture2D(tDiffuse,uv).rgb;
    vec3 b=(texture2D(tDiffuse,uv+vec2(px.x,0.)).rgb+texture2D(tDiffuse,uv-vec2(px.x,0.)).rgb+texture2D(tDiffuse,uv+vec2(0.,px.y)).rgb+texture2D(tDiffuse,uv-vec2(0.,px.y)).rgb)*.25;
    c+=(c-b)*0.5; float l=dot(c,vec3(.2126,.7152,.0722)); float ch=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
    c=mix(vec3(l),c,(1.+.6*(1.-ch))*1.18*sat); c=mix(c,smoothstep(0.,1.,c),.16); c=(c-.5)*1.07+.5; vec3 hi=max(c-0.72,0.); c-=hi-hi/(1.+hi*3.2);
    vec2 gu = vUv*res/512.*0.85 + boil; float gr = texture2D(tGrain, gu).r; float gr2 = texture2D(tGrain, gu*1.9+0.37).r;
    float wax = (gr-0.5)*0.9 + (gr2-0.5)*0.45; l=dot(c,vec3(.2126,.7152,.0722));
    c *= 1. + crayon * wax * (0.30*(1.15-l)) ; c += crayon * vec3(0.035,0.03,0.02) * smoothstep(0.6,1.,gr) * (1.-l);
    c=mix(c,c*vec3(1.1,1.0,.86),warm); c=mix(c,c*vec3(0.9,0.97,1.1),cool); c += flash;
    { float lum = dot(c.rgb, vec3(0.3, 0.59, 0.11)); c.rgb = mix(c.rgb, vec3(lum * 1.08, lum * 0.93, lum * 0.72), sepia); }
    if (smoke > 0.001) { vec2 q = vUv * vec2(3.4, 1.9); float d = fbm(q + vec2(time * 0.18, -time * 0.55)); float d2 = fbm(q * 2.1 - vec2(time * 0.3, time * 0.9));
      float m = smoothstep(-0.1, 0.1, smoke * 1.5 - 0.62 + (d - 0.5) * 1.1);
      vec3 sc = mix(vec3(0.07, 0.055, 0.05), vec3(0.30, 0.25, 0.21), smoothstep(0.3, 0.75, d * 0.6 + d2 * 0.5)) + vec3(0.32, 0.11, 0.02) * smoothstep(0.55, 0.0, vUv.y) * (0.4 + 0.6 * d2);
      sc *= 1. + crayon * wax * 0.35; c = mix(c, sc, m); }
    gl_FragColor=vec4(clamp(c,0.,1.),1.); }` });
composer.addPass(grade);

// Ink policy (OutlineEffect reads MATERIAL userData): ink only clear-coat paint on non-instanced meshes that ask for it.
export function inkSetup(root) { const want = new Map();
  root.traverse(m => { if (!m.isMesh) return; const mats = Array.isArray(m.material) ? m.material : [m.material]; const op = m.userData.outlineParameters;
    for (const mt of mats) { const on = !m.isInstancedMesh && op && op.visible === true && mt.userData.ink === true; if (!want.has(mt)) want.set(mt, { on, th: op && op.thickness }); else if (on) want.get(mt).on = true; } });
  for (const [mt, w] of want) mt.userData.outlineParameters = w.on ? { visible: true, thickness: w.th || 0.0022 } : { visible: false }; }
