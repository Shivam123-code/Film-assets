import re, sys
p = 'web/app3_next.js'; s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:90])
    s = s.replace(old, new)
# A: court -> cell whip, land above his cell (roofs hidden), descend over the bars
rep("K(39.0, [45.4, 19.0, 4.0], [45.7, 2.0, -37.0], 50);                          // ... over Main Street and the bank: \"Back in his cell\"\nK(39.9, [45.9, 9.5, -33.2], [45.4, 0.4, -40.4], 52);\n",
    "K(38.7, [45.3, 15.5, 8.0], [45.4, 1.5, -16.0], 50);                           // ... over Main Street: the bank (\"lottery\")\nK(39.3, [45.6, 7.2, -45.4], [45.4, 0.5, -40.8], 50, { ease: true });          // whip over the alley: right above his cell for \"Back in his cell\"\nK(40.05, [46.3, 3.45, -42.35], [45.2, 0.7, -39.75], 50);                      // down over the bars\n")
# B: hold the mop to the end of "floors", whip to the coffee machine for "fixed the guard's coffee machine"
rep("K(56.4, [28.6, 1.65, -44.0], [27.2, 1.25, -45.4], 42);                        // fixes the coffee machine",
    "K(55.15, [28.75, 1.66, -43.85], [27.2, 1.25, -45.4], 44, { ease: true });     // whip: the guard's coffee machine\nK(56.4, [28.6, 1.65, -44.0], [27.2, 1.25, -45.4], 42);                        // fixes the coffee machine")
# C: out through the tiny window, then look along the bank's back wall (lamp-lit) instead of a black wall
rep("K(70.6, [46.51, 1.68, -38.5], [46.5, 2.2, -34.2], 52);\nK(72.1, [46.4, 1.9, -36.4], [44.0, 2.6, -34.2], 54);                          // ... the back wall of the city bank",
    "K(70.55, [46.5, 1.7, -38.45], [45.8, 1.95, -34.2], 50);\nK(71.3, [46.9, 2.0, -37.3], [41.0, 2.1, -34.3], 52);                           // ... the back wall of the city bank\nK(72.1, [46.2, 2.3, -36.6], [38.5, 1.9, -34.3], 52);")
# D: "Meanwhile, the bank next door": rise out of the prison to a dollhouse aerial (prison | alley | vault), dive into the vault
rep("K(129.2, [47.0, 8.0, -42.0], [45.0, 1.0, -30.0], 52);\nK(130.6, [44.0, 2.6, -26.5], [45.0, 1.2, -32.0], 54);                         // in the vault",
    "K(128.85, [48.4, 4.0, -46.0], [46.6, 1.2, -41.4], 52);\nK(129.4, [46.0, 20.0, -52.0], [45.2, 0.0, -31.0], 50, { ease: true });       // prison | alley | the bank next door\nK(129.9, [45.9, 19.6, -51.2], [45.2, 0.0, -30.8], 50);\nK(130.35, [44.8, 15.0, -33.0], [44.8, 0.6, -29.5], 52);                       // dive through the bank roof\nK(131.0, [44.0, 2.6, -26.5], [45.0, 1.2, -32.0], 54);                         // in the vault")
rep("const sec = secOn(t); setSection(sec, 46, ACTOR_MATS); updateRoofs(camera.position, sec || within(t, tOnly - 0.5, tTrucks - 0.4) ? false : null);",
    "const sec = secOn(t); setSection(sec, 46, ACTOR_MATS); updateRoofs(camera.position, sec || within(t, tOnly - 0.5, tTrucks - 0.4) || within(t, 39.0, 40.8) || within(t, 128.8, 131.1) || within(t, 160.7, 161.3) ? false : null);")
rep("if (cellDay || within(t, tTore, tMeanwhile)", "if (cellDay || within(t, tTore, tMeanwhile + 0.5)")
rep("tTore, tMeanwhile)", "tTore, tMeanwhile + 1.6)", 13)
rep("within(t, tTore + 0.1, tMeanwhile - 0.2)", "within(t, tTore + 0.1, tMeanwhile + 1.6)")
rep("within(t, tFlipped - 0.1, tMeanwhile)", "within(t, tFlipped - 0.1, tMeanwhile + 1.6)", 2)
# cash: the whole front stack goes, and it goes while the camera is on the gold
rep("const gone = (i === 40 && t > tCashThere)", "const gone = (i === 40 && t > tGoldHere) || ((i === 39 || i === 41) && within(t, tGoldHere, 139.0))")
rep("K(135.6, [48.6, 1.9, -31.5], [48.6, 1.8, -33.0], 48);                         // a stack of cash there",
    "K(135.6, [40.45, 2.0, -31.55], [39.85, 1.85, -32.8], 44);                     // a stack of cash there (the gap)")
# E: keep the manager in the vault for "the only one with the code", then up-and-over whip into the alley
rep("within(t, tArrest + 1.6, tCode - 0.1) ? { x: 44.2, y: 0, z: -28.4, yaw: 0.2 } : within(t, tCode - 0.1, tCried - 0.3) ? mgrLead(t) :",
    "within(t, tArrest + 1.6, tCode - 0.1) ? { x: 44.2, y: 0, z: -28.4, yaw: 0.2 } : within(t, tCode - 0.1, tCried - 0.3) ? { x: 44.2, y: 0, z: -28.4, yaw: -1.25 } :")
