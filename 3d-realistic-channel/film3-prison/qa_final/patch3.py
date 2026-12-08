# Second-half + camera-clearance fixes, applied to web/app3_next.js (test copy).
import re
p = '/home/user/prison/web/app3_next.js'
s = open(p).read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:90])
    s = s.replace(old, new)

def key(t, new):
    """replace the camera key line that starts with K(t, ... (whole line)"""
    global s
    pat = re.compile(r'^K\(' + re.escape(t) + r', .*$', re.M)
    m = pat.findall(s); assert len(m) == 1, (t, m)
    s = pat.sub(new.replace('\\', '\\\\'), s)

def add_after(t, lines):
    global s
    pat = re.compile(r'^(K\(' + re.escape(t) + r', .*)$', re.M)
    m = pat.findall(s); assert len(m) == 1, (t, m)
    s = pat.sub(lambda mm: mm.group(1) + '\n' + lines, s)

def drop(t):
    global s
    pat = re.compile(r'^K\(' + re.escape(t) + r', .*\n', re.M)
    m = pat.findall(s); assert len(m) == 1, (t, m)
    s = pat.sub('', s)

# ---------- new word times
rep("const tInnocent = T('But now an innocent')",
    "const tBehind = T('behind a brick'), tCutSo = T(\"he'd cut so\"), tUnderOne = T('under one');\nconst tInnocent = T('But now an innocent')")

# ---------- F1 good morning: over his shoulder, through the bars above the middle rail
add_after('45.0', "K(45.3, [46.4, 2.25, -41.95], [45.55, 1.6, -42.7], 46);                      // over his shoulder, above the bar rail")
# ---------- F2 punch walls -> this one hums: enter the cell above the rail
add_after('51.8', "K(52.1, [44.7, 2.05, -42.5], [45.2, 1.3, -40.2], 42);                         // through the bars above the rail")
# ---------- F3 this one hums -> he mopped the floors: out above the rail, round the far side of the corridor
add_after('53.4', "K(53.62, [45.3, 2.15, -42.6], [44.0, 1.0, -44.4], 44);\nK(53.78, [44.2, 1.95, -45.35], [43.4, 1.0, -44.3], 46);")
# ---------- F4 bit of string -> the guards: over his head, not through his arm
add_after('61.8', "K(62.3, [27.6, 2.3, -44.3], [28.0, 1.35, -45.0], 44);                          // over his head")
# ---------- F5 sunset -> every night: through the window, across the cell, through the bars above the rail
add_after('85.6', "K(85.78, [46.58, 1.68, -38.45], [46.5, 1.7, -42.5], 40);                      // through the tiny window\nK(86.02, [46.55, 2.2, -42.5], [49.5, 1.7, -44.4], 44);                       // ... and out through the bars")
# ---------- F6 the bed legs: keep clear of the captain
key('118.4', "K(118.4, [47.4, 1.9, -42.9], [46.4, 1.35, -41.3], 42);                         // the bed legs")
# ---------- F7 captain decided it was rats: round the prof, not through him
add_after('125.8', "K(126.4, [50.4, 1.55, -45.45], [48.6, 0.9, -44.6], 48);")
# ---------- F9 no broken locks: out of the open door, clear of its swing, then the lock
add_after('140.8', "K(141.05, [42.9, 1.6, -25.7], [43.2, 1.45, -23.0], 44);                      // out through the open door\nK(141.32, [43.5, 1.65, -22.5], [43.0, 1.4, -24.6], 40);                       // clear of the swing: the door slams")
key('141.6', "K(141.75, [43.0, 1.62, -23.4], [43.0, 1.5, -24.37], 34);                         // no broken locks")
# ---------- F10 the guard who checks every hour stands clear of the camera path
rep("within(t, tHourly - 1.2, tCameras) ? { x: 44.2, y: 0, z: -22.6, yaw: Math.PI + 0.3 }",
    "within(t, tHourly - 1.2, tCameras) ? { x: 45.4, y: 0, z: -23.4, yaw: -2.0 }")
# ---------- F11 you see: stay in the alley (not through the bank wall) into the section view
key('178.6', "K(178.6, [54.0, 3.6, -36.2], [46.0, 0.2, -36.2], 50, { ease: true });")

