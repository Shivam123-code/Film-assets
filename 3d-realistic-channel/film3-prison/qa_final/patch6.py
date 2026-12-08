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
def drop(t):
    global s
    pat = re.compile(r'^K\(' + re.escape(t) + r', .*\n', re.M); m = pat.findall(s); assert len(m) == 1, (t, m)
    s = pat.sub('', s)
def add_after(t, lines):
    global s
    pat = re.compile(r'^(K\(' + re.escape(t) + r', .*)$', re.M); m = pat.findall(s); assert len(m) == 1, (t, m)
    s = pat.sub(lambda mm: mm.group(1) + '\n' + lines, s)
# night in the bank: the old vault's steel walls/roof are gone, only the empty shelves and the loose tile remain
rep("G.vault.visible = t < tMoved + 1.5 || within(t, tEveryN - 1, 400);",
    "G.vault.visible = t < tMoved + 1.5 || within(t, tEveryN - 1, 400); if (!P._vwalls) { P._vwalls = []; G.vault.traverse(o => { if (o.isMesh && o.material === M.steel) P._vwalls.push(o); }); } { const gone = within(t, tEveryN - 1, 400); P._vwalls.forEach(o => { if (gone) o.visible = false; }); }")
drop('286.8')
rep(" || within(t, 286.3, 288.0) ? false : null);", " ? false : null);")
# back to bed: pull off the wall before rising over it
key('257.6', "K(257.3, [46.6, 5.2, -36.3], [46.5, 3.2, -38.6], 44);                         // pull back off the wall\nK(257.65, [46.6, 12.4, -38.5], [46.0, 0.6, -40.2], 46);                       // up over the wall")
# the bank kept counting: closer on the teller
key('233.85', "K(233.85, [48.6, 1.65, -29.9], [43.5, 1.2, -31.0], 42);                      // the bank kept counting")
key('235.1', "K(235.1, [48.4, 1.7, -30.0], [43.5, 1.15, -31.1], 38);")
# the manager's holding cell reads as a cell: bars on the cut line during the section view
rep("const secOn = (t) => SEC.some(([a, b]) => t >= a && t < b);",
    "const secOn = (t) => SEC.some(([a, b]) => t >= a && t < b);\nconst HOLDBARS = new THREE.Group(); scene.add(HOLDBARS); HOLDBARS.visible = false;\nfor (let z = 10.12; z < 15.35; z += 0.17) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 2.62, 8), M.iron); c.position.set(45.96, 1.31, z); c.castShadow = true; HOLDBARS.add(c); }\nfor (const y of [0.08, 1.25, 2.58]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 5.3), M.iron); r.position.set(45.96, y, 12.72); HOLDBARS.add(r); }")
rep("const sec = secOn(t); setSection(sec, 46.03, ACTOR_MATS);", "const sec = secOn(t); setSection(sec, 46.03, ACTOR_MATS); HOLDBARS.visible = within(t, tYouSee + 0.75, tHome + 0.45);")
open(p, 'w').write(s); print('patch6 OK')
