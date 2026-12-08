import re
p = '/home/user/prison/web/app3_next.js'
s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old); assert n == count, (n, old[:90]); s = s.replace(old, new)
def key(t, new):
    global s
    pat = re.compile(r'^K\(' + re.escape(t) + r', .*$', re.M); m = pat.findall(s); assert len(m) == 1, (t, m)
    s = pat.sub(new.replace('\\', '\\\\'), s)
def add_after(t, lines):
    global s
    pat = re.compile(r'^(K\(' + re.escape(t) + r', .*)$', re.M); m = pat.findall(s); assert len(m) == 1, (t, m)
    s = pat.sub(lambda mm: mm.group(1) + '\n' + lines, s)
# section view: drop the ground plane well under the soil (no depth fight)
rep("const sec = secOn(t); setSection(sec, 46.03, ACTOR_MATS);", "const sec = secOn(t); setSection(sec, 46.03, ACTOR_MATS); G.far.position.y = sec ? -0.7 : -0.32;")
# brick shot: the brick sits in the red brick wall (hide the low block wainscot), slides out toward us, warm pool of light
rep("const brickSlide = within(t, tBehind, tCutSo + 0.6) ? sm(ramp(t, tBehind + 0.05, tBehind + 0.45)) * (1 - sm(ramp(t, tCutSo + 0.05, tCutSo + 0.5))) : 0;\n  const brickOut = within(t, tSpoon - 0.8, tPockets - 0.3) || within(t, tUCell - 1, tBackBed); P.brick.position.z = -38.765 + (brickOut ? 0.35 : 0.3 * brickSlide);",
    "const brickSlide = within(t, tBehind, tCutSo + 0.6) ? sm(ramp(t, tBehind + 0.05, tBehind + 0.45)) * (1 - sm(ramp(t, tCutSo + 0.05, tCutSo + 0.5))) : 0;\n  if (!P._wain) { P._wain = []; scene.updateMatrixWorld(true); G.cells.forEach(c => c.children.forEach(o => { if (o.isMesh && o.material === M.blockLow) { const b = new THREE.Box3().setFromObject(o); if (b.min.x > 43.9 && b.max.x < 47.1) P._wain.push(o); } })); P.brick.material = M.pbrick; }\n  P._wain.forEach(o => { o.visible = !within(t, tEntrance + 1.0, tUCell - 0.4); });\n  const brickOut = within(t, tSpoon - 0.8, tPockets - 0.3) || within(t, tUCell - 1, tBackBed); P.brick.position.z = -38.765 + (brickOut ? 0.35 : -0.2 * brickSlide);")
rep("[45.55, 0.3, -40.05, 0.9, '#ffd6a8', 2.4]]);", "[45.25, 0.34, -39.4, 2.2, '#ffcf9a', 2.8]]);")
# F5: cross the cell away from the dark side wall
key('86.02', "K(86.02, [46.1, 2.2, -42.5], [49.5, 1.7, -44.4], 44);                        // ... and out through the bars")
# F6: look into his cell past the divider, clear of the captain and the kneeling guard
key('118.4', "K(118.4, [46.5, 1.95, -43.3], [45.3, 0.9, -40.6], 42);                         // the bed legs")
# F10: pull back from the door edge before sliding over to the guard
add_after('147.0', "K(147.45, [42.7, 1.7, -22.3], [43.4, 1.45, -23.6], 44);")
key('148.3', "K(148.3, [46.2, 1.75, -21.8], [44.6, 1.35, -23.6], 46);                         // checked every hour")
open(p, 'w').write(s); print('patch5 OK')