# ---------- S1 the entrance: under the bed, behind a brick
key('198.6', "K(198.6, [49.0, 0.55, -40.0], [45.1, 0.25, -39.2], 42);                       // the entrance was under the bed")
drop('203.2')
add_after('198.6', "K(199.9, [46.3, 0.25, -39.6], [45.05, 0.12, -38.85], 40);                    // under the bed\nK(200.6, [45.45, 0.21, -39.62], [45.05, 0.11, -38.77], 36, { ease: true });   // behind a brick\nK(203.45, [45.35, 0.2, -39.55], [45.05, 0.11, -38.77], 32);                  // ... tapped exactly like the others")
rep("const brickOut = within(t, tSpoon - 0.8, tPockets - 0.3) || within(t, tEntrance + 0.4, tEntrance + 2.4) || within(t, tUCell - 1, tBackBed); P.brick.position.z = -38.765 + (brickOut ? 0.35 : 0); P.brickHole.visible = brickOut;",
    "const brickSlide = within(t, tBehind, tCutSo + 0.6) ? sm(ramp(t, tBehind + 0.05, tBehind + 0.45)) * (1 - sm(ramp(t, tCutSo + 0.05, tCutSo + 0.5))) : 0;\n  const brickOut = within(t, tSpoon - 0.8, tPockets - 0.3) || within(t, tUCell - 1, tBackBed); P.brick.position.z = -38.765 + (brickOut ? 0.35 : 0.3 * brickSlide); P.brickHole.visible = brickOut || brickSlide > 0.02;")
# fill light under the bed for the brick close-up (replaces the vault lamp, which is out of shot)
rep("if (within(t, tYouSee + 0.6, tHome)) return rig(",
    "if (within(t, tEntrance + 1.0, tUCell - 0.4)) return rig([[45.2, -1.0, -39.6, 3.5, '#ffb060', 6], [45.4, -1.2, -36.0, 4, '#ffb060', 6], [45.6, -1.1, -33.0, 3, '#ffb060', 6], [45.5, 2.6, -40.8, night ? 0.8 : 3.0], [45.55, 0.3, -40.05, 0.9, '#ffd6a8', 2.4]]);\n  if (within(t, tYouSee + 0.6, tHome)) return rig(")

# ---------- S2 the month: the Professor at the stash, the teller counting, the vault lighter (no exposure pulse)
rep("function timelapse(t) { if (t < tMonth + 0.3 || t > tLighter + 1.0) return null;",
    "function timelapse(t) { return null; if (t < tMonth + 0.3 || t > tLighter + 1.0) return null;")
drop('225.7')
key('230.2', "K(230.3, [52.0, -0.5, -35.9], [45.4, -1.7, -35.7], 44);                         // the Professor kept going")
key('236.0', "K(232.9, [50.6, -0.85, -35.8], [45.4, -1.75, -35.7], 38);                      // every night, a little more\nK(233.85, [50.6, 1.7, -29.6], [44.0, 1.15, -30.8], 44);                       // the bank kept counting\nK(235.1, [50.4, 1.75, -29.8], [44.0, 1.1, -31.0], 40);\nK(236.7, [51.5, 2.1, -29.2], [42.0, 1.0, -31.5], 48);                         // the vault was lighter")
rep("if (within(t, tGold2 - 0.4, tDidnt - 0.3)) return { x: 45.35, y: -2.24, z: -35.2, yaw: 0.0 };",
    "if (within(t, tGold2 - 0.4, tDidnt - 0.3) || within(t, tMonth - 0.4, tCounting + 0.3)) return { x: 45.35, y: -2.24, z: -35.2, yaw: 0.0 };")
rep("vis(PR.goldBar, within(t, tCrawled + 0.4, tBackBed - 0.2) || within(t, tGold2 - 0.4, tDidnt - 0.3));",
    "vis(PR.goldBar, within(t, tCrawled + 0.4, tBackBed - 0.2) || within(t, tGold2 - 0.4, tDidnt - 0.3) || within(t, tMonth - 0.4, tCounting + 0.3));")
rep("{ t: tDidnt - 0.3, pose: 'lie', face: 'content', look: null, dur: 0.01 }, ",
    "{ t: tDidnt - 0.3, pose: 'lie', face: 'content', look: null, dur: 0.01 }, { t: tMonth - 0.4, pose: { ...POSES.kneelDig, R: [-0.06, -0.8, 0.6], hR: 'flat' }, face: 'content', look: V(45.4, -1.8, -36.0), dur: 0.01 }, { t: tMonth + 1.2, pose: 'kneelDig', dur: 0.35 }, { t: tMonth + 2.0, pose: { ...POSES.kneelDig, R: [-0.06, -0.8, 0.6], hR: 'flat' }, face: 'sly', dur: 0.35 }, { t: tMonth + 2.9, pose: 'kneelDig', dur: 0.35 }, { t: tMonth + 3.7, pose: { ...POSES.kneelDig, R: [-0.06, -0.8, 0.6], hR: 'flat' }, face: 'content', dur: 0.35 }, { t: tCant - 0.4, pose: 'lie', face: 'content', look: null, dur: 0.01 }, ")