rep("within(t, tArrest - 0.6, tCode - 0.2) ? { x: 43.0, y: 0, z: -27.6, yaw: Math.PI - 0.3 } : within(t, tCode - 0.2, tCried - 0.3) ? copLead(t + 0.4) :",
    "within(t, tArrest - 0.6, tCried - 0.3) ? { x: 43.0, y: 0, z: -27.6, yaw: Math.PI - 0.3 } :")
rep("within(t, tArrest - 0.6, tCode - 0.2) ? { x: 44.8, y: 0, z: -29.2, yaw: Math.PI + 0.4 } : within(t, tCode - 0.2, tCried - 0.3) ? copLead(t - 0.4) :",
    "within(t, tArrest - 0.6, tCried - 0.3) ? { x: 44.8, y: 0, z: -29.2, yaw: Math.PI + 0.4 } :")
rep("{ t: tCode - 0.1, pose: 'cuffed', face: 'crying', look: V(33, 1.4, -34), dur: 0.3 }",
    "{ t: tCode - 0.1, pose: 'cuffed', face: 'pleading', look: V(42.6, 1.6, -27.9), dur: 0.3 }, { t: tCode + 1.3, face: 'crying', look: V(43.2, 1.4, -24.6), dur: 0.4 }")
rep("K(160.8, [36.6, 1.6, -37.6], [34.6, 1.2, -36.4], 46, { ease: true });          // alley: the police car",
    "K(159.4, [41.7, 1.66, -28.45], [44.2, 1.55, -28.45], 36);                      // the only one with the code\nK(160.75, [41.9, 1.66, -28.45], [44.2, 1.58, -28.45], 33);\nK(161.05, [39.0, 13.5, -33.5], [36.0, 0.5, -36.5], 50);                        // up and over the bank wall\nK(161.45, [36.6, 1.6, -37.6], [34.6, 1.2, -36.4], 46, { ease: true });          // alley: the police car")
# F: police-car close-ups were inside the prison wall (z -38.6): pull into the alley
rep("K(162.4, [34.6, 1.55, -38.6], [33.9, 1.05, -36.2], 36);", "K(162.4, [34.75, 1.75, -37.95], [33.9, 1.0, -36.2], 38);")
rep("K(165.6, [34.5, 1.5, -38.5], [33.9, 1.08, -36.2], 32);", "K(165.6, [34.65, 1.72, -37.95], [33.9, 1.03, -36.2], 34);")
# G: the Professor at his window watching, pan with his eyeline to the police car pulling away, back to his face
rep("K(171.2, [41.0, 1.4, -35.0], [46.58, 1.7, -38.5], 46);                        // he watched from his little window\nK(173.4, [44.2, 1.55, -35.4], [46.58, 1.68, -38.5], 40);\nK(175.0, [46.55, 1.7, -37.4], [46.58, 1.68, -38.6], 32);                      // he stopped humming",
    "K(170.75, [39.0, 2.2, -34.45], [46.5, 1.6, -38.4], 40);\nK(171.3, [45.3, 1.62, -35.6], [46.58, 1.7, -38.5], 30, { ease: true });         // he watched from his little window\nK(172.3, [45.25, 1.62, -35.55], [46.58, 1.7, -38.5], 30);\nK(172.95, [45.3, 1.62, -34.55], [37.5, 1.1, -36.2], 40);                        // ... the police car with the manager\nK(173.9, [45.4, 1.65, -34.5], [42.2, 1.0, -36.2], 40);\nK(174.35, [45.4, 1.66, -34.5], [46.3, 1.3, -36.8], 44);                          // it passes right by\nK(174.85, [45.6, 1.7, -34.6], [47.2, 1.55, -38.4], 38);\nK(175.5, [46.55, 1.7, -37.4], [46.58, 1.68, -38.6], 32);                       // he stopped humming")
rep("{ t: tWatched - 0.3, pose: 'window', face: 'worried', look: V(36, 1.0, -36.2), dur: 0.01 }, { t: tStopHum, face: 'sad' },",
    "{ t: tWatched - 0.3, pose: 'window', face: 'worried', look: V(36, 1.0, -36.2), dur: 0.01 }, { t: tWatched + 2.3, look: V(42, 1.0, -36.2), dur: 0.7 }, { t: tWatched + 3.4, look: V(48.5, 1.0, -36.2), dur: 0.5 }, { t: tStopHum, face: 'sad' }, { t: tStopHum + 0.4, look: V(46.4, 0.5, -35.3), dur: 1.0 },")
# steel door edge: tame the env glare during the "foot thick" pass
rep("P.vaultDoor.rotation.y = -1.45 * doorF;",
    "P.vaultDoor.rotation.y = -1.45 * doorF; { const dm = P.vaultDoor.children[0].material; if (dm.userData.env0 === undefined) dm.userData.env0 = dm.envMapIntensity; dm.envMapIntensity = within(t, 144.5, 146.9) ? dm.userData.env0 * 0.3 : dm.userData.env0; }")
# sound: whooshes on the new whips
rep("ev(37.9, 'whoosh', 1); ev(38.9, 'whoosh', 0.8);", "ev(37.9, 'whoosh', 0.8); ev(38.75, 'whoosh', 1);")
rep("ev(tMeanwhile - 0.5, 'whoosh', 0.8);", "ev(tMeanwhile - 0.5, 'whoosh', 0.6); ev(129.95, 'whoosh', 0.8);")
rep("ev(tCried - 0.6, 'cardoor', 0.9);", "ev(tCried - 0.6, 'cardoor', 0.9); ev(160.8, 'whoosh', 0.7); ev(54.75, 'whoosh', 0.5);")
open(p, 'w').write(s); print('ok')
