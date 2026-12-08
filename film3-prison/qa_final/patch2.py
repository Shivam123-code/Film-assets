p = 'web/app3_next.js'; s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old); assert n == count, (n, old[:100]); s = s.replace(old, new)
# D: near top-down "map" of prison | alley | bank (roofs hidden) instead of a wall-blocked oblique
rep("K(128.85, [48.4, 4.0, -46.0], [46.6, 1.2, -41.4], 52);\nK(129.4, [46.0, 20.0, -52.0], [45.2, 0.0, -31.0], 50, { ease: true });       // prison | alley | the bank next door\nK(129.9, [45.9, 19.6, -51.2], [45.2, 0.0, -30.8], 50);\nK(130.35, [44.8, 15.0, -33.0], [44.8, 0.6, -29.5], 52);                       // dive through the bank roof",
    "K(128.85, [48.0, 7.5, -46.0], [46.4, 1.0, -41.0], 52);\nK(129.4, [45.4, 30.0, -38.2], [45.2, 0.0, -34.6], 50, { ease: true });       // map view: prison | alley | the bank next door\nK(129.9, [45.35, 29.0, -37.9], [45.2, 0.0, -34.4], 49);\nK(130.35, [44.8, 15.0, -31.5], [44.8, 0.6, -29.0], 52);                       // dive through the bank roof")
# steel door: darken colour too (the glare is the point-light specular, not only the env)
rep("dm.envMapIntensity = within(t, 144.5, 146.9) ? dm.userData.env0 * 0.3 : dm.userData.env0; }",
    "const dim = within(t, 144.5, 146.9); if (!dm.userData.col0) dm.userData.col0 = dm.color.clone(); dm.envMapIntensity = dim ? dm.userData.env0 * 0.3 : dm.userData.env0; dm.color.copy(dm.userData.col0).multiplyScalar(dim ? 0.45 : 1); dm.roughness = dim ? 0.55 : 0.32; }")
# G: cop2 leaves while the camera is on the headline; cop1 drives; manager slides over on the bench
rep("within(t, tCried - 0.3, tWatched + 0.6) ? { x: 37.6, y: 0, z: -35.7, yaw: -Math.PI / 2 - 0.4 } :", "within(t, tCried - 0.3, tWatched - 1.7) ? { x: 37.6, y: 0, z: -35.7, yaw: -Math.PI / 2 - 0.4 } :")
rep("within(t, tCried - 0.3, tWatched + 0.6) ? { x: 35.2, y: 0, z: -35.0, yaw: Math.PI + 0.2 } :",
    "within(t, tCried - 0.3, tWatched - 0.5) ? { x: 35.2, y: 0, z: -35.0, yaw: Math.PI + 0.2 } : within(t, tWatched - 0.5, tWatched + 3.2) ? { x: 33.85 + carS(t) - 20.4, y: 0.05, z: -36.56, yaw: Math.PI / 2 } :")
rep("within(t, tCried - 0.3, tWatched + 3.2) ? { x: 33.85 + carS(t) - 20.4, y: 0.05, z: -36.2, yaw: Math.PI / 2 } :", "within(t, tCried - 0.3, tWatched + 3.2) ? { x: 33.85 + carS(t) - 20.4, y: 0.05, z: -35.86, yaw: Math.PI / 2 } :")
rep("{ t: tNobody, pose: 'shrug', face: 'bored', look: cop2 },", "{ t: tNobody, pose: 'shrug', face: 'bored', look: cop2 }, { t: tWatched - 0.5, pose: 'steer', face: 'stern', look: V(60, 1.4, -36.2), dur: 0.01 },")
rep("{ t: tCode - 0.2, pose: 'idle', look: null },", "{ t: tCode - 0.2, pose: 'idle', look: manager },")
rep("K(162.4, [34.75, 1.75, -37.95], [33.9, 1.0, -36.2], 38);", "K(162.4, [34.75, 1.75, -37.95], [33.9, 1.0, -35.9], 38);")
rep("K(165.6, [34.65, 1.72, -37.95], [33.9, 1.03, -36.2], 34);", "K(165.6, [34.65, 1.72, -37.95], [33.9, 1.03, -35.9], 34);")
rep("K(171.3, [45.3, 1.62, -35.6], [46.58, 1.7, -38.5], 30, { ease: true });", "K(171.3, [46.2, 1.62, -35.45], [46.58, 1.7, -38.5], 30, { ease: true });")
rep("K(172.3, [45.25, 1.62, -35.55], [46.58, 1.7, -38.5], 30);", "K(172.3, [46.15, 1.62, -35.4], [46.58, 1.7, -38.5], 30);")
rep("K(173.9, [45.4, 1.65, -34.5], [42.2, 1.0, -36.2], 40);\nK(174.35, [45.4, 1.66, -34.5], [46.3, 1.3, -36.8], 44);",
    "K(173.9, [45.4, 2.2, -34.5], [42.2, 1.0, -36.2], 40);\nK(174.35, [45.4, 2.25, -34.5], [45.6, 0.9, -36.3], 46);")
rep("K(174.85, [45.6, 1.7, -34.6], [47.2, 1.55, -38.4], 38);", "K(174.85, [45.6, 2.0, -34.6], [47.2, 1.55, -38.4], 38);")
open(p, 'w').write(s); print('ok')