rep("placeAt(teller, (t) => courtOn(t) ? { x: SEAT.gal1.x, y: 0, z: SEAT.gal1.z, yaw: Math.PI } :",
    "placeAt(teller, (t) => courtOn(t) ? { x: SEAT.gal1.x, y: 0, z: SEAT.gal1.z, yaw: Math.PI } : within(t, tCounting - 0.9, tLocked - 0.2) ? { x: 43.3, y: 0, z: -30.7, yaw: Math.PI - 0.12 } :")
rep("teller.act([{ t: tRefs - 0.8,",
    "teller.act([{ t: tCounting - 0.9, pose: 'newspaper', face: 'confused', look: V(41.8, 1.3, -33.3), dur: 0.01 }, { t: tCounting + 0.5, look: V(43.4, 1.0, -33.3), dur: 0.5 }, { t: tCounting + 1.2, look: V(45.0, 1.3, -33.3), dur: 0.5 }, { t: tLighter, pose: 'listenChin', face: 'worried', look: V(42.6, 1.0, -33.3), dur: 0.4 }, { t: tRefs - 0.8,")

# ---------- S3 you can't rob a bank from inside a jail cell: stay on the manager, then straight to the judge
key('240.2', "K(240.2, [49.0, 1.5, 13.6], [43.6, 1.0, 14.4], 36);                            // can't rob a bank from a cell\nK(241.6, [48.8, 1.5, 13.65], [43.6, 1.0, 14.4], 33);")
drop('241.8')
key('242.6', "K(242.45, [49.6, 2.2, 18.7], [45.0, 1.9, 18.1], 36);                           // the judge threw the case out")

# ---------- F12 the bank did the only thing: rise over the facade instead of through it
key('249.4', "K(249.4, [47.0, 9.5, -2.0], [42.0, 2.0, -14.0], 46);                          // the bank ...")
# ---------- F13 the trucks: dive into the alley over the bank's back wall
key('253.4', "K(253.05, [46.2, 13.4, -36.1], [46.5, 1.5, -38.6], 48);                       // over the bank's back wall\nK(253.65, [46.6, 2.8, -35.3], [46.6, 1.7, -38.6], 44);                        // he heard the trucks")
# ---------- F14 back to bed: up over the prison wall and down into the cell (roofs hidden meanwhile)
key('257.8', "K(257.6, [46.6, 11.7, -38.5], [46.0, 0.6, -40.2], 46);                        // up over the wall\nK(258.3, [46.6, 2.6, -42.0], [45.2, 0.65, -39.5], 48, { ease: true });         // back to bed, no scraping")
# ---------- F15 five years later: over the east wall, not through it
add_after('260.8', "K(261.35, [66.0, 12.4, -51.5], [68.0, 1.8, -60.0], 50);")
# ---------- F16 he applied -> references: over the bank's east wall
add_after('278.4', "K(279.0, [55.5, 12.9, -15.0], [53.0, 1.2, -14.0], 48);")

# ---------- roofs hidden for the over-the-wall moves (257.0-258.4)
rep("within(t, 160.7, 161.3) ? false : null);", "within(t, 160.7, 161.3) || within(t, 257.05, 258.4) ? false : null);")

# ---------- section: plane off the mattress end, start the 2nd section on the dive (not on the first 'the spot where')
rep("setSection(sec, 46, ACTOR_MATS);", "setSection(sec, 46.03, ACTOR_MATS);")
rep("secAt(tSpot + 1.0, tBecause + 1.1);", "secAt(tUnderOne + 1.15, tBecause + 1.1);")
# the Professor lying in bed stays inside the cut (no hollow body showing through the section)
rep("const BEDLIE = (t, extra = {}) => ({ x: 46.12,", "const BEDLIE = (t, extra = {}) => ({ x: secOn(t) ? 45.96 : 46.12,")

open(p, 'w').write(s)
print('patched OK')
