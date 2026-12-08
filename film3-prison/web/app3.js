// "He begged the judge to let him stay" — 16:9 film. Realistic MakeHuman cast, one continuous camera keyed to the narration.
import * as THREE from 'three';
import { W, H, renderer, scene, camera, sun, hemi } from '/web/world.js';
import { skyState, applySky } from '/web/sky.js';
import { composer, dof, grade, bloom, inkSetup } from '/web/post.js';
import { K, KEYS, applyCam, camAt } from '/web/cam.js';
import { build, G, P, M, LAYOUT, setSection, updateRoofs, canvasTex, place, pmat, box, SECT } from '/web/world3.js';
import { Actor, POSES } from '/web/actor.js';
import { Car } from '/web/veh2.js';
import { cl, ramp, sm, lerp, words } from '/web/motion.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
renderer.localClippingEnabled = true;
const FPS = 30; const WORDS = await (await fetch('/audio/words.json')).json(); const LIPS = await (await fetch('/audio/lips.json')).json();
const DUR = Math.ceil((WORDS[WORDS.length - 1][2] + 2.6) * 10) / 10; window.TOTAL = Math.round(DUR * FPS);
const { T, TE } = words(WORDS);
const EV = []; window.EVENTS = EV; const ev = (t, name, g = 1) => EV.push([+t.toFixed(3), name, g]);
await document.fonts.ready;
console.log('build start', Math.round(performance.now())); await build(); console.log('build done', Math.round(performance.now()));

// ================================================================ cast
const CAST = [['prof', 'prof', { glasses: 'round' }], ['prof2', 'prof2', { glasses: 'round' }], ['judge', 'judge', { glasses: 'half' }], ['lawyer1'], ['lawyer2'], ['reporter', 'reporter', { glasses: 'half' }],
  ['guard1'], ['guard2'], ['guard3'], ['guard1b', 'guard1'], ['guard2b', 'guard2'], ['guard3b', 'guard3'], ['captain'], ['tough'], ['mom'], ['oldcon'], ['manager'], ['cop1'], ['cop2'], ['teller'], ['wife'], ['kid1'], ['kid2']];
const A = {}; let seed = 3;
for (const [k, file, look] of CAST) { A[k] = await Actor.create(file || k, look || {}, seed++); console.log('cast', k, Math.round(performance.now())); A[k].root.visible = false; scene.add(A[k].root); A[k].name = k; }
const ACTMATS = Object.values(A).flatMap(a => a.root.children.length ? collectMats(a.root) : []);
function collectMats(o) { const s = new Set(); o.traverse(m => { if (m.isMesh) (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => s.add(x)); }); return [...s]; }
// ================================================================ props
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.6, metalness: o.m ?? 0, emissive: o.e ? new THREE.Color(o.e) : undefined, emissiveIntensity: o.ei ?? 1 });
function stick(L, r, c, y0 = 0) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 12), mat(c)); m.position.y = y0 + L / 2; m.castShadow = true; g.add(m); return g; }
const PR = {};
PR.gavel = (() => { const g = stick(0.24, 0.011, '#5a3418', -0.07); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.11, 16).rotateZ(Math.PI / 2), mat('#5a3418', { r: 0.4 })); hd.position.y = 0.17; hd.castShadow = true; g.add(hd); return g; })();
PR.mop = (() => { const g = stick(1.45, 0.013, '#c8b088', -0.85); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.16, 14), mat('#e8e0cc', { r: 0.95 })); hd.position.y = -0.88; hd.castShadow = true; g.add(hd); return g; })();
PR.mop2 = PR.mop.clone(true); PR.mopCell = PR.mop.clone(true);
PR.flash = (() => { const g = stick(0.22, 0.017, '#202022', -0.08); const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.04, 16), mat('#fff', { e: '#ffe8a0', ei: 2.5 })); lens.position.y = 0.16; g.add(lens); return g; })();
PR.flash2 = PR.flash.clone(true);
PR.hammer = (() => { const g = stick(0.3, 0.012, '#7a5030', -0.08); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.035), mat('#555', { m: 0.8, r: 0.35 })); hd.position.y = 0.22; g.add(hd); return g; })();
PR.spoon = (() => { const g = stick(0.15, 0.005, '#c8ccd2', -0.03); g.children[0].material.metalness = 0.9; const b = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8).scale(1, 1.6, 0.4), g.children[0].material); b.position.y = 0.13; g.add(b); return g; })();
PR.cup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.1, 16), mat('#f0ece2')); PR.cup2 = PR.cup.clone(); PR.cup3 = PR.cup.clone();
PR.pot = (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.16, 16), mat('#2a1408', { r: 0.2 })); g.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 12, Math.PI), mat('#222')); h.position.set(0.08, 0, 0); h.rotation.z = -Math.PI / 2; g.add(h); return g; })();
PR.bread = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10).scale(1.5, 0.8, 1), mat('#c88a48', { r: 0.9 }));
PR.goldBar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.075, 0.12), M.gold); PR.goldBar.castShadow = true;
PR.cash = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.07), M.cash);
PR.clip = (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.01), mat('#8a6a48')); g.add(b); const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.24), new THREE.MeshStandardMaterial({ map: canvasTex(256, 320, (g2) => { g2.fillStyle = '#f4f0e4'; g2.fillRect(0, 0, 256, 320); g2.fillStyle = '#334'; g2.font = '700 22px Nunito'; ['GOLD 240', 'CASH 380', '', 'COUNT 239', 'DIFF  -1'].forEach((l, i) => g2.fillText(l, 20, 50 + i * 44)); g2.fillStyle = '#c22'; g2.fillText('?!', 200, 226); }) })); pp.position.z = 0.006; g.add(pp); return g; })();
PR.bag = (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.13), mat('#b88c5a', { r: 0.95 })); b.position.y = -0.16; b.castShadow = true; g.add(b); return g; })();
PR.letter = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.27), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: canvasTex(400, 540, (g) => { g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, 400, 540); g.fillStyle = '#223'; g.font = '700 26px Nunito'; g.fillText('STATE PRISON', 110, 50); g.font = '600 21px Nunito';
  ['To whom it may concern,', '', 'In five years he never', 'missed a day of mopping.', '', 'He is the most', 'trustworthy man', "I have ever met.", '', '   — The Captain'].forEach((l, i) => g.fillText(l, 30, 110 + i * 38)); }) }));
PR.legPipe = stick(0.4, 0.02, '#4a4c52', -0.2);
PR.paper = (() => { const g = new THREE.Group(); const t = canvasTex(1024, 1320, (c) => { c.fillStyle = '#efe8d6'; c.fillRect(0, 0, 1024, 1320); c.fillStyle = '#1a1a1a'; c.font = '900 64px Georgia'; c.textAlign = 'center'; c.fillText('THE CITY HERALD', 512, 90); c.fillRect(40, 112, 944, 6);
  c.font = '700 26px Georgia'; c.fillText('CLASSIFIEDS', 512, 160); c.textAlign = 'left'; c.font = '500 20px Georgia'; for (let i = 0; i < 30; i++) { c.fillStyle = '#555'; c.fillRect(60 + (i % 3) * 310, 200 + Math.floor(i / 3) * 110, 260, 8); c.fillRect(60 + (i % 3) * 310, 220 + Math.floor(i / 3) * 110, 220, 8); }
  c.fillStyle = '#fff8d8'; c.fillRect(360, 520, 300, 210); c.strokeStyle = '#a8281e'; c.lineWidth = 8; c.strokeRect(360, 520, 300, 210); c.fillStyle = '#a8281e'; c.textAlign = 'center'; c.font = '900 34px Georgia'; c.fillText('NIGHT CLEANER', 510, 575); c.fillText('WANTED', 510, 615); c.fillStyle = '#222'; c.font = '700 26px Georgia'; c.fillText('City Bank', 510, 660); c.font = '500 20px Georgia'; c.fillText('Apply within', 510, 700); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.54), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.85 })); g.add(m); return g; })();
const secCam = new THREE.Group(); secCam.position.set(44.4, 3.5, -24.55); scene.add(secCam); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.3), mat('#e8e6e0', { r: 0.4 })); b.rotation.x = 0.35; secCam.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 16).rotateX(Math.PI / 2), mat('#111', { r: 0.1, m: 0.5 })); l.position.set(0, -0.06, 0.16); secCam.add(l); PR.led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), mat('#300', { e: '#ff2020', ei: 3 })); PR.led.position.set(0.05, 0.02, 0.15); secCam.add(PR.led); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 8), mat('#888')); arm.position.set(0, 0.12, -0.1); secCam.add(arm); }
// newspaper headline (alley vending box) and the apology page
P.paperFront.material.map = canvasTex(512, 420, (c) => { c.fillStyle = '#efe8d6'; c.fillRect(0, 0, 512, 420); c.fillStyle = '#111'; c.font = '900 34px Georgia'; c.textAlign = 'center'; c.fillText('THE CITY HERALD', 256, 42); c.fillRect(20, 54, 472, 4);
  c.font = '900 46px Georgia'; c.fillText('THE MAN WHO', 256, 112); c.fillText('ROBBED HIMSELF', 256, 162); c.fillStyle = '#ccc'; c.fillRect(150, 186, 212, 200); c.fillStyle = '#555'; c.beginPath(); c.arc(256, 260, 46, 0, 7); c.fill(); c.fillRect(186, 310, 140, 76); c.fillStyle = '#222'; c.font = '700 18px Georgia'; c.fillText('Bank manager arrested', 256, 408); });
P.paperFront.material.needsUpdate = true;
const apology = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.78), new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(900, 1170, (c) => { c.fillStyle = '#efe8d6'; c.fillRect(0, 0, 900, 1170); c.fillStyle = '#111'; c.font = '900 30px Georgia'; c.fillText('THE CITY HERALD', 30, 50); c.font = '700 30px Georgia'; c.textAlign = 'right'; c.fillText('9', 870, 50); c.textAlign = 'left'; c.fillRect(30, 64, 840, 4);
  c.font = '900 54px Georgia'; c.fillText('Pumpkin Wins Prize', 40, 140); c.fillStyle = '#bbb'; c.fillRect(40, 170, 520, 380); for (let i = 0; i < 26; i++) { c.fillStyle = '#666'; c.fillRect(40 + (i % 2) * 430, 580 + Math.floor(i / 2) * 42, 380, 10); } for (let i = 0; i < 12; i++) { c.fillStyle = '#666'; c.fillRect(600, 180 + i * 32, 250, 9); }
  c.strokeStyle = '#222'; c.lineWidth = 2; c.strokeRect(760, 1090, 110, 60); c.fillStyle = '#111'; c.font = '700 13px Georgia'; c.fillText('CORRECTION:', 766, 1106); c.font = '500 11px Georgia'; c.fillText('The bank manager', 766, 1122); c.fillText('did not rob himself.', 766, 1136); c.fillText('Sorry.', 766, 1148); }) }));
apology.position.set(45.2, 1.0, 8.75); apology.rotation.set(0, Math.PI, 0); apology.material.color.set('#d8d0bc'); const standB = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.6, 0.04), mat('#6a4a30')); standB.position.set(45.2, 0.94, 8.79); standB.castShadow = true; scene.add(standB); scene.add(apology); const bench2 = await place(scene, 'painted_wooden_bench', 49.6, 0.14, 7.9, { dir: 'assets', ry: Math.PI });
// vehicles
const van = new Car('van', '#e8e4dc'); const police = new Car('hatch', '#1e2a48'); const truck = new Car('truck', '#e8e2d8'); const truck2 = new Car('truck', '#d8d2c8');
[van, police, truck, truck2].forEach(v => v.grp.visible = false); const lightbar = new THREE.Group(); const lbR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.18), mat('#300', { e: '#ff2020', ei: 0.4 })), lbB = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.18), mat('#003', { e: '#2050ff', ei: 0.4 })); lbR.position.x = -0.18; lbB.position.x = 0.18; lightbar.add(lbR, lbB); lightbar.rotation.y = Math.PI / 2;
police.body.add(lightbar); lightbar.position.set(-0.2, 1.62, 0);
function straight(x0, z0, x1, z1) { const a = V(x0, 0, z0), b = V(x1, 0, z1), L = a.distanceTo(b); return { len: L, at: (s) => a.clone().lerp(b, s / L), tan: () => b.clone().sub(a).normalize() }; }
const alleyRoute = straight(14, -36.2, 70, -36.2), carS = (t) => t < tWatched + 0.4 ? 20.4 : 20.4 + 0.5 * 2.2 * (t - tWatched - 0.4) ** 2, mainRoute = straight(10, 2.6, 90, 2.6), mainRouteW = straight(90, -2.6, 10, -2.6);
// rain (instanced streaks around the alley), only in the window/alley evening scene
const rainN = 1400; const rain = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004, 0.004, 0.45, 3), new THREE.MeshBasicMaterial({ color: '#c8d4e8', transparent: true, opacity: 0.35, depthWrite: false }), rainN); rain.frustumCulled = false; scene.add(rain); const rainSeed = []; for (let i = 0; i < rainN; i++) rainSeed.push([Math.random(), Math.random(), Math.random()]);
function updRain(t, on) { rain.visible = on > 0.01; if (!rain.visible) return; const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), 0.12);
  for (let i = 0; i < rainN; i++) { const [a, b, c] = rainSeed[i]; const y = 9 - ((t * 7.5 + c * 9) % 9); m4.compose(V(22 + a * 44, y, -38.4 + b * 4.3), q, V(1, 1, 1)); rain.setMatrixAt(i, m4); } rain.instanceMatrix.needsUpdate = true; rain.material.opacity = 0.32 * on; }
// interior light rig (fixed count -> no shader recompiles): 5 points + 1 spot (flashlight)
const RIG = Array.from({ length: 5 }, () => { const l = new THREE.PointLight(0xffd8a8, 0, 14, 2); scene.add(l); return l; });
const spot = new THREE.SpotLight(0xfff0d0, 0, 18, 0.32, 0.5, 1.6); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); scene.add(spot, spot.target);
function rig(list) { RIG.forEach((l, i) => { const s = list[i]; if (!s) { l.intensity = 0; return; } l.position.set(s[0], s[1], s[2]); l.intensity = s[3]; l.color.set(s[4] || '#ffd8a8'); l.distance = s[5] || 14; }); }
inkSetup(scene);

// ================================================================ word times
const t0 = 0, tCourt = T('The whole courtroom'), tLawyers = T('The lawyers laughed.'), tGuardsL = T('The guards laughed.'), tReporter = T('Even the court reporter'), tWipe = T('to wipe her eyes.'), tThirty = T('In thirty years'), tEvery = T('every kind of plea.');
const tNever = T('But never this one.'), tShrug = T('The judge just shrugged'), tBangs = T('He bangs the gavel.'), tBows = T('The prisoner bows,'), tThank = T('says thank you,'), tWalks = T('and walks back'), tBack = T('Back in his cell,'), tHappiest = T('he was the happiest');
const tWakes = T('He wakes before'), tMakes = T('He makes his bed'), tMorning = T('He says good morning'), tOther = T('The other prisoners'), tMen = T('Men who get five'), tPunch = T('punch walls.'), tHums = T('This one hums.');
const tMopped = T('He mopped the floors,'), tFixed = T("fixed the guard's"), tNeverC = T('and never complained'), tBroken = T('The coffee machine had been'), tClip = T('He fixed it with'), tString = T('a bit of string.'), tLoved = T('After that, the guards'), tBread = T('They slipped him'), tKeepMop = T('They let him keep'), tCalled = T('They called him');
const tView = T('And the only view'), tBankWall = T('the back wall of the city bank.'), tRed = T('Red brick,'), tDoor = T('one iron door.'), tBackToBack = T('The bank and the prison'), tRats = T('rats and rain.'), tHate = T('Most prisoners would'), tStand = T("He'd stand at the window"), tSunset = T('like it was a sunset.');
const tNight = T('But every night,'), tScritch = T('Scritch.'), tSoft = T('Soft and steady,'), tGuardStop = T('The night guard would stop,'), tShine = T('and shine his flashlight'), tLying = T('The Professor would be lying'), tStopped = T('The scraping always stopped'), tTore = T('So, they tore');
const tSix = T('Six guards,'), tAngryCap = T('a very angry captain.'), tFlipped = T('They flipped the mattress,'), tTapped = T('tapped every brick,'), tToilet = T('and even checked inside'), tKnocked = T('They knocked on the floor.'), tDrain = T('They shone lights'), tLegs = T('They took the legs'), tNothing = T('Nothing.');
const tCorr = T('The Professor stood in the corridor'), tCoffeeQ = T('wanted coffee.'), tRatsC = T('The captain decided'), tMeanwhile = T('Meanwhile,'), tMonday = T('Every Monday, the vault'), tGoldHere = T('A gold bar here,'), tCashThere = T('a stack of cash there.'), tNeverLot = T('Never a lot.'), tNewsp = T('Never enough to make'), tNumbers = T('Just enough that'), tNoLocks = T('No broken locks,');
const tSteel = T('The vault had a steel'), tSixNum = T('a lock with six numbers.'), tHourly = T('The guards checked it'), tCameras = T('The cameras saw nothing.'), tFriday = T('Every Friday night,'), tMonMorn = T('Every Monday morning,'), tArrest = T('So, the police arrested'), tCode = T('He was the only one'), tCried = T('He cried in the back'), tSwore = T('He swore on his mother.'), tSwore2 = T('He swore on his children.'), tNobody = T('Nobody believed him.'), tHeadline = T('The newspapers called him');
const tWatched = T('From his little window,'), tStopHum = T('And for the first time'), tYouSee = T('You see,'), tUnder = T('It went under the wall'), tSpoon = T('He started it'), tMopHandle = T('Then the handle'), tPockets = T('A little every night,'), tDrainE = T('emptied down the drain'), tVolunteer = T("That's why he volunteered"), tLightOn = T("That's why the scraping"), tEntrance = T('The entrance was under'), tTapped2 = T('it tapped exactly');
const tUCell = T('Under the cell.'), tUAlley = T('Under the alley.'), tUBank = T('Under the bank.'), tUp = T('Then straight up,'), tCrawled = T('Every night, he crawled'), tBackBed = T('and was back in bed'), tGold2 = T('A gold bar here.', 200), tPanic = T('Never enough to panic'), tCarry = T('Never so much'), tDidnt = T("He didn't want"), tEmpty = T('He just needed');
const tBehind = T('behind a brick'), tCutSo = T("he'd cut so"), tUnderOne = T('under one');
const tInnocent = T('But now an innocent'), tMonth = T('So for the next month,'), tLittle = T('Every night, a little more.'), tCounting = T('And the bank kept counting.'), tLighter = T('And every Monday, the vault was lighter.'), tLocked = T('With the manager locked up.'), tStuck = T('The police were stuck.'), tCant = T("You can't rob"), tThrew = T('The judge threw'), tHome = T('The manager went home'), tApology = T('the newspapers printed');
const tOnly = T('Then the bank did'), tMoved = T('It moved the vault'), tTrucks = T('The Professor heard the trucks'), tListened = T('He listened to them'), tBed2 = T('Then he went back to bed,'), tNoScrape = T('there was no scraping');
const tFive = T('Five years later,'), tWalksOut = T('He walks out with'), tLetterW = T('a letter of recommendation'), tLineUp = T('The guards line up'), tAsks = T('One of them asks'), tSmiles = T('The Professor smiles.'), tJob = LIPS.d06.t0, tAd = T('The bank had posted'), tApplied = T('He applied.'), tRefs = T('They looked at his references.'), tFiveYrs = T('Five years of perfect'), tHired = T('They hired him'), tEveryN = T('And every night, he mops'), tSpot = T('The spot where,'), tBecause = T('Because when a bank');
window.MARKERS = { tCourt, tBack, tView, tNight, tTore, tMeanwhile, tYouSee, tInnocent, tHome, tFive, tAd, tEveryN, tBecause, DUR };

// ================================================================ sky / time of day
const SKYK = [[0, 'golden', 1], [tWakes - 0.1, 'dawn2', 1.6], [tMorning, 'golden', 2.5], [tView - 0.2, 'sunset', 2.0], [tNight - 0.2, 'night2', 1.6], [tTore + 0.3, 'golden', 1.4], [tFriday + 0.2, 'night2', 0.6], [tMonMorn + 0.1, 'golden', 0.5], [tYouSee + 1.0, 'golden', 1],
  [tSpoon - 0.3, 'night2', 1.0], [tGold2 - 0.2, 'night2', 0.5], [tDidnt, 'night2', 0.5], [tInnocent - 0.6, 'golden', 1.0], [tTrucks - 0.4, 'night2', 1.2], [tFive + 0.3, 'golden', 1.6], [tEveryN - 0.4, 'night2', 1.4]];
// month time-lapse: day/night flicker while the section view holds wide
function timelapse(t) { return null; if (t < tMonth + 0.3 || t > tLighter + 1.0) return null; const u = (t - tMonth) / 1.6; return 0.5 + 0.5 * Math.cos(u * Math.PI * 2); }

// ================================================================ staging coordinates
const CR = { judge: V(45.0, 0.9, 18.05), spot: V(42.2, 0, 27.75), lw2: V(40.6, 0, 27.75), lw1: V(49.0, 0, 27.75), rep: V(50.45, 0, 21.5), g1: V(38.6, 0, 28.6), g2: V(51.7, 0, 28.9) };
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const headOf = (who) => who.headWorld();
const SEAT = { gal1: V(37.2, 0, 31.05 + 0.22), gal2: V(53.6, 0, 32.55 + 0.22) };
const CELL = { bedHead: V(44.35, 0.5, -39.47), stand: V(46.55, 0, -39.55), door: V(45.5, 0, -42.9), mopCorner: V(46.75, 0, -42.2) };

// ================================================================ acting (keyed to words)
const { prof, prof2, judge, lawyer1, lawyer2, reporter, guard1, guard2, guard3, guard1b, guard2b, guard3b, captain, tough, mom, oldcon, manager, cop1, cop2, teller, wife, kid1, kid2 } = A;
const jHead = V(45.0, 2.15, 18.1);
// --- courtroom
prof.act([{ t: 0, pose: 'plead', face: 'pleading', look: jHead, dur: 0.01, fdur: 0.01 }, { t: tCourt, face: 'worried' }, { t: tLawyers, look: lawyer1 }, { t: tThirty, look: jHead, face: 'pleading' },
  { t: tNever + 0.3, pose: 'plead', face: 'pleading' }, { t: tShrug + 0.5, face: 'surprised', pose: 'idle' }, { t: tBangs + 0.45, face: 'joy' }, { t: tBows, pose: 'bow', face: 'joy', dur: 0.5 }, { t: tWalks - 0.25, pose: 'idle', face: 'grin', look: null, dur: 0.4 }]);
prof.lip(LIPS.d04);
judge.act([{ t: 0, pose: { ...POSES.sitDesk, seatH: 0.48 }, face: 'bored', look: prof, dur: 0.01 }, { t: tCourt + 0.4, face: 'deadpan' }, { t: tThirty, pose: { ...POSES.listenChin, sit: 1, seatH: 0.48 }, face: 'bored' },
  { t: tShrug, pose: { ...POSES.shrug, sit: 1, seatH: 0.48 }, face: 'bored', dur: 0.35 }, { t: tShrug + 1.3, pose: { ...POSES.sitDesk, seatH: 0.48 }, face: 'deadpan' }, { t: tBangs - 0.75, pose: { ...POSES.gavelUp, sit: 1, seatH: 0.48 }, dur: 0.35 }, { t: tBangs + 0.12, pose: { ...POSES.gavelDn, sit: 1, seatH: 0.48 }, dur: 0.1 }, { t: tBangs + 0.9, pose: { ...POSES.sitDesk, seatH: 0.48 }, dur: 0.6 }]);
judge.lip(LIPS.d05); judge.hold(PR.gavel, 'R');
const laugh = (a, t, pose = 'laughHold') => a.act([{ t, pose, face: 'laugh', dur: 0.35 }, { t: t + 2.6, pose: 'idle', face: 'amused', dur: 0.8 }]);
lawyer1.act([{ t: 0, pose: 'idle', face: 'neutral', look: judge, dur: 0.01 }, { t: tCourt + 0.1, look: prof, face: 'surprised' }]); laugh(lawyer1, tCourt + 0.35, 'laughBack'); laugh(lawyer1, tLawyers - 0.1, 'laughHold');
lawyer2.act([{ t: 0, pose: 'folded', face: 'worried', look: prof, dur: 0.01 }]); laugh(lawyer2, tCourt + 0.5, 'laughHold'); lawyer2.act([{ t: tLawyers + 1.3, look: judge }]);
guard1.act([{ t: 0, pose: 'attention', face: 'stern', look: prof, dur: 0.01 }]); laugh(guard1, tCourt + 0.6, 'laughBack'); laugh(guard1, tGuardsL - 0.15, 'laughHold');
guard2.act([{ t: 0, pose: 'handsHips', face: 'stern', look: prof, dur: 0.01 }]); laugh(guard2, tCourt + 0.4, 'laughHold'); laugh(guard2, tGuardsL - 0.1, 'laughBack');
reporter.act([{ t: 0, pose: { ...POSES.type, sit: 1, seatH: 0.46 }, face: 'neutral', look: V(49.5, 0.7, 21.5), dur: 0.01 }, { t: tCourt + 0.2, face: 'amused', look: prof }, { t: tReporter + 0.6, face: 'laugh' },
  { t: tReporter + 0.9, pose: { ...POSES.type, sit: 1, seatH: 0.46, L: [-0.12, -0.6, 0.5], R: [-0.12, -0.6, 0.5] }, dur: 0.3 }, { t: tWipe - 0.35, pose: { ...POSES.wipeEye, sit: 1, seatH: 0.46 }, face: 'laugh', dur: 0.45 }, { t: tThirty + 0.6, pose: { ...POSES.type, sit: 1, seatH: 0.46 }, face: 'amused', look: V(49.5, 0.7, 21.5), dur: 0.6 }]);
for (const [who, f] of [[teller, 'amused'], [cop2, 'listen']]) who.act([{ t: 0, pose: { ...POSES.sit, seatH: 0.47 }, face: f, look: prof, dur: 0.01 }, { t: tCourt + 0.3, face: 'laugh', pose: { ...POSES.laughHold, sit: 1, seatH: 0.47 } }, { t: tCourt + 3.5, face: 'amused', pose: { ...POSES.sit, seatH: 0.47 } }]);
// flashback pleaders
tough.act([{ t: 0, pose: 'idle', face: 'furious', look: jHead, dur: 0.01 }, { t: T('Let me out.') - 0.1, pose: 'angryPoint', face: 'shout', dur: 0.3 }]); tough.lip(LIPS.d01);
mom.act([{ t: 0, pose: 'plead', face: 'crying', look: jHead, dur: 0.01 }]); mom.lip(LIPS.d02);
oldcon.act([{ t: 0, pose: 'idle', face: 'sad', look: jHead, dur: 0.01 }, { t: T('Let me go home.'), pose: 'plead', dur: 0.4 }]); oldcon.lip(LIPS.d03);

// ================================================================ camera (slow, readable; holds on whatever the narration names)
Object.assign(CR, { lw1: V(47.3, 0, 27.75), g1: V(39.4, 0, 28.7), g2: V(50.4, 0, 28.9) });
const SEC = []; const secAt = (a, b) => SEC.push([a, b]);
// ---- courtroom
K(0.0, [42.8, 1.74, 26.25], [42.2, 1.63, 27.7], 30);                       // prof pleading, face to camera
K(2.2, [42.9, 1.76, 26.05], [42.2, 1.62, 27.7], 28);
K(4.2, [43.7, 2.45, 29.7], [44.6, 1.95, 19.5], 32);                          // rise behind him: the judge
K(5.0, [44.4, 2.9, 22.4], [45.0, 1.35, 28.6], 52, { ease: true });           // in front of the bench: everyone laughs
K(6.9, [44.6, 2.75, 22.9], [45.0, 1.3, 28.6], 50);
K(7.6, [44.2, 2.25, 23.9], [44.0, 1.45, 28.0], 54);                          // both lawyers
K(8.4, [46.2, 2.05, 25.0], [49.4, 1.45, 28.7], 44);                          // guard2 + lawyer1
K(9.3, [47.6, 1.9, 24.4], [50.4, 1.3, 23.0], 40);
K(10.4, [48.35, 1.55, 23.15], [50.45, 1.2, 21.5], 32);                       // the court reporter
K(12.3, [48.25, 1.58, 23.05], [50.4, 1.25, 21.5], 29);
K(13.1, [46.3, 2.3, 21.0], [45.0, 2.12, 18.1], 30, { ease: true });          // the judge, bored
K(15.7, [46.0, 2.28, 20.7], [45.0, 2.12, 18.1], 28);
K(16.45, [43.25, 1.78, 25.3], [42.2, 1.55, 27.75], 30, { ease: true });        // whip (no words): the plea spot
K(17.6, [43.2, 1.76, 25.35], [42.2, 1.52, 27.75], 30);
K(22.2, [43.1, 1.75, 25.5], [42.2, 1.52, 27.75], 29);
K(23.6, [43.3, 1.85, 25.0], [42.2, 1.55, 27.75], 30);                        // "never this one"
K(24.4, [42.95, 1.76, 26.1], [42.2, 1.63, 27.7], 28);
K(26.7, [42.92, 1.76, 26.18], [42.2, 1.63, 27.7], 27);
K(27.25, [43.3, 1.9, 25.6], [44.9, 2.05, 18.4], 30, { ease: true });         // whip pan (no words) to the judge
K(28.0, [44.6, 2.22, 21.5], [45.0, 2.12, 18.1], 30);
K(31.2, [44.85, 2.22, 20.8], [45.0, 2.12, 18.1], 28);
K(32.9, [44.9, 2.2, 20.9], [44.8, 1.95, 18.3], 30);
K(33.55, [43.3, 1.9, 25.4], [42.3, 1.45, 27.7], 32, { ease: true });         // whip back: the bow
K(35.6, [43.1, 1.85, 25.7], [42.3, 1.55, 27.8], 30);
K(36.5, [43.9, 1.7, 32.6], [43.0, 1.45, 29.4], 40);                           // he turns and walks out, beaming
K(37.5, [44.6, 1.75, 35.4], [43.7, 1.45, 32.2], 40);
K(38.1, [45.0, 9.0, 30.5], [45.2, 2.0, 10.0], 48);                           // up and out ...
K(38.7, [45.3, 15.5, 8.0], [45.4, 1.5, -16.0], 50);                           // ... over Main Street: the bank ("lottery")
K(39.3, [45.6, 7.2, -45.4], [45.4, 0.5, -40.8], 50, { ease: true });          // whip over the alley: right above his cell for "Back in his cell"
K(40.05, [46.3, 3.45, -42.35], [45.2, 0.7, -39.75], 50);                      // down over the bars
K(40.7, [46.55, 2.55, -42.15], [45.2, 0.7, -39.7], 50, { ease: true });     // the happiest man in the prison
K(42.2, [46.6, 2.45, -42.2], [45.1, 0.75, -39.6], 46);
// ---- morning in the cell
K(43.4, [46.3, 1.85, -41.9], [45.1, 0.9, -39.6], 46);                         // wakes, sits up
K(44.0, [46.75, 1.55, -40.35], [45.2, 0.9, -40.0], 46);                       // the sharp corners
K(45.0, [46.7, 1.5, -40.4], [45.2, 0.85, -39.9], 44);
K(45.3, [46.4, 2.25, -41.95], [45.55, 1.6, -42.7], 46);                      // over his shoulder, above the bar rail
K(45.6, [45.2, 1.65, -44.6], [45.6, 1.5, -42.6], 48, { ease: true });         // corridor: good morning, guards
K(47.0, [44.4, 1.7, -44.9], [45.7, 1.5, -42.7], 50);
K(48.2, [45.6, 1.75, -45.6], [45.5, 1.45, -42.6], 58);                        // the other prisoners
K(49.6, [43.4, 1.65, -43.4], [41.8, 1.45, -40.7], 44);                         // tough punches his wall
K(51.8, [43.35, 1.62, -43.3], [41.8, 1.45, -40.7], 40);
K(52.1, [44.7, 2.05, -42.5], [45.2, 1.3, -40.2], 42);                         // through the bars above the rail
K(52.4, [45.85, 1.45, -41.95], [45.2, 1.25, -39.85], 40, { ease: true });       // this one hums
K(53.4, [45.82, 1.45, -41.9], [45.2, 1.25, -39.85], 36);
K(53.62, [45.3, 2.15, -42.6], [44.0, 1.0, -44.4], 44);
K(53.78, [44.2, 1.95, -45.35], [43.4, 1.0, -44.3], 46);
K(53.9, [42.6, 1.6, -45.6], [43.8, 0.9, -44.3], 46);                           // he mops the floors
K(54.7, [41.4, 1.6, -45.6], [41.9, 0.9, -44.3], 44);
K(55.15, [28.75, 1.66, -43.85], [27.2, 1.25, -45.4], 44, { ease: true });     // whip: the guard's coffee machine
K(56.4, [28.6, 1.65, -44.0], [27.2, 1.25, -45.4], 42);                        // fixes the coffee machine
K(57.8, [28.4, 1.6, -44.3], [27.2, 1.25, -45.6], 38);
K(59.6, [28.4, 1.45, -45.25], [27.2, 1.22, -45.85], 32);                       // broken for two years
K(61.8, [28.25, 1.42, -45.35], [27.2, 1.24, -45.85], 28);                      // paper clip + string
K(62.3, [27.6, 2.3, -44.3], [28.0, 1.35, -45.0], 44);                          // over his head
K(62.9, [25.6, 1.7, -43.3], [28.2, 1.4, -44.9], 46);                           // the guards loved him
K(64.6, [25.8, 1.68, -43.3], [28.0, 1.4, -44.8], 44);
K(65.5, [45.3, 1.7, -44.6], [45.4, 1.2, -41.6], 48, { ease: true });           // mop in his cell
K(67.3, [45.0, 1.75, -44.9], [45.5, 1.35, -42.2], 46);
K(68.8, [45.1, 1.72, -44.8], [45.5, 1.4, -42.0], 46);                           // called the Professor
// ---- the view (sunset)
K(69.7, [46.435, 1.7, -40.3], [46.58, 1.68, -38.0], 40);                       // through the bars of the tiny window ...
K(70.55, [46.5, 1.7, -38.45], [45.8, 1.95, -34.2], 50);
K(71.3, [46.9, 2.0, -37.3], [41.0, 2.1, -34.3], 52);                           // ... the back wall of the city bank
K(72.1, [46.2, 2.3, -36.6], [38.5, 1.9, -34.3], 52);
K(73.8, [40.0, 1.8, -37.6], [33.4, 1.3, -34.2], 46);                          // red brick, no windows, one iron door
K(74.9, [37.0, 1.8, -37.4], [33.4, 1.3, -34.2], 42);
K(76.6, [26.0, 8.5, -36.2], [46.0, 2.0, -36.3], 50);                          // back to back, the narrow alley
K(78.3, [36.0, 0.5, -37.2], [31.0, 0.1, -37.9], 42);                          // rats and rain
K(79.6, [40.0, 0.6, -37.0], [46.0, 2.2, -38.4], 52);                          // a row of tiny windows
K(81.0, [44.5, 1.2, -36.6], [46.6, 1.9, -38.5], 46);
K(82.4, [46.6, 1.72, -37.35], [46.58, 1.68, -38.6], 36);                      // his face behind the bars
K(84.0, [46.6, 1.72, -37.45], [46.58, 1.68, -38.6], 32);
K(85.6, [46.62, 1.72, -37.8], [46.58, 1.68, -38.6], 30);
K(85.78, [46.58, 1.68, -38.45], [46.5, 1.7, -42.5], 40);                      // through the tiny window
K(86.02, [46.1, 2.2, -42.5], [49.5, 1.7, -44.4], 44);                        // ... and out through the bars
// ---- night: scritch
K(86.4, [52.0, 1.75, -44.7], [46.0, 1.4, -43.9], 50, { ease: true });         // the corridor at night, guard stops
K(88.4, [51.0, 1.7, -44.6], [45.5, 1.2, -43.6], 46);
K(89.6, [46.4, 0.6, -43.0], [45.2, 0.35, -39.6], 48);                         // low: under the bed
K(91.2, [46.0, 0.45, -42.65], [45.1, 0.25, -39.4], 44);
K(93.6, [45.8, 0.42, -42.6], [45.0, 0.22, -39.2], 40);
K(94.4, [48.6, 1.6, -44.7], [46.6, 1.5, -43.5], 46, { ease: true });          // the night guard: stop, listen, flashlight
K(97.6, [47.9, 1.65, -44.5], [45.6, 1.2, -42.0], 48);
K(98.4, [46.1, 1.35, -42.75], [45.3, 0.7, -39.5], 46);                        // lying on his back, snoring
K(100.6, [45.9, 1.25, -42.6], [45.2, 0.68, -39.5], 40);
K(102.4, [46.2, 1.4, -43.2], [45.3, 0.8, -39.6], 44);
K(104.6, [47.6, 1.7, -44.6], [46.0, 1.3, -42.8], 50);                         // the guard gives up
// ---- they tore his cell apart
K(106.2, [47.4, 2.2, -45.2], [45.4, 0.9, -41.0], 56, { ease: true });
K(108.4, [48.2, 2.1, -45.4], [45.8, 1.1, -42.4], 58);                         // six guards, a hammer, the captain
K(110.2, [49.4, 1.8, -45.2], [47.6, 1.5, -43.7], 44);
K(111.4, [45.9, 1.9, -42.8], [45.0, 0.8, -40.2], 50);                         // mattress, bricks, toilet
K(113.2, [45.8, 1.75, -42.75], [44.4, 1.0, -41.0], 48);
K(114.8, [46.65, 1.7, -42.0], [44.5, 0.6, -41.7], 50);
K(115.8, [46.4, 1.45, -44.8], [45.0, 0.3, -43.7], 46);                        // knock the floor
K(117.0, [46.0, 1.4, -45.4], [44.2, 0.2, -44.4], 44);                         // the drain
K(118.4, [46.5, 1.95, -43.3], [45.3, 0.9, -40.6], 42);                         // the bed legs
K(120.4, [46.6, 1.9, -45.6], [45.8, 1.25, -42.5], 54);                        // nothing.
K(121.6, [50.8, 1.7, -43.3], [49.2, 1.5, -44.4], 42);                         // prof in the corridor with mop + coffee
K(125.8, [50.6, 1.7, -43.2], [49.2, 1.5, -44.4], 36);
K(126.4, [50.4, 1.55, -45.45], [48.6, 0.9, -44.6], 48);
K(126.9, [48.6, 1.0, -45.5], [47.6, 0.6, -44.0], 50);                         // the captain decided it was rats
K(128.3, [48.7, 1.2, -45.5], [47.6, 1.3, -44.0], 46);
// ---- meanwhile, the bank
K(128.85, [48.0, 7.5, -46.0], [46.4, 1.0, -41.0], 52);
K(129.4, [45.4, 30.0, -38.2], [45.2, 0.0, -34.6], 50, { ease: true });       // map view: prison | alley | the bank next door
K(129.9, [45.35, 29.0, -37.9], [45.2, 0.0, -34.4], 49);
K(130.35, [44.8, 15.0, -31.5], [44.8, 0.6, -29.0], 52);                       // dive through the bank roof
K(131.0, [44.0, 2.6, -26.5], [45.0, 1.2, -32.0], 54);                         // in the vault
K(132.4, [43.6, 1.8, -27.6], [44.2, 1.4, -31.0], 46);
K(134.2, [42.2, 1.2, -31.4], [42.2, 0.6, -33.0], 48);                         // a gold bar here
K(135.6, [40.45, 2.0, -31.55], [39.85, 1.85, -32.8], 44);                     // a stack of cash there (the gap)
K(137.0, [45.6, 1.85, -28.9], [44.0, 1.5, -30.6], 42);                        // the manager, puzzled
K(139.0, [43.45, 1.6, -31.75], [44.0, 1.55, -30.55], 34);                     // the numbers
K(140.8, [43.5, 1.55, -31.7], [44.05, 1.25, -30.45], 30);
K(141.05, [42.9, 1.6, -25.7], [43.2, 1.45, -23.0], 44);                      // out through the open door
K(141.32, [43.5, 1.65, -22.5], [43.0, 1.4, -24.6], 40);                       // clear of the swing: the door slams
K(141.75, [43.0, 1.62, -23.4], [43.0, 1.5, -24.37], 34);                         // no broken locks
K(143.8, [43.0, 1.62, -23.55], [43.0, 1.58, -24.37], 28);
K(145.4, [44.6, 1.9, -22.4], [42.6, 1.1, -24.2], 46);                         // a steel door a foot thick
K(147.0, [42.25, 1.62, -23.42], [42.57, 1.6, -23.8], 26);                       // six numbers
K(147.45, [42.7, 1.7, -22.3], [43.4, 1.45, -23.6], 44);
K(148.3, [46.2, 1.75, -21.8], [44.6, 1.35, -23.6], 46);                         // checked every hour
K(149.9, [45.6, 2.6, -22.4], [44.4, 3.45, -24.5], 34);                       // the cameras saw nothing
K(151.2, [45.6, 1.9, -21.0], [43.2, 1.2, -24.6], 48);                         // friday: locked
K(153.2, [45.4, 1.9, -21.2], [43.2, 1.2, -24.6], 46);
K(154.4, [43.0, 1.8, -23.0], [43.4, 1.2, -29.0], 50);                         // monday: something gone
K(156.0, [40.9, 1.7, -28.9], [44.3, 1.35, -28.9], 48);                        // police arrest the manager
K(158.3, [41.2, 1.68, -28.6], [44.2, 1.45, -28.6], 44);
K(159.4, [41.7, 1.66, -28.45], [44.2, 1.55, -28.45], 36);                      // the only one with the code
K(160.75, [41.9, 1.66, -28.45], [44.2, 1.58, -28.45], 33);
K(161.05, [39.0, 13.5, -33.5], [36.0, 0.5, -36.5], 50);                        // up and over the bank wall
K(161.45, [36.6, 1.6, -37.6], [34.6, 1.2, -36.4], 46, { ease: true });          // alley: the police car
K(162.4, [34.75, 1.75, -37.95], [33.9, 1.0, -35.9], 38);                       // crying in the back seat
K(165.6, [34.65, 1.72, -37.95], [33.9, 1.03, -35.9], 34);
K(166.6, [38.6, 1.7, -37.4], [35.8, 1.4, -35.6], 46);                         // nobody believed him
K(167.8, [36.55, 0.95, -35.45], [36.2, 0.69, -34.76], 40, { ease: true });       // the headline
K(170.3, [36.55, 0.93, -35.32], [36.2, 0.69, -34.76], 32);
K(170.75, [39.0, 2.2, -34.45], [46.5, 1.6, -38.4], 40);
K(171.3, [46.2, 1.62, -35.45], [46.58, 1.7, -38.5], 30, { ease: true });         // he watched from his little window
K(172.3, [46.15, 1.62, -35.4], [46.58, 1.7, -38.5], 30);
K(172.95, [45.3, 1.62, -34.55], [37.5, 1.1, -36.2], 40);                        // ... the police car with the manager
K(173.9, [45.4, 2.2, -34.5], [42.2, 1.0, -36.2], 40);
K(174.35, [45.4, 2.25, -34.5], [45.6, 0.9, -36.3], 46);                          // it passes right by
K(174.85, [45.6, 2.0, -34.6], [47.2, 1.55, -38.4], 38);
K(175.5, [46.55, 1.7, -37.4], [46.58, 1.68, -38.6], 32);                       // he stopped humming
K(177.4, [46.55, 1.71, -37.55], [46.58, 1.68, -38.6], 28);
// ---- the reveal: section view along x = 46 (camera east of the cut, looking west)
K(178.6, [54.0, 3.6, -36.2], [46.0, 0.2, -36.2], 50, { ease: true });
K(180.2, [62.0, 2.6, -35.8], [45.6, -0.6, -35.8], 50);                        // cell | alley | vault + the soil below
K(184.0, [62.5, 2.4, -35.8], [45.6, -0.7, -35.8], 48);
K(184.8, [50.6, 0.4, -39.4], [45.4, -0.3, -39.0], 44);                        // the spoon
K(187.2, [50.2, 0.35, -39.3], [45.3, -0.35, -39.0], 40);
K(189.4, [51.0, 1.2, -40.6], [45.5, 0.6, -40.2], 46);                         // pockets of dirt
K(191.4, [51.0, 1.3, -42.6], [45.2, 0.5, -44.0], 50);                         // emptied down the drain
K(193.8, [50.6, 1.4, -43.0], [45.0, 0.6, -44.2], 46);
K(196.0, [51.0, 1.4, -41.6], [45.4, 0.7, -40.2], 50);                         // light on -> in bed
K(198.6, [49.0, 0.55, -40.0], [45.1, 0.25, -39.2], 42);                       // the entrance was under the bed
K(199.9, [46.3, 0.25, -39.6], [45.05, 0.12, -38.85], 40);                    // under the bed
K(200.6, [45.45, 0.21, -39.62], [45.05, 0.11, -38.77], 36, { ease: true });   // behind a brick
K(203.45, [45.35, 0.2, -39.55], [45.05, 0.11, -38.77], 32);                  // ... tapped exactly like the others
K(204.4, [50.0, -0.6, -39.2], [45.3, -1.3, -38.6], 44);                       // under the cell ...
K(205.7, [49.8, -0.9, -36.8], [45.3, -1.6, -36.6], 44);                       // ... under the alley ...
K(206.8, [49.8, -0.9, -34.2], [45.4, -1.6, -34.2], 44);                       // ... under the bank
K(208.2, [50.0, -0.6, -32.6], [45.5, -1.2, -32.4], 44);
K(210.2, [50.2, 1.2, -32.0], [45.6, 0.7, -32.0], 46);                         // up into the darkest corner of the vault
K(212.6, [49.6, 1.45, -31.0], [45.0, 0.8, -32.4], 48);
K(214.2, [52.0, 1.0, -36.0], [45.4, -0.8, -36.4], 50);                        // back through the tunnel ...
K(215.6, [51.0, 1.4, -40.2], [45.2, 0.6, -39.6], 46);                         // ... in bed before the count
K(216.4, [50.4, -0.8, -36.2], [45.4, -1.55, -36.1], 42);                      // the stash grows
K(221.6, [50.2, -0.7, -36.1], [45.4, -1.55, -36.0], 38);
K(222.6, [51.0, 1.2, -40.0], [45.3, 0.6, -39.5], 44);                         // he didn't want to get out
K(224.0, [53.0, 1.7, -30.0], [45.5, 1.0, -30.5], 48);                          // empty the vault
K(225.55, [52.3, 1.75, -28.9], [45.4, 1.0, -30.3], 46);                        // ... hold on the shelves through "vault."
K(226.55, [60.0, 2.8, -8.0], [44.5, 1.0, -5.0], 50);                            // wide slide along the cut, across town
K(227.55, [49.0, 1.5, 13.6], [43.6, 1.0, 14.4], 38);                           // an innocent man in a cell
K(228.75, [48.6, 1.45, 13.7], [43.6, 1.0, 14.4], 34);
K(229.75, [60.0, 2.6, -12.0], [44.5, 0.2, -15.0], 50);                          // wide slide back ...
K(230.75, [52.0, -0.5, -35.9], [45.4, -1.7, -35.7], 44);                        // the Professor kept going
K(232.9, [50.6, -0.85, -35.8], [45.4, -1.75, -35.7], 38);                      // every night, a little more
K(233.85, [48.6, 1.65, -29.9], [43.5, 1.2, -31.0], 42);                      // the bank kept counting
K(235.1, [48.4, 1.7, -30.0], [43.5, 1.15, -31.1], 38);
K(236.7, [51.5, 2.1, -29.2], [42.0, 1.0, -31.5], 48);                         // the vault was lighter
K(236.95, [51.4, 2.1, -28.9], [42.0, 1.0, -31.4], 48);
K(237.55, [60.0, 2.8, -8.0], [44.5, 1.0, -5.0], 50);                            // wide slide across town
K(238.15, [49.6, 1.6, 13.0], [43.6, 1.0, 14.2], 40);                           // locked up
K(239.0, [50.5, 1.8, 8.6], [44.4, 1.1, 7.6], 40);                              // the police were stuck
K(240.2, [49.0, 1.5, 13.6], [43.6, 1.0, 14.4], 36);                            // can't rob a bank from a cell
K(241.6, [48.8, 1.5, 13.65], [43.6, 1.0, 14.4], 33);
K(242.45, [49.6, 2.2, 18.7], [45.0, 1.9, 18.1], 36);                           // the judge threw the case out
K(243.6, [49.2, 2.2, 18.8], [45.0, 1.9, 18.1], 32);
K(244.2, [53.0, 2.4, 3.6], [50.5, 1.2, 7.4], 46, { ease: true });             // the manager goes home to his family
K(245.8, [52.4, 2.0, 4.0], [50.4, 1.1, 7.6], 44);
K(246.6, [45.2, 1.2, 7.5], [45.2, 1.0, 8.75], 36);                            // page nine
K(247.6, [44.98, 0.72, 8.25], [44.957, 0.645, 8.75], 30);
K(248.5, [44.96, 0.68, 8.35], [44.957, 0.643, 8.75], 24);
K(249.4, [47.0, 9.5, -2.0], [42.0, 2.0, -14.0], 46);                          // the bank ...
K(250.8, [44.0, 20.0, -18.0], [41.0, 0.0, -26.0], 52);                        // ... moved the vault to the other side
K(252.6, [42.0, 22.0, -16.0], [40.0, 0.0, -27.0], 50);
K(253.05, [46.2, 13.4, -36.1], [46.5, 1.5, -38.6], 48);                       // over the bank's back wall
K(253.65, [46.6, 2.8, -35.3], [46.6, 1.7, -38.6], 44);                        // he heard the trucks
K(254.8, [46.6, 1.72, -37.4], [46.58, 1.68, -38.6], 34);
K(257.0, [46.62, 1.72, -37.6], [46.58, 1.68, -38.6], 30);
K(257.3, [46.6, 5.2, -36.3], [46.5, 3.2, -38.6], 44);                         // pull back off the wall
K(257.65, [46.6, 12.4, -38.5], [46.0, 0.6, -40.2], 46);                       // up over the wall
K(258.3, [46.6, 2.6, -42.0], [45.2, 0.65, -39.5], 48, { ease: true });         // back to bed, no scraping
K(259.8, [46.4, 2.3, -42.1], [45.2, 0.6, -39.5], 44);
K(260.8, [48.0, 12.0, -44.0], [56.0, 1.0, -56.0], 50);                        // five years later ...
K(261.35, [66.0, 12.4, -51.5], [68.0, 1.8, -60.0], 50);
K(262.0, [76.0, 3.0, -56.0], [66.5, 2.0, -60.0], 48);                          // ... the gate swings open
K(263.4, [74.0, 1.9, -58.2], [68.5, 1.4, -60.0], 44);                         // he walks out
K(265.6, [74.6, 1.85, -59.0], [70.6, 1.4, -60.0], 40);
K(267.4, [74.8, 1.85, -59.2], [71.0, 1.4, -60.2], 38);
K(267.9, [73.6, 1.9, -57.3], [69.4, 1.3, -61.6], 48);                         // the guards line up
K(269.4, [72.6, 1.8, -58.4], [70.2, 1.4, -61.4], 40);
K(271.0, [73.0, 1.75, -59.4], [71.3, 1.6, -60.5], 32);                        // the professor smiles
K(272.4, [72.8, 1.72, -59.65], [71.4, 1.62, -60.4], 28);
K(274.8, [72.7, 1.72, -59.75], [71.4, 1.62, -60.4], 26);
K(275.6, [72.71, 1.4, -60.73], [71.84, 1.32, -60.51], 36);                        // the ad in the paper
K(277.3, [72.5, 1.38, -60.68], [71.84, 1.33, -60.51], 26, { ease: true });
K(277.55, [73.1, 1.75, -61.2], [71.85, 1.4, -60.5], 34, { slerp: true });      // ease back off the paper first; slerp: the view then turns smoothly (near target -> far target)
K(278.1, [75.0, 16.0, -45.0], [55.0, 2.0, -16.0], 48);                        // he applied: up off the gate, over the prison wall, toward the bank
K(278.75, [57.0, 19.0, -25.0], [53.0, 1.0, -14.5], 44);                        // high inside the bank's open top: the interview below
K(279.6, [54.6, 2.0, -11.6], [52.6, 1.1, -14.0], 46);                         // they looked at his references
K(280.8, [52.75, 1.25, -14.0], [53.38, 1.2, -14.0], 26);                        // the captain's letter
K(284.0, [52.8, 1.24, -14.0], [53.38, 1.2, -14.0], 22);
K(285.0, [54.8, 1.9, -11.8], [52.5, 1.3, -14.0], 44);                         // hired on the spot
K(286.2, [54.6, 1.85, -11.9], [52.5, 1.3, -14.0], 40);
K(287.2, [47.6, 2.6, -27.6], [45.4, 0.6, -31.4], 48, { ease: true });          // night: he mops the bank floor
K(290.6, [46.8, 2.0, -29.0], [45.5, 0.4, -31.8], 42);
K(291.6, [46.25, 0.85, -31.95], [45.2, 0.05, -32.0], 40);                       // under one loose tile ...
K(292.2, [46.2, 0.7, -32.15], [45.3, 0.0, -32.05], 38);                        // hold on the loose tile, then dive
K(293.0, [49.6, -0.6, -34.8], [45.4, -1.6, -36.0], 44);                       // ... a tunnel full of gold
K(295.2, [50.2, -0.4, -35.6], [45.4, -1.6, -36.0], 40);
K(297.4, [53.0, 6.5, -36.3], [45.5, -0.8, -36.2], 44);                        // nobody checks the prison next door
K(299.6, [54.5, 8.5, -36.3], [45.5, -0.8, -36.2], 44);
K(301.8, [56.0, 10.5, -36.3], [45.5, -0.8, -36.2], 44);
secAt(tYouSee + 0.75, tHome + 0.45); secAt(tUnderOne + 0.6, tBecause + 1.1);
const secOn = (t) => SEC.some(([a, b]) => t >= a && t < b);
const HOLDBARS = new THREE.Group(); scene.add(HOLDBARS); HOLDBARS.visible = false;
for (let z = 10.12; z < 15.35; z += 0.17) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 2.62, 8), M.iron); c.position.set(45.96, 1.31, z); c.castShadow = true; HOLDBARS.add(c); }
for (const y of [0.08, 1.25, 2.58]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 5.3), M.iron); r.position.set(45.96, y, 12.72); HOLDBARS.add(r); }

// ================================================================ staging (who is where, when)
const SCH = new Map(); const placeAt = (a, fn) => SCH.set(a, fn);
const stand = (p, yaw, extra = {}) => ({ x: p.x, y: p.y || 0, z: p.z, yaw, ...extra });
const within = (t, a, b) => t >= a && t < b;
function path(pts, t0, t1) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = L[L.length - 1];
  return (t) => { const u = cl((t - t0) / (t1 - t0)), e = u < 0.12 ? u * u / 0.24 : u > 0.88 ? 1 - (1 - u) * (1 - u) / 0.24 : (u - 0.06) / 0.88; const d = cl(e) * tot; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
    const x = lerp(pts[i - 1][0], pts[i][0], k), z = lerp(pts[i - 1][1], pts[i][1], k); const yaw = Math.atan2(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const moving = t > t0 && t < t1; const sp = moving ? tot / (t1 - t0) * (u < 0.12 ? u / 0.12 : u > 0.88 ? (1 - u) / 0.12 : 1) : 0;
    return { x, y: 0, z, yaw, walk: d, speed: sp }; }; }
const flashT = [T('Let me out.') - 0.45, T('Let me see my kids.') - 0.3, T('Let me go home.') - 0.3, tNever - 0.25];
const courtOn = (t) => t < tBack - 0.2;
const BEDLIE = (t, extra = {}) => ({ x: secOn(t) ? 45.96 : 46.12, y: 0.63, z: -39.47, yaw: Math.PI / 2, pitch: -Math.PI / 2, ...extra });
const profWalkOut = path([[42.2, 27.75], [42.6, 29.2], [43.6, 31.6], [44.6, 34.6]], tWalks - 0.2, tWalks + 2.6);
const profMop = path([[44.6, -44.3], [41.6, -44.4]], tMopped - 0.6, tFixed + 0.2);
const guardsMorning = path([[56.0, -44.6], [34.0, -44.6]], tMorning - 0.6, tMorning + 6.5), guardsMorning2 = path([[58.5, -43.9], [36.0, -43.9]], tMorning - 0.3, tMorning + 6.8);
const nightGuard = path([[49.5, -44.4], [46.0, -44.2]], tGuardStop - 0.8, tGuardStop + 0.4), nightGuard2 = path([[46.0, -44.2], [36.0, -44.4]], tStopped + 1.6, tStopped + 7.0);
const ratRun = path([[24.0, -37.95], [44.0, -37.95]], tRats - 1.6, tRats + 1.4), ratRun2 = path([[52.0, -42.7], [44.5, -44.9]], tRatsC + 0.2, tRatsC + 1.6);
const copLead = path([[43.6, -27.0], [43.0, -24.0], [36.0, -24.5], [33.4, -33.2], [33.6, -35.6], [34.4, -35.4]], tCode - 0.2, tCried - 0.3);
const mgrLead = path([[44.2, -28.0], [43.3, -24.3], [36.6, -25.0], [33.9, -33.6], [34.0, -35.8], [34.5, -36.0]], tCode - 0.1, tCried - 0.3);
const profCrawl = path([[45.2, -38.4], [45.3, -36.6], [45.45, -34.4], [45.55, -33.0]], tUCell - 0.4, tUp + 0.2);
const profGateWalk = path([[64.2, -60.0], [68.4, -60.1], [71.4, -60.4]], tWalksOut - 0.9, tLetterW + 1.4);
const familyWalk = path([[51.0, 9.6], [51.0, 8.4], [50.6, 7.7]], tHome - 0.5, tHome + 1.2);
const kidsRun = path([[53.6, 5.6], [51.4, 7.0]], tHome + 0.1, tHome + 1.0), kidsRun2 = path([[54.2, 6.2], [51.6, 7.5]], tHome + 0.2, tHome + 1.1);
const moverPath = path([[44.0, -27.0], [43.0, -23.5], [33.0, -23.0], [32.3, -26.0]], tOnly - 0.6, tMoved + 2.4), moverPath2 = path([[45.0, -28.0], [43.5, -23.0], [34.0, -22.6], [33.0, -25.4]], tOnly + 0.2, tMoved + 3.0);
const nightMop = path([[46.6, -30.4], [44.6, -31.2], [46.4, -31.9], [44.8, -32.4]], tEveryN - 0.6, tSpot + 0.6);

// helpers to read cell vs lie state for prof
function profCell(t) {
  if (t < tWakes - 0.2) return BEDLIE(t);                                                // back from court: lying, beaming
  if (t < tMakes - 0.1) return { x: 45.2, y: 0, z: -39.78, yaw: Math.PI };              // sat up on the bed edge
  if (t < tMorning - 0.3) return { x: 45.25, y: 0, z: -40.55, yaw: 0 };                  // making the bed
  if (t < tHums - 0.5) return { x: 45.55, y: 0, z: -42.15, yaw: Math.PI };              // at the bars
  if (t < tMopped - 0.6) return { x: 45.2, y: 0, z: -39.78, yaw: Math.PI };              // humming on the bed
  return null;
}
placeAt(prof, (t) => {
  if (t < flashT[0] || within(t, flashT[3], tWalks - 0.2)) return stand(CR.spot, Math.PI + 0.33);
  if (within(t, tWalks - 0.2, tBack - 0.8)) return profWalkOut(t);
  if (within(t, tBack - 0.8, tMopped - 0.6)) return profCell(t);
  if (within(t, tMopped - 0.6, tFixed + 0.2)) return profMop(t);
  if (within(t, tFixed + 0.2, tKeepMop - 0.3)) return { x: 27.25, y: 0, z: -45.15, yaw: t < tLoved - 0.4 ? Math.PI : Math.PI / 2 };
  if (within(t, tKeepMop - 0.3, tView - 0.4)) return { x: 45.6, y: 0, z: -41.6, yaw: Math.PI };
  if (within(t, tView - 0.4, tView + 0.5)) return { x: 45.1, y: 0, z: -40.9, yaw: 0.6 };
  if (within(t, tStand - 0.5, tNight - 0.3)) return { x: 46.55, y: 0, z: -39.25, yaw: 0 };
  if (within(t, tNight - 0.3, tTore + 0.1)) return BEDLIE(t);
  if (within(t, tTore + 0.1, tMeanwhile + 1.6)) return { x: 49.3, y: 0, z: -44.35, yaw: -Math.PI / 2 - 0.25 };
  if (within(t, tWatched - 0.3, tYouSee + 0.75)) return { x: 46.55, y: 0, z: -39.25, yaw: 0 };
  if (within(t, tSpoon - 0.6, tPockets - 0.3)) return { x: 45.25, y: -0.95, z: -39.6, yaw: 0.0 };          // in the hole under the bed (section)
  if (within(t, tPockets - 0.3, tPockets + 1.8)) return { x: 45.3, y: 0, z: -40.7, yaw: Math.PI };
  if (within(t, tPockets + 1.8, tLightOn - 0.1)) return { x: 45.0, y: 0, z: -43.7, yaw: Math.PI / 2 };       // at the drain, mopping
  if (within(t, tLightOn - 0.1, tEntrance + 0.2)) return BEDLIE(t);
  if (within(t, tUCell - 0.6, tUp + 0.2)) { const p = profCrawl(t); return { ...p, y: -2.24, yaw: Math.PI * 0.99 + 0 }; }
  if (within(t, tUp + 0.2, tCrawled + 1.6)) { const u = cl((t - tUp - 0.2) / 2.2); return { x: 45.6, y: lerp(-1.9, 0.04, sm(u)), z: -31.85, yaw: Math.PI }; }
  if (within(t, tCrawled + 1.6, tBackBed - 0.2)) { const p = profCrawl(tUp - (t - tCrawled - 1.6) * 3.0); return { ...p, y: -2.24, yaw: 0.02 }; }
  if (within(t, tBackBed - 0.2, tGold2 - 0.4)) return BEDLIE(t);
  if (within(t, tGold2 - 0.4, tDidnt - 0.3) || within(t, tMonth - 0.4, tCounting + 0.3)) return { x: 45.35, y: -2.24, z: -35.2, yaw: 0.0 };
  if (within(t, tDidnt - 0.3, tInnocent - 0.6) || within(t, tCant - 0.4, tThrew)) return BEDLIE(t);
  if (within(t, tTrucks - 0.4, tBed2 + 0.4)) return { x: 46.55, y: 0, z: -39.25, yaw: 0 };
  if (within(t, tBed2 + 0.4, tFive)) return BEDLIE(t);
  return null; });
placeAt(prof2, (t) => {
  if (within(t, tFive + 0.4, tLineUp + 0.2)) return profGateWalk(t);
  if (within(t, tLineUp + 0.2, tApplied + 0.22)) return { x: 71.4, y: 0, z: -60.4, yaw: Math.PI / 2 + 0.25 };
  if (within(t, tApplied + 0.22, tHired - 0.3)) return { x: 51.25, y: 0, z: -14.0, yaw: Math.PI / 2 };
  if (within(t, tHired - 0.3, tEveryN - 0.6)) return { x: 52.0, y: 0, z: -12.9, yaw: Math.PI / 2 + 0.5 };
  if (within(t, tEveryN - 0.6, tSpot + 2.0)) { const p = nightMop(t); return { ...p, yaw: p.yaw + Math.PI * 0.5 }; }
  return null; });
placeAt(tough, (t) => within(t, flashT[0], flashT[1]) ? stand(CR.spot, Math.PI + 0.33) : within(t, tMorning, tHums) ? (within(t, tMen - 0.3, tHums) ? { x: 41.75, y: 0, z: -40.6, yaw: -Math.PI / 2 } : { x: 42.6, y: 0, z: -42.0, yaw: Math.PI + 0.4 }) : null);
placeAt(mom, (t) => within(t, flashT[1], flashT[2]) ? stand(CR.spot, Math.PI + 0.33) : null);
placeAt(oldcon, (t) => within(t, flashT[2], flashT[3]) ? stand(CR.spot, Math.PI + 0.33) : within(t, tMorning, tHums) ? { x: 48.5, y: 0, z: -42.05, yaw: Math.PI - 0.5 } : null);
placeAt(judge, (t) => courtOn(t) || within(t, tLocked, tHome) ? { x: CR.judge.x, y: 0.9, z: CR.judge.z, yaw: 0 } : null);
placeAt(lawyer1, (t) => courtOn(t) ? stand(CR.lw1, Math.PI - 0.32) : null);
placeAt(lawyer2, (t) => courtOn(t) ? stand(CR.lw2, Math.PI + 0.42) : null);
placeAt(guard1, (t) => courtOn(t) ? stand(CR.g1, Math.PI * 0.62) : within(t, tMorning - 0.6, tMorning + 6.5) ? guardsMorning(t) : within(t, tLoved - 0.4, tKeepMop) ? { x: 29.0, y: 0, z: -44.6, yaw: -Math.PI / 2 - 0.3 } :
  within(t, tKeepMop, tView - 0.5) ? { x: 44.4, y: 0, z: -43.4, yaw: 0.4 } : within(t, tTore, tMeanwhile + 1.6) ? { x: 45.2, y: 0, z: -40.55, yaw: 0 } : within(t, tVolunteer - 0.4, tLightOn) ? { x: 42.6, y: 0, z: -44.4, yaw: Math.PI / 2 } :
  within(t, tLineUp - 1.4, tApplied + 0.22) ? { x: 70.2, y: 0, z: -62.2, yaw: 0.2 } : null);
placeAt(guard2, (t) => courtOn(t) ? stand(CR.g2, -Math.PI * 0.7) : within(t, tMorning - 0.3, tMorning + 6.8) ? guardsMorning2(t) : within(t, tBread - 0.5, tKeepMop) ? { x: 28.6, y: 0, z: -44.0, yaw: -Math.PI / 2 - 0.25 } :
  within(t, tTore, tMeanwhile + 1.6) ? { x: 44.65, y: 0, z: -41.2, yaw: -Math.PI / 2 } : within(t, tLineUp - 1.4, tApplied + 0.22) ? { x: 69.2, y: 0, z: -62.4, yaw: 0.15 } : null);
placeAt(guard3, (t) => within(t, tBroken - 0.5, tLoved + 4) ? { x: 29.2, y: 0, z: -45.2, yaw: -Math.PI / 2 + 0.2 } : within(t, tNight - 0.4, tScritch - 0.2) ? { x: 47.6, y: 0, z: -44.4, yaw: -Math.PI / 2 } : within(t, tGuardStop - 0.8, tGuardStop + 0.4) ? nightGuard(t) : within(t, tGuardStop + 0.4, tStopped + 1.6) ? { x: 46.0, y: 0, z: -44.2, yaw: Math.PI } :
  within(t, tStopped + 1.6, tStopped + 7.0) ? nightGuard2(t) : within(t, tTore, tMeanwhile + 1.6) ? { x: 44.75, y: 0, z: -41.62, yaw: -Math.PI / 2 } : within(t, tLightOn - 0.4, tEntrance + 4) ? { x: 45.8, y: 0, z: -43.4, yaw: Math.PI } :
  within(t, tLineUp - 1.4, tApplied + 0.22) ? { x: 68.2, y: 0, z: -62.6, yaw: 0.1 } : null);
placeAt(guard1b, (t) => within(t, tTore, tMeanwhile + 1.6) ? { x: 45.6, y: 0, z: -43.55, yaw: Math.PI / 2 } : within(t, tHourly - 1.2, tCameras) ? { x: 45.4, y: 0, z: -23.4, yaw: -2.0 } : null);
placeAt(guard2b, (t) => within(t, tTore, tMeanwhile + 1.6) ? { x: 43.6, y: 0, z: -44.35, yaw: Math.PI / 2 } : null);
placeAt(guard3b, (t) => within(t, tTore, tMeanwhile + 1.6) ? { x: 46.5, y: 0, z: -41.3, yaw: -Math.PI / 2 } : null);
placeAt(captain, (t) => within(t, tTore, tMeanwhile + 1.6) ? { x: 47.6, y: 0, z: -44.0, yaw: -Math.PI / 2 + 0.6 } : within(t, tLineUp - 1.4, tApplied + 0.22) ? { x: 66.4, y: 0, z: -57.6, yaw: Math.PI / 2 + 0.3 } : null);
placeAt(reporter, (t) => courtOn(t) ? { x: CR.rep.x, y: 0, z: CR.rep.z, yaw: -Math.PI / 2 } : null);
placeAt(teller, (t) => courtOn(t) ? { x: SEAT.gal1.x, y: 0, z: SEAT.gal1.z, yaw: Math.PI } : within(t, tCounting - 0.9, tLocked - 0.2) ? { x: 43.3, y: 0, z: -30.7, yaw: Math.PI - 0.12 } : within(t, tApplied + 0.22, tEveryN - 0.6) ? (t < tHired - 0.3 ? { x: 53.75, y: 0, z: -14.0, yaw: -Math.PI / 2 } : { x: 53.0, y: 0, z: -13.1, yaw: -Math.PI / 2 - 0.5 }) : null);
placeAt(cop2, (t) => courtOn(t) ? { x: SEAT.gal2.x, y: 0, z: SEAT.gal2.z, yaw: Math.PI } : within(t, tArrest - 0.6, tCried - 0.3) ? { x: 43.0, y: 0, z: -27.6, yaw: Math.PI - 0.3 } :
  within(t, tCried - 0.3, tWatched - 1.7) ? { x: 37.6, y: 0, z: -35.7, yaw: -Math.PI / 2 - 0.4 } : within(t, tStuck - 0.6, tCant) ? { x: 45.0, y: 0.14, z: 7.6, yaw: -0.6 } : null);
placeAt(cop1, (t) => within(t, tArrest - 0.6, tCried - 0.3) ? { x: 44.8, y: 0, z: -29.2, yaw: Math.PI + 0.4 } : within(t, tCried - 0.3, tWatched - 0.5) ? { x: 35.2, y: 0, z: -35.0, yaw: Math.PI + 0.2 } : within(t, tWatched - 0.5, tWatched + 3.2) ? { x: 33.85 + carS(t) - 20.4, y: 0.05, z: -36.56, yaw: Math.PI / 2 } :
  within(t, tStuck - 0.6, tCant) ? { x: 43.8, y: 0.14, z: 7.2, yaw: 0.5 } : null);
placeAt(manager, (t) => within(t, tMonday - 0.5, tArrest + 1.6) ? { x: 44.0, y: 0, z: -30.55, yaw: Math.PI - 0.15 } : within(t, tArrest + 1.6, tCode - 0.1) ? { x: 44.2, y: 0, z: -28.4, yaw: 0.2 } : within(t, tCode - 0.1, tCried - 0.3) ? { x: 44.2, y: 0, z: -28.4, yaw: -1.25 } :
  within(t, tCried - 0.3, tWatched + 3.2) ? { x: 33.85 + carS(t) - 20.4, y: 0.05, z: -35.86, yaw: Math.PI / 2 } :
  within(t, tInnocent - 0.8, tHome - 0.5) ? { x: 43.0, y: 0, z: 14.6, yaw: Math.PI / 2 } : within(t, tHome - 0.5, tOnly - 0.5) ? familyWalk(t) : null);
placeAt(wife, (t) => within(t, tHome - 0.6, tOnly - 0.5) ? { x: 49.6, y: 0.14, z: 6.6, yaw: 0.6 } : null);
placeAt(kid1, (t) => within(t, tHome - 0.6, tOnly - 0.5) ? { ...kidsRun(t), y: 0.14 } : null);
placeAt(kid2, (t) => within(t, tHome - 0.6, tOnly - 0.5) ? { ...kidsRun2(t), y: 0.14 } : null);
placeAt(guard2b, (t) => within(t, tTore, tMeanwhile + 1.6) ? { x: 43.6, y: 0, z: -44.35, yaw: Math.PI / 2 } : within(t, tOnly - 0.6, tMoved + 3) ? moverPath(t) : null);
placeAt(guard3b, (t) => within(t, tTore, tMeanwhile + 1.6) ? { x: 46.5, y: 0, z: -41.3, yaw: -Math.PI / 2 } : within(t, tOnly, tMoved + 3) ? moverPath2(t) : null);

// ================================================================ acting beyond the courtroom
const nod = (a, t) => a.act([{ t, pose: 'idle', face: 'happy', dur: 0.3 }]);
prof.act([{ t: tBack - 0.8, pose: 'lie', face: 'joy', look: V(45.2, 3.0, -39.4), dur: 0.01, fdur: 0.01 }, { t: tWakes - 0.25, pose: { ...POSES.sit, seatH: 0.5 }, face: 'content', look: V(46, 1.6, -44), dur: 0.35 },
  { t: tMakes - 0.1, pose: 'makeBed', face: 'content', look: V(45.2, 0.5, -39.5), dur: 0.4 }, { t: tMorning - 0.3, pose: 'greet', face: 'happy', look: guard1, dur: 0.4 }, { t: tMorning + 2.0, look: guard2 },
  { t: tHums - 0.4, pose: { ...POSES.sit, seatH: 0.5 }, face: 'hum', look: V(45.9, 1.5, -42.2), dur: 0.01 }, { t: tMopped - 0.6, pose: 'mop', face: 'hum', look: V(30, 0.2, -44.5), dur: 0.4 }, { t: tFixed + 0.2, pose: 'fix', face: 'determined', look: V(27.2, 1.25, -45.85), dur: 0.4 },
  { t: tNeverC, face: 'content' }, { t: tLoved - 0.2, pose: 'idle', face: 'happy', look: guard3, dur: 0.4 }, { t: tBread, pose: { ...POSES.coffee }, look: guard2 }, { t: tKeepMop - 0.3, pose: 'holdMop', face: 'proud', look: guard1, dur: 0.4 },
  { t: tCalled - 0.1, pose: 'bow', face: 'happy', dur: 0.35 }, { t: tCalled + 0.8, pose: 'idle', dur: 0.4 }, { t: tView - 0.4, pose: 'idle', face: 'content', look: V(46.6, 1.7, -38.0) },
  { t: tStand - 0.5, pose: 'behind', face: 'serene', look: V(46.58, 1.9, -34.0), dur: 0.01 }, { t: tNight - 0.3, pose: 'lie', face: 'sleep', look: null, dur: 0.01 }, { t: tLying - 0.2, face: 'snore' },
  { t: tTore + 0.1, pose: 'holdMop', face: 'polite', look: captain, dur: 0.01 }, { t: tCorr, look: guard1b }, { t: tCorr + 2.0, pose: { ...POSES.holdMop, L: [-0.25, -0.42, 0.5], hL: 'grip', twL: 50 }, look: V(46, 1.5, -42), face: 'polite' },
  { t: tWatched - 0.3, pose: 'window', face: 'worried', look: V(36, 1.0, -36.2), dur: 0.01 }, { t: tWatched + 2.3, look: V(42, 1.0, -36.2), dur: 0.7 }, { t: tWatched + 3.4, look: V(48.5, 1.0, -36.2), dur: 0.5 }, { t: tStopHum, face: 'sad' }, { t: tStopHum + 0.4, look: V(46.4, 0.5, -35.3), dur: 1.0 },
  { t: tSpoon - 0.6, pose: 'kneelDig', face: 'determined', look: V(45.2, -0.3, -38.6), dur: 0.01 }, { t: tPockets - 0.3, pose: 'pockets', face: 'sly', look: V(46, 1.2, -44), dur: 0.01 },
  { t: tPockets + 1.8, pose: 'mop', face: 'hum', look: V(45.0, 0, -44.3), dur: 0.01 }, { t: tLightOn - 0.1, pose: 'lie', face: 'sleep', look: null, dur: 0.01 }, { t: tUCell - 0.6, pose: 'crawl', face: 'determined', look: V(45.5, -1.8, -30), dur: 0.01 },
  { t: tUp + 0.2, pose: { ...POSES.handsUp, L: [0.2, 0.7, 0.2], R: [0.2, 0.7, 0.2] }, face: 'determined', look: V(45.6, 1.6, -31.0), dur: 0.01 }, { t: tCrawled + 0.4, pose: 'carry', face: 'sly', look: V(46, 1.0, -30), dur: 0.4 },
  { t: tCrawled + 1.6, pose: 'crawl', face: 'determined', look: V(45.4, -1.8, -42), dur: 0.01 }, { t: tBackBed - 0.2, pose: 'lie', face: 'serene', look: null, dur: 0.01 }, { t: tGold2 - 0.4, pose: { ...POSES.kneelDig, R: [-0.06, -0.8, 0.6], hR: 'flat' }, face: 'content', look: V(45.4, -1.8, -36.0), dur: 0.01 },
  { t: tDidnt - 0.3, pose: 'lie', face: 'content', look: null, dur: 0.01 }, { t: tMonth - 0.4, pose: { ...POSES.kneelDig, R: [-0.06, -0.8, 0.6], hR: 'flat' }, face: 'content', look: V(45.4, -1.8, -36.0), dur: 0.01 }, { t: tMonth + 1.2, pose: 'kneelDig', dur: 0.35 }, { t: tMonth + 2.0, pose: { ...POSES.kneelDig, R: [-0.06, -0.8, 0.6], hR: 'flat' }, face: 'sly', dur: 0.35 }, { t: tMonth + 2.9, pose: 'kneelDig', dur: 0.35 }, { t: tMonth + 3.7, pose: { ...POSES.kneelDig, R: [-0.06, -0.8, 0.6], hR: 'flat' }, face: 'content', dur: 0.35 }, { t: tCant - 0.4, pose: 'lie', face: 'content', look: null, dur: 0.01 }, { t: tEmpty, face: 'sly' }, { t: tTrucks - 0.4, pose: 'window', face: 'listen', look: V(40, 2.0, -36), dur: 0.01 }, { t: tListened, face: 'worried' },
  { t: tBed2 + 0.4, pose: 'lie', face: 'serene', look: null, dur: 0.01 }]);
prof.lip({ ...LIPS.d04 }); const profLips = [LIPS.d04];
// "thank you" mouthed with the narrator, "coffee, anyone?" in the corridor
function fakeLip(t0, text, dur) { const n = Math.round(dur * 30), v = [], o = [], e = []; const map = { a: 'A', e: 'E', i: 'E', o: 'O', u: 'U', y: 'E', m: 'M', b: 'M', p: 'M', f: 'F', v: 'F', l: 'L', r: 'R' };
  const letters = text.toLowerCase().replace(/[^a-z]/g, ''); for (let i = 0; i < n; i++) { const ch = letters[Math.floor(i / n * letters.length)] || 'm'; v.push(map[ch] || 'C'); o.push('aeiouy'.includes(ch) ? 0.75 : 0.25); e.push(i < 4 ? 0.6 : 0); } v.push('M'); o.push(0); e.push(0); return { t0, fps: 30, v: v.join(''), o, e }; }
const LIPSET = new Map([[prof, [LIPS.d04, fakeLip(tThank + 0.05, 'thank you', 0.55), fakeLip(tCoffeeQ - 1.4, 'coffee anyone', 1.0)]], [prof2, [LIPS.d06]], [manager, [fakeLip(tSwore, 'I swear on my mother', 1.1), fakeLip(tSwore2, 'on my children', 0.9)]], [guard1, [fakeLip(tAsks + 0.1, 'so what now professor', 1.2)]]]);
judge.act([{ t: tLocked, pose: { ...POSES.sitDesk, seatH: 0.48 }, face: 'bored', look: V(45, 1.4, 25), dur: 0.01 }, { t: tThrew - 0.4, pose: { ...POSES.gavelUp, sit: 1, seatH: 0.48 }, face: 'deadpan', dur: 0.3 }, { t: tThrew + 0.35, pose: { ...POSES.gavelDn, sit: 1, seatH: 0.48 }, dur: 0.1 }]);
tough.act([{ t: tMorning, pose: 'window', face: 'confused', look: prof, dur: 0.01 }, { t: tMen - 0.3, pose: 'idle', face: 'angry', look: V(40.6, 1.6, -40.6), dur: 0.2 }, { t: tPunch - 0.25, pose: 'punch', face: 'furious', dur: 0.12 }, { t: tPunch + 0.15, pose: 'idle', face: 'wince', dur: 0.25 },
  { t: tPunch + 0.7, pose: 'punch', face: 'furious', dur: 0.12 }, { t: tPunch + 1.1, pose: 'handsHips', face: 'angry', dur: 0.3 }]);
oldcon.act([{ t: tMorning, pose: 'window', face: 'confused', look: prof, dur: 0.01 }, { t: tOther + 0.3, face: 'worried' }]);
guard1.act([{ t: tMorning - 0.6, pose: 'idle', face: 'happy', look: prof, dur: 0.01 }, { t: tLoved - 0.4, pose: 'coffee', face: 'joy', look: prof, dur: 0.01 }, { t: tKeepMop, pose: 'thumbsUp', face: 'happy', look: prof, dur: 0.3 }, { t: tCalled, pose: 'wave', face: 'joy' },
  { t: tTore, pose: 'carry', face: 'determined', look: V(45, 0.4, -39.5), dur: 0.01 }, { t: tVolunteer - 0.4, pose: 'idle', face: 'happy', look: prof, dur: 0.01 }, { t: tLineUp - 1.4, pose: 'attention', face: 'proud', look: prof2, dur: 0.01 }, { t: tLineUp + 0.3, pose: 'shake', face: 'happy', dur: 0.3 }, { t: tAsks - 0.2, pose: 'idle', face: 'listen' }]);
guard2.act([{ t: tMorning - 0.3, pose: 'idle', face: 'polite', look: prof, dur: 0.01 }, { t: tBread - 0.5, pose: { ...POSES.coffee, R: [-0.15, -0.4, 0.7] }, face: 'happy', look: prof, dur: 0.01 },
  { t: tTore, pose: 'hammer', face: 'determined', look: V(44.1, 0.6, -41.2), dur: 0.01 }, { t: tTapped, pose: 'hammerDn', dur: 0.12 }, { t: tTapped + 0.35, pose: 'hammer', dur: 0.15 }, { t: tTapped + 0.7, pose: 'hammerDn', dur: 0.12 }, { t: tTapped + 1.05, pose: 'hammer', dur: 0.15 },
  { t: tNothing - 0.2, pose: 'idle', face: 'confused', look: captain }, { t: tLineUp - 1.4, pose: 'attention', face: 'happy', look: prof2, dur: 0.01 }]);
guard3.act([{ t: tBroken - 0.5, pose: 'coffee', face: 'sad', look: P.coffee.position.clone().add(V(0, 0.2, 0)), dur: 0.01 }, { t: tString + 0.2, face: 'surprised' }, { t: tLoved - 0.2, face: 'joy', look: prof },
  { t: tNight - 0.4, pose: 'flashlight', face: 'neutral', look: V(40, 1.6, -44), dur: 0.01 }, { t: tGuardStop + 0.4, pose: 'flashlight', face: 'listen', look: V(45.4, 0.4, -40.0), dur: 0.4 }, { t: tGuardStop + 1.2, pose: { ...POSES.flashlight, L: [-0.25, 0.3, 0.3], hL: 'cup' }, head: [0, 0, 14] },
  { t: tShine - 0.1, pose: { ...POSES.flashlight, R: [-0.06, -0.12, 0.8] }, face: 'stern', look: V(45.2, 0.7, -39.5), dur: 0.3 }, { t: tStopped + 0.8, pose: 'idle', face: 'confused', dur: 0.4 },
  { t: tTore, pose: 'makeBed', face: 'stern', look: V(44.4, 0.4, -42.0), dur: 0.01 }, { t: tNothing - 0.2, pose: 'idle', face: 'confused', look: captain }, { t: tLightOn - 0.4, pose: 'flashlight', face: 'stern', look: V(45.2, 0.5, -39.5), dur: 0.01 }, { t: tTapped2 - 0.8, pose: 'tapWall', face: 'stern', look: V(45.05, 0.1, -38.8) },
  { t: tLineUp - 1.4, pose: 'attention', face: 'happy', look: prof2, dur: 0.01 }]);
guard1b.act([{ t: tTore, pose: { ...POSES.kneelDig, R: [0.0, -0.95, 0.5], hR: 'fist' }, face: 'stern', look: V(45.0, 0, -43.7), dur: 0.01 }, { t: tKnocked, pose: { ...POSES.kneelDig, R: [0.0, -1.0, 0.45], hR: 'fist' }, dur: 0.1 },
  { t: tKnocked + 0.25, pose: { ...POSES.kneelDig, R: [0.0, -0.85, 0.5], hR: 'fist' }, dur: 0.1 }, { t: tNothing - 0.2, pose: 'idle', face: 'confused', look: captain }, { t: tHourly - 1.2, pose: 'idle', face: 'stern', look: V(43, 1.6, -24.3), dur: 0.01 }, { t: tHourly + 0.4, pose: 'point', look: V(40, 3.2, -24.6) }]);
guard2b.act([{ t: tTore, pose: 'flashlight', face: 'stern', look: V(44.9, 0, -44.3), dur: 0.01 }, { t: tDrain - 0.2, pose: { ...POSES.flashlight, R: [-0.1, -0.7, 0.5] }, dur: 0.3 }, { t: tNothing - 0.2, pose: 'idle', face: 'confused', look: captain },
  { t: tOnly - 0.6, pose: 'carry', face: 'determined', look: null, dur: 0.01 }]);
guard3b.act([{ t: tTore, pose: 'idle', face: 'stern', look: V(46.4, 0.5, -40), dur: 0.01 }, { t: tLegs - 0.2, pose: { ...POSES.newspaper, R: [-0.05, -0.1, 0.55], L: [-0.05, -0.15, 0.6] }, face: 'confused', look: V(46.2, 1.55, -41.0), dur: 0.3 },
  { t: tNothing - 0.2, pose: 'idle', face: 'confused', look: captain }, { t: tOnly, pose: 'carry', face: 'determined', look: null, dur: 0.01 }]);
captain.act([{ t: tTore, pose: 'angryPoint', face: 'furious', look: V(45, 1.0, -40.5), dur: 0.01 }, { t: tAngryCap, pose: 'angryPoint', face: 'shout', look: 'cam' }, { t: tFlipped, look: V(45, 1.0, -40.5), face: 'angry' },
  { t: tNothing, pose: 'handsHips', face: 'furious' }, { t: tCorr + 1.5, look: prof, face: 'angry' }, { t: tRatsC, pose: 'shrug', face: 'bored', look: V(46.5, 0, -44.4), dur: 0.35 },
  { t: tLineUp - 1.4, pose: 'folded', face: 'proud', look: prof2, dur: 0.01 }]);
manager.act([{ t: tMonday - 0.5, pose: 'newspaper', face: 'worried', look: V(43, 1.0, -33), dur: 0.01 }, { t: tNeverLot, pose: 'listenChin', face: 'confused' }, { t: tNumbers - 0.2, pose: 'newspaper', face: 'confused', look: V(43.95, 1.2, -30.7) },
  { t: tNoLocks, pose: 'idle', face: 'worried', look: V(43, 1.4, -24.4) }, { t: tFriday, pose: 'idle', face: 'neutral', look: V(43, 1.4, -24.4) }, { t: tMonMorn + 0.4, pose: 'handsUp', face: 'shocked', look: V(42, 0.6, -33) },
  { t: tArrest + 0.2, pose: 'idle', face: 'shocked', look: cop1, dur: 0.3 }, { t: tArrest + 1.6, pose: 'cuffed', face: 'scared', look: V(43, 1.4, -24.2), dur: 0.4 }, { t: tCode - 0.1, pose: 'cuffed', face: 'pleading', look: V(42.6, 1.6, -27.9), dur: 0.3 }, { t: tCode + 1.3, face: 'crying', look: V(43.2, 1.4, -24.6), dur: 0.4 },
  { t: tCried - 0.3, pose: 'sitCuffed', face: 'crying', look: V(36, 1.4, -36), dur: 0.01 }, { t: tSwore, pose: { ...POSES.sitCuffed, head: [-4, -20, 0] }, face: 'pleading', look: cop2 }, { t: tNobody, face: 'crying', look: V(40, 1, -36) },
  { t: tInnocent - 0.8, pose: { ...POSES.sit, seatH: 0.46 }, face: 'sad', look: V(46, 0.4, 14), dur: 0.01 }, { t: tCant, face: 'worried' }, { t: tThrew + 0.5, face: 'surprised' },
  { t: tHome - 0.5, pose: 'idle', face: 'joy', look: kid1, dur: 0.01 }, { t: tHome + 1.2, pose: { ...POSES.kneelDig, hinge: 5, spine: [8, 0, 0], L: [-0.1, -0.55, 0.62], R: [-0.1, -0.55, 0.62], hL: 'cup', hR: 'cup' }, face: 'crying', look: kid1, dur: 0.5 }]);
cop1.act([{ t: tArrest - 0.6, pose: 'handsHips', face: 'stern', look: manager, dur: 0.01 }, { t: tArrest + 1.2, pose: { ...POSES.cuffed, L: [-0.2, -0.55, 0.65], R: [-0.2, -0.55, 0.65] }, face: 'stern' }, { t: tCode - 0.2, pose: 'idle', look: manager },
  { t: tCried - 0.3, pose: 'folded', face: 'stern', look: manager }, { t: tNobody, pose: 'shrug', face: 'bored', look: cop2 }, { t: tWatched - 0.5, pose: 'steer', face: 'stern', look: V(60, 1.4, -36.2), dur: 0.01 }, { t: tStuck - 0.6, pose: 'listenChin', face: 'confused', look: V(45, 1.6, -33), dur: 0.01 }]);
cop2.act([{ t: tArrest - 0.6, pose: 'idle', face: 'stern', look: manager, dur: 0.01 }, { t: tCried - 0.3, pose: 'handsHips', face: 'stern', look: manager }, { t: tNobody, pose: 'idle', face: 'deadpan', look: cop1 }, { t: tStuck - 0.6, pose: 'shrug', face: 'confused', look: cop1, dur: 0.01 }]);
teller.act([{ t: tCounting - 0.9, pose: 'newspaper', face: 'confused', look: V(41.8, 1.3, -33.3), dur: 0.01 }, { t: tCounting + 0.5, look: V(43.4, 1.0, -33.3), dur: 0.5 }, { t: tCounting + 1.2, look: V(45.0, 1.3, -33.3), dur: 0.5 }, { t: tLighter, pose: 'listenChin', face: 'worried', look: V(42.6, 1.0, -33.3), dur: 0.4 }, { t: tApplied + 0.22, pose: { ...POSES.newspaper, sit: 1, seatH: 0.46 }, face: 'listen', look: V(53.4, 0.9, -14.0), dur: 0.01 }, { t: tFiveYrs + 2.5, face: 'surprised' }, { t: tHired - 0.3, pose: 'shake', face: 'happy', look: prof2, dur: 0.3 }]);
prof2.act([{ t: tFive + 0.4, pose: 'idle', face: 'proud', look: V(76, 1.6, -58), dur: 0.01 }, { t: tLineUp + 0.2, pose: 'shake', face: 'happy', look: guard1, dur: 0.4 }, { t: tAsks, pose: 'idle', face: 'listen', look: guard1 }, { t: tSmiles - 0.1, face: 'sly', look: 'cam' },
  { t: tAd - 0.2, pose: 'newspaper', face: 'sly', look: V(71.55, 1.2, -60.4), dur: 0.4 }, { t: tApplied + 0.22, pose: { ...POSES.sit, seatH: 0.46 }, face: 'polite', look: teller, dur: 0.01 }, { t: tHired - 0.3, pose: 'shake', face: 'joy', look: teller, dur: 0.3 },
  { t: tEveryN - 0.6, pose: 'mop', face: 'hum', look: V(45.6, 0, -32.0), dur: 0.01 }, { t: tSpot, face: 'sly' }]);
wife.act([{ t: tHome - 0.6, pose: 'idle', face: 'joy', look: manager, dur: 0.01 }, { t: tHome + 1.0, pose: 'cryFace', face: 'crying', dur: 0.4 }]);
for (const k of [kid1, kid2]) k.act([{ t: tHome - 0.6, pose: 'idle', face: 'joy', look: manager, dur: 0.01 }, { t: tHome + 1.0, pose: 'handsUp', face: 'joy', dur: 0.4 }]);
// props in hands
prof.hold(PR.mop, 'R'); prof.hold(PR.spoon, 'R'); prof.hold(PR.goldBar, 'R'); guard3.hold(PR.flash, 'R'); guard2.hold(PR.hammer, 'R'); guard2b.hold(PR.flash2, 'R'); guard3b.hold(PR.legPipe, 'R'); guard1.hold(PR.cup2, 'R'); guard3.hold(PR.cup3, 'L');
guard2.hold(PR.bread, 'R'); prof.hold(PR.pot, 'L'); manager.hold(PR.clip, 'R', { rot: [0, Math.PI / 2, 0] }); prof2.hold(PR.bag, 'L'); prof2.hold(PR.letter, 'R'); scene.add(PR.paper); PR.letterT = PR.letter.clone(); scene.add(PR.letterT);
prof2.hold(PR.mop2, 'R'); guard2b.hold(PR.goldBar.clone(), 'L'); guard3b.hold(PR.goldBar.clone(), 'L');
const vis = (o, on) => { if (o) o.visible = !!on; };
function propState(t) {
  vis(PR.gavel, courtOn(t) || within(t, tLocked, tHome)); vis(PR.mop, within(t, tMopped - 0.6, tFixed + 0.2) || within(t, tKeepMop - 0.3, tView - 0.4) || within(t, tTore, tMeanwhile + 1.6) || within(t, tMopHandle, tPockets - 0.3) || within(t, tPockets + 1.8, tLightOn - 0.1));
  vis(PR.spoon, within(t, tSpoon - 0.6, tMopHandle)); vis(PR.goldBar, within(t, tCrawled + 0.4, tBackBed - 0.2) || within(t, tGold2 - 0.4, tDidnt - 0.3) || within(t, tMonth - 0.4, tCounting + 0.3));
  vis(PR.flash, within(t, tNight - 0.4, tStopped + 7) || within(t, tLightOn - 0.4, tEntrance + 4)); vis(PR.hammer, within(t, tTore, tMeanwhile + 1.6)); vis(PR.flash2, within(t, tTore, tMeanwhile + 1.6)); vis(PR.legPipe, within(t, tTore, tMeanwhile + 1.6));
  vis(PR.cup2, within(t, tLoved - 0.4, tKeepMop)); vis(PR.cup3, within(t, tBroken - 0.5, tLoved + 4)); vis(PR.bread, within(t, tBread - 0.5, tBread + 0.9)); vis(PR.pot, within(t, tCorr + 2.0, tMeanwhile)); vis(PR.clip, within(t, tMonday - 0.5, tArrest + 1.6));
  vis(PR.bag, within(t, tFive + 0.4, tAd - 0.3)); vis(PR.letter, within(t, tFive + 0.4, tAd - 0.2)); vis(PR.paper, within(t, tAd - 0.2, tApplied + 0.22)); vis(PR.mop2, within(t, tEveryN - 0.6, tSpot + 2.0));
   guard2b.held.slice(1).forEach(h => vis(h.obj, within(t, tOnly - 0.6, tMoved + 3))); guard3b.held.slice(1).forEach(h => vis(h.obj, within(t, tOnly, tMoved + 3)));
  // the mop leaning in his cell corner (after they let him keep it)
  PR.mopCell.visible = within(t, tCalled, tSpot); if (!PR.mopCell.parent) { scene.add(PR.mopCell); PR.mopCell.position.set(46.8, 0.88, -42.25); PR.mopCell.rotation.z = 0.12; }
  if (within(t, tSpoon - 0.6, tPockets) || within(t, tUCell - 1, tBackBed)) PR.mopCell.visible = false;
  // coffee machine: broken (red) -> fixed (green) -> pours
  const fixedT = tString + 0.15; P.coffeeLed.material.emissive.set(t < fixedT ? '#ff2a1a' : '#30ff60'); P.coffeeFill.visible = t > fixedT + 0.3;
  // vault: door + wheel, gold/cash slots, the hole and the tile
  const doorF = t < tNoLocks - 0.4 ? 1 : t < tSteel + 0.1 ? 1 - sm(ramp(t, tNoLocks - 0.4, tNoLocks - 0.1)) : t < tHourly - 0.3 ? 0.48 * sm(ramp(t, tSteel + 0.1, tSteel + 1.3)) : t < tFriday + 0.6 ? 0.48 + 0.52 * sm(ramp(t, tHourly - 0.3, tHourly + 0.3)) :
    t < tMonMorn + 0.1 ? 1 - sm(ramp(t, tFriday + 0.6, tFriday + 1.6)) : sm(ramp(t, tMonMorn + 0.1, tMonMorn + 1.0)); P.vaultDoor.rotation.y = -1.45 * doorF; { const dm = P.vaultDoor.children[0].material; if (dm.userData.env0 === undefined) dm.userData.env0 = dm.envMapIntensity; const dim = within(t, 144.5, 146.9); if (!dm.userData.col0) dm.userData.col0 = dm.color.clone(); dm.envMapIntensity = dim ? dm.userData.env0 * 0.3 : dm.userData.env0; dm.color.copy(dm.userData.col0).multiplyScalar(dim ? 0.45 : 1); dm.roughness = dim ? 0.55 : 0.32; }
  P.vaultWheel.rotation.z = (within(t, tFriday + 1.2, tFriday + 2.2) ? (t - tFriday - 1.2) * 6 : 0) + (within(t, tMonMorn - 0.4, tMonMorn + 0.4) ? (t - tMonMorn) * -6 : 0);
  const taken = t < tMonday ? 0 : t < tGoldHere ? 1 : t < tInnocent ? 2 + Math.floor(cl((t - tGoldHere) / 40) * 6) : t < tMoved ? 8 + Math.floor(cl((t - tInnocent) / 11) * 120) : 999;
  const m4 = new THREE.Matrix4(); P.goldSlots.forEach((s, i) => { const gone = (i % 37 === 5 && taken >= 1) || (i % 37 === 11 && taken >= 2) || (taken > 2 && (i * 7919) % 260 < taken - 2) || taken >= 999; m4.makeTranslation(s.p.x, gone ? -50 : s.p.y, s.p.z); P.goldI.setMatrixAt(s.i, m4); }); P.goldI.instanceMatrix.needsUpdate = true;
  P.cashSlots.forEach((s, i) => { const gone = (i === 40 && t > tGoldHere) || ((i === 39 || i === 41) && within(t, tGoldHere, 139.0)) || (taken > 8 && (i * 104729) % 300 < (taken - 8) * 0.8) || taken >= 999; m4.makeTranslation(s.p.x, gone ? -50 : s.p.y, s.p.z); P.cashI.setMatrixAt(s.i, m4); }); P.cashI.instanceMatrix.needsUpdate = true;
  P.vaultTile.position.y = within(t, tUp + 0.2, tCrawled + 1.6) ? 0.05 + 0.1 * sm(ramp(t, tUp + 0.3, tUp + 1.0)) : within(t, tSpot + 0.5, tBecause) ? 0.05 + 0.012 : 0.05;
  P.vaultTile.position.x = within(t, tUp + 0.2, tCrawled + 1.6) ? 45.6 + 0.6 * sm(ramp(t, tUp + 0.6, tUp + 1.4)) : 45.6;
  G.vault.visible = t < tMoved + 1.5 || within(t, tEveryN - 1, 400); if (!P._vwalls) { P._vwalls = []; G.vault.traverse(o => { if (o.isMesh && o.material === M.steel) P._vwalls.push(o); }); } { const gone = within(t, tEveryN - 1, 400); P._vwalls.forEach(o => { if (gone) o.visible = false; }); } G.newVault.visible = t > tMoved + 0.5; P.vaultDoor.visible = t < tMoved + 1.0;
  // the cell: mattress flipped, toilet seat, brick
  P.mattress.rotation.x = within(t, tFlipped - 0.1, tMeanwhile + 1.6) ? -1.25 * sm(ramp(t, tFlipped - 0.1, tFlipped + 0.5)) : 0; P.mattress.position.z = -39.47 + (within(t, tFlipped - 0.1, tMeanwhile + 1.6) ? 0.25 * sm(ramp(t, tFlipped - 0.1, tFlipped + 0.5)) : 0);
  P.blanket.visible = !within(t, tFlipped, tMeanwhile) && !(within(t, tMakes - 0.1, tMakes + 0.5)); P.toiletSeat.rotation.x = within(t, tToilet - 0.2, tMeanwhile) ? -1.2 : 0;
  const brickSlide = within(t, tBehind, tCutSo + 0.6) ? sm(ramp(t, tBehind + 0.05, tBehind + 0.45)) * (1 - sm(ramp(t, tCutSo + 0.05, tCutSo + 0.5))) : 0;
  if (!P._wain) { P._wain = []; scene.updateMatrixWorld(true); G.cells.forEach(c => c.children.forEach(o => { if (o.isMesh && o.material === M.blockLow) { const b = new THREE.Box3().setFromObject(o); if (b.min.x > 43.9 && b.max.x < 47.1) P._wain.push(o); } })); { const uv = P.brick.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.1, uv.getY(i) * 0.1); uv.needsUpdate = true; } P.brick.material = M.pbrick; }
  P._wain.forEach(o => { o.visible = !within(t, tEntrance + 1.0, tUCell - 0.4); });
  const brickOut = within(t, tSpoon - 0.8, tPockets - 0.3) || within(t, tUCell - 1, tBackBed); P.brick.position.z = -38.765 + (brickOut ? 0.35 : -0.2 * brickSlide); P.brickHole.visible = brickOut || brickSlide > 0.02;
  // stash under the alley, the glowing path, newspaper box
  const nGold = t < tGold2 ? 0 : t < tDidnt ? Math.floor(4 + cl((t - tGold2) / 5.5) * 30) : t < tMonth ? 34 : Math.min(200, 34 + Math.floor(cl((t - tMonth) / 8) * 160));
  if (P.stashI.count !== nGold) { for (let i = 0; i < nGold; i++) { const lay = Math.floor(i / 24), k = i % 24; m4.makeRotationY((k % 3) * 0.2).setPosition(-0.32 + (k % 6) * 0.13 + (lay % 2) * 0.05, lay * 0.075 - 0.05, -0.35 + Math.floor(k / 6) * 0.2); P.stashI.setMatrixAt(i, m4); } P.stashI.count = nGold; P.stashI.instanceMatrix.needsUpdate = true; }
  const gl = within(t, tUnder - 0.2, tSpoon) ? sm(ramp(t, tUnder, tUnder + 2.4)) : t > tBecause + 1.15 ? 1 : 0; P.glow.visible = gl > 0; P.glow.geometry.setDrawRange(0, Math.floor(P.glowCount * gl / 3) * 3);
  // gate swings open
  if (P.gate) P.gate.rotation.y = -Math.PI / 2 + (t > tFive ? 1.5 * sm(ramp(t, tFive + 0.3, tFive + 1.6)) : 0);
  // vehicles: police car in the alley (drives away while he watches), movers' truck, prison van at the gate (5 years later)
  police.grp.visible = within(t, tCode, tStopHum + 1) && carS(t) < 50; if (police.grp.visible) { police.place(alleyRoute, carS(t), {}); lbR.material.emissiveIntensity = 0.4 + 2.2 * (Math.sin(t * 9) > 0); lbB.material.emissiveIntensity = 0.4 + 2.2 * (Math.sin(t * 9) < 0); }
  truck.grp.visible = within(t, tOnly - 1, tBed2 + 0.5); if (truck.grp.visible) truck.place(alleyRoute, 26.0, {}); truck2.grp.visible = within(t, tOnly - 1, tMoved + 4); if (truck2.grp.visible) truck2.place(mainRouteW, 38, {});
  // rats in the alley and the corridor
  const r0 = ratRun(t), r1 = ratRun2(t); if (P.rats[0]) { P.rats[0].visible = within(t, tRats - 1.6, tRats + 1.4); P.rats[0].position.set(r0.x, 0.02, r0.z); P.rats[0].rotation.y = r0.yaw - Math.PI / 2; }
  if (P.rats[1]) { P.rats[1].visible = within(t, tRatsC + 0.2, tRatsC + 1.6); P.rats[1].position.set(r1.x, 0.02, r1.z); P.rats[1].rotation.y = r1.yaw - Math.PI / 2; } if (P.rats[2]) P.rats[2].visible = within(t, tBackToBack, tHate);
  const faceCam = (o, who, fwd, up) => { const sp = V(); who.B.spine01.getWorldPosition(sp); const f = V(Math.sin(who.root.rotation.y), 0, Math.cos(who.root.rotation.y)); o.position.copy(sp).addScaledVector(f, fwd).add(V(0, up, 0)); o.lookAt(camera.position); };
  PR.letterT.visible = within(t, tRefs - 0.4, tHired - 0.3);
  P.adPoster.visible = t > tAd - 2; PR.led.visible = Math.floor(t * 2) % 2 === 0; apology.visible = within(t, tHome, tOnly + 1); bench2 && (bench2.visible = false);
}

// ================================================================ lights per scene
function lightsAt(t, night) {
  const court = t < tBack - 0.3, cellDay = within(t, tBack - 0.6, tView + 2) && !within(t, tMopped - 0.6, tKeepMop - 0.3), station = within(t, tMopped - 0.6, tKeepMop - 0.3);
  const corridorN = (x) => [[x, 3.2, -44.25, night ? 3.2 : 7, night ? '#ffd8a0' : '#ffe8d0']];
  if (court) return rig([[38, 6, 24, 30], [52, 6, 24, 30], [45, 5.5, 21, 24], [45, 5.5, 31, 18]]);
  if (station) return rig([[27, 2.8, -45, 10], [33, 2.8, -44.3, 8], [40, 2.8, -44.3, 8], [45.5, 2.7, -40.8, 4]]);
  if (cellDay || within(t, tTore, tMeanwhile + 0.5) || within(t, tVolunteer - 1, tLightOn)) return rig([[45.5, 2.7, -40.8, night ? 0.8 : 4.5], ...corridorN(40), ...corridorN(46), ...corridorN(52)]);
  if (within(t, tView + 2, tNight - 0.5) || within(t, tWatched - 1, tYouSee + 0.6) || within(t, tTrucks - 1, tBed2)) return rig([[38.3, 3.3, -34.9, night ? 9 : 3, '#ffc070'], [52, 3.3, -37.8, night ? 9 : 3, '#ffc070'], [46.6, 2.2, -40.0, 1.5, '#ffb070']]);
  if (within(t, tNight - 0.5, tTore) || within(t, tBed2, tFive)) return rig([[45.5, 2.7, -40.8, 0.25, '#90a8ff'], [40, 3.1, -44.25, 2.2, '#ffd0a0'], [52, 3.1, -44.25, 2.2, '#ffd0a0']]);
  if (within(t, tMeanwhile, tCried - 0.5)) return rig([[45, 3.6, -29.2, within(t, tFriday + 1.6, tMonMorn) ? 1 : 9, '#fff0dc'], [40, 3.6, -29.2, 6], [43.2, 3.0, -21.5, 10], [50, 3.6, -29.2, 6]]);
  if (within(t, tCried - 0.5, tWatched)) return rig([[38.3, 3.3, -34.9, 4, '#ffc070'], [36, 2.6, -36.3, 2]]);
  if (within(t, tEntrance + 1.0, tUCell - 0.4)) return rig([[45.2, -1.0, -39.6, 3.5, '#ffb060', 6], [45.4, -1.2, -36.0, 4, '#ffb060', 6], [45.6, -1.1, -33.0, 3, '#ffb060', 6], [45.5, 2.6, -40.8, night ? 0.8 : 3.0], [45.25, 0.34, -39.4, 2.2, '#ffcf9a', 2.8]]);
  if (within(t, tYouSee + 0.6, tHome)) return rig([[45.2, -1.0, -39.6, 3.5, '#ffb060', 6], [45.4, -1.2, -36.0, 4, '#ffb060', 6], [45.6, -1.1, -33.0, 3, '#ffb060', 6], [45.5, 2.6, -40.8, night ? 0.8 : 3.0], [44.6, 2.8, -29, 5]]);
  if (within(t, tFive, tApplied)) return rig([]);
  if (within(t, tApplied, tEveryN - 0.6)) return rig([[52.5, 3.5, -14, 12], [42, 3.5, -16, 10]]);
  if (within(t, tEveryN - 0.6, 400)) return rig([[45.2, 3.6, -30.0, 7, '#ffe6c8'], [45.4, -1.2, -36.0, 6, '#ffb040', 7], [41, 3.6, -29, 3], [47.5, 2.0, -32.6, 4, '#ffe6c8'], [46.6, 2.2, -40.0, 1.2, '#ffb070']]);
  return rig([]);
}
function spotAt(t) {   // the night guard's flashlight
  const on = within(t, tShine + 0.35, tStopped + 0.9) || within(t, tLightOn + 0.2, tEntrance) || within(t, tDrain - 0.1, tLegs - 0.2);
  spot.intensity = on ? 40 : 0; if (!on) return;
  const who = within(t, tDrain - 0.1, tLegs - 0.2) ? guard2b : guard3; const p = V(); (who.held.find(h => h.obj === (who === guard3 ? PR.flash : PR.flash2)) || who.held[0]).obj.getWorldPosition(p); spot.position.copy(p).add(V(0, 0.12, 0));
  spot.target.position.copy(who === guard3 ? V(45.2, 0.6, -39.6) : V(44.95, 0.0, -44.35)); spot.target.updateMatrixWorld();
}

// ================================================================ per-frame
const ACTOR_MATS = ACTMATS;
function setState(t) {
  const night = within(t, tNight - 0.4, tTore + 0.2) || within(t, tSpoon - 0.3, tInnocent - 0.6) || within(t, tTrucks - 0.4, tFive + 0.3) || t > tEveryN - 0.4 || within(t, tFriday + 0.6, tMonMorn + 0.1);
  const sk = skyState(SKYK, t); applySky(sk, t);
  const c = applyCam(camera, t, shakeAt(t));
  const sec = secOn(t); setSection(sec, 46.03, ACTOR_MATS); HOLDBARS.visible = within(t, tYouSee + 0.75, tHome + 0.45); G.far.visible = !sec; updateRoofs(camera.position, sec || within(t, tOnly - 0.5, tTrucks - 0.4) || within(t, 39.0, 40.8) || within(t, 128.8, 131.1) || within(t, 160.7, 161.3) || within(t, 257.05, 258.4) ? false : null, within(t, 277.35, 279.7) ? [53.0, -14.0] : null);
  sun.target.position.copy(c.g); sun.position.copy(c.g).add(sk.sun.clone().multiplyScalar(150)); sun.target.updateMatrixWorld(); const fd = camera.position.distanceTo(c.g);
  const hs = Math.max(16, Math.min(110, fd * 1.25)); Object.assign(sun.shadow.camera, { left: -hs, right: hs, top: hs, bottom: -hs }); sun.shadow.camera.updateProjectionMatrix();
  dof.uniforms.focus.value = fd; dof.uniforms.aper.value = fd < 25 ? 12 / Math.max(1.5, fd) : 0;
  grade.uniforms.boil.value.set(Math.floor(t * 8) * 0.137 % 1, Math.floor(t * 8) * 0.291 % 1);
  const fb = within(t, flashT[0] - 0.2, flashT[3]) ? 0.75 : 0; grade.uniforms.sepia.value = fb; grade.uniforms.vig.value = fb * 0.9 + (sec ? 0.25 : 0);
  grade.uniforms.flash.value = flashAt(t); grade.uniforms.cool.value = night ? 0.35 : 0; grade.uniforms.warm.value = within(t, tStand - 1, tNight - 1) ? 0.18 : 0.05;
  M.winGlow.emissiveIntensity = night ? 1.6 : 0.0; if (night) renderer.toneMappingExposure *= 0.85;
  const tl = timelapse(t); if (tl != null) { renderer.toneMappingExposure *= 1 - 0.55 * (1 - tl); grade.uniforms.cool.value = 0.55 * (1 - tl); }
  lightsAt(t, night); spotAt(t); propState(t); updRain(t, within(t, tView + 2, tNight + 0.5) ? 1 : 0);
  for (const [a, set] of LIPSET) { let cur = set[0]; for (const L of set) if (t >= L.t0 - 0.2) cur = L; a.lipT = cur; }
  for (const [a, fn] of SCH) { const p = fn(t); if (!p) { a.root.visible = false; continue; } a.root.visible = true; a.place(p.x, p.y, p.z, t, { yaw: p.yaw, camera, lookAt: p.lookAt || undefined, walk: p.walk, speed: p.speed, pitch: p.pitch }); }
  for (const a of Object.values(A)) if (!SCH.has(a)) a.root.visible = false;
  // readable props held up to the camera (placed after the actors have moved)
  if (PR.paper.visible) { PR.paper.position.set(71.86, 1.36, -60.5); PR.paper.lookAt(camera.position); }
  if (PR.letterT.visible) { PR.letterT.position.set(53.28, 1.2, -14.0); PR.letterT.lookAt(camera.position); }
}
function shakeAt(t) { for (const b0 of [tBangs + 0.42, tThrew + 0.42]) { const b = t - b0; if (b > 0 && b < 0.35) return 0.022 * (1 - b / 0.35); } const p = t - (tPunch + 0.05); return p > 0 && p < 0.25 ? 0.01 : 0; }
function flashAt(t) { let f = 0; for (const x of [...flashT, tYouSee + 0.75, tHome + 0.45, tSpot + 1.0, tBecause + 1.1]) { const d = t - x; if (d > -0.08 && d < 0.32) f = Math.max(f, 0.24 * (1 - Math.abs(d) / 0.32)); } return f; }

// ================================================================ sound events
ev(tCourt, 'laugh', 1); ev(tLawyers - 0.1, 'laugh', 0.6); ev(tGuardsL - 0.1, 'laugh', 0.6); ev(tReporter + 0.8, 'typestop', 0.6); flashT.forEach((x, i) => ev(x, 'flash', i < 3 ? 0.8 : 0.5));
ev(tBangs + 0.42, 'gavel', 1); ev(tBangs + 0.72, 'gavel', 0.45); ev(16.2, 'whoosh', 0.45); ev(26.95, 'whoosh', 0.6); ev(33.2, 'whoosh', 0.6); ev(37.9, 'whoosh', 0.8); ev(38.75, 'whoosh', 1); ev(tBack + 0.2, 'cellclank', 0.6);
ev(tWakes + 0.8, 'bell', 1); ev(tMakes + 0.4, 'sheet', 0.6); ev(tPunch + 0.05, 'punch', 1); ev(tPunch + 0.75, 'punch', 0.8); ev(tHums - 0.2, 'hum', 1); ev(tMopped - 0.4, 'mop', 0.7); ev(tFixed + 0.5, 'tink', 0.6);
ev(tString + 0.15, 'ding', 0.7); ev(tString + 0.45, 'pour', 0.8); ev(tLoved + 0.2, 'laugh', 0.4); ev(tKeepMop + 0.4, 'cellclank', 0.5); ev(tView + 1.2, 'whoosh', 0.5); ev(tRats - 0.8, 'rats', 0.8); ev(tStand - 0.2, 'hum', 0.6);
[tScritch, T('Scritch.', tScritch + 0.3), T('Scritch.', tScritch + 0.9)].forEach(x => ev(x - 0.05, 'scritch', 1)); ev(tSoft + 0.3, 'scritch', 0.4); ev(tSoft + 1.3, 'scritch', 0.35); ev(tShine + 0.35, 'click', 0.8); ev(tLying + 0.6, 'snore', 0.9); ev(tLying + 2.6, 'snore', 0.9);
ev(tTore, 'crash', 0.6); ev(tFlipped + 0.1, 'flip', 0.9); [0, 0.35, 0.7, 1.05].forEach(d => ev(tTapped + 0.1 + d, 'tap', 0.8)); ev(tToilet + 0.3, 'clank', 0.5); [0, 0.25].forEach(d => ev(tKnocked + 0.1 + d, 'knock', 0.9)); ev(tLegs + 0.4, 'clank', 0.5); ev(tNothing, 'silence', 1);
ev(tRatsC + 0.3, 'rats', 0.9); ev(tMeanwhile - 0.5, 'whoosh', 0.6); ev(129.95, 'whoosh', 0.8); ev(tGoldHere + 0.2, 'gold', 0.6); ev(tSixNum, 'tick', 0.7); ev(tFriday + 0.8, 'vault', 1); ev(tMonMorn + 0.1, 'vault', 0.9); ev(tArrest + 1.2, 'cuffs', 1); ev(tCried - 0.6, 'cardoor', 0.9); ev(160.8, 'whoosh', 0.7); ev(54.75, 'whoosh', 0.5);
ev(tHeadline + 0.2, 'paper', 0.6); ev(tWatched + 0.4, 'carstart', 0.8); ev(tStopHum, 'humstop', 0.8); ev(tYouSee + 0.75, 'magic', 1); ev(tUnder + 0.1, 'sparkle', 0.8); ev(tSpoon + 0.3, 'dig', 0.9); ev(tMopHandle + 0.2, 'dig', 0.9); ev(tDrainE, 'pour', 0.5);
ev(tLightOn + 0.2, 'click', 0.8); ev(tTapped2 - 0.4, 'tap', 0.8); ev(tTapped2 + 0.0, 'tap', 0.8); ev(tUCell - 0.3, 'crawl', 0.8); ev(tUp + 0.6, 'scrape', 0.7); ev(tCrawled + 0.8, 'gold', 0.7); ev(tCrawled + 1.6, 'timelapse', 0.7); ev(tGold2, 'gold', 0.6); ev(tCashThere, 'gold', 0.4);
ev(tInnocent - 0.6, 'whoosh', 0.6); ev(tMonth + 0.2, 'timelapse', 0.8); ev(tNoLocks - 0.12, 'vault', 0.8); ev(tBehind + 0.05, 'scrape', 0.45); ev(tCutSo + 0.05, 'scrape', 0.4); ev(tMonth + 1.7, 'gold', 0.35); ev(tMonth + 2.7, 'gold', 0.35); ev(tMonth + 3.6, 'gold', 0.3); ev(tCounting + 0.3, 'paper', 0.35); ev(tThrew + 0.42, 'gavel', 1); ev(tHome + 0.45, 'magic', 0.6); ev(tHome + 0.9, 'cheer', 0.6); ev(tApology + 0.5, 'paper', 0.5); ev(tMoved - 0.4, 'truck', 0.8); ev(tTrucks, 'truck', 0.6);
ev(tFive + 0.4, 'gate', 1); ev(tFive - 0.2, 'whoosh', 0.7); ev(tLineUp + 0.4, 'clap', 0.6); ev(tAd + 0.2, 'paper', 0.5); ev(tApplied - 0.1, 'whoosh', 0.8); ev(tHired + 0.2, 'ding', 0.6); ev(tEveryN, 'mop', 0.6); ev(tUnderOne + 0.6, 'magic', 0.9); ev(tUnderOne + 1.5, 'gold', 0.6); ev(tBecause + 1.1, 'whoosh', 0.7); ev(DUR - 2.2, 'title', 0.8);
window.EVSPEC = { tCourt, tNothing, tBack, tView, tNight, tTore, tMeanwhile, tCried, tWatched, tYouSee, tInnocent, tHome, tOnly, tTrucks, tFive, tApplied, tEveryN, tBecause, DUR };

// ================================================================ captions + frame
const outC = document.createElement('canvas'); outC.width = W; outC.height = H; const o2 = outC.getContext('2d');
const CHUNKS = (() => { const out = []; let cur = []; const flush = () => { if (cur.length) { out.push({ text: cur.map(w => w[0]).join(' '), t0: cur[0][1], t1: cur[cur.length - 1][2] }); cur = []; } };
  WORDS.forEach((w, i) => { if (cur.length && cur[0][3] !== w[3]) flush(); cur.push(w); const nx = WORDS[i + 1]; const gap = nx ? nx[1] - w[2] : 9; if (/[.,!?]$/.test(w[0]) || cur.length >= 3 || gap > 0.25 || (nx && nx[3] !== w[3])) flush(); }); flush();
  out.forEach((c, i) => { c.end = Math.min(i + 1 < out.length ? out[i + 1].t0 - 0.07 : c.t1 + 0.6, c.t1 + 0.6); }); return out; })();
function caption(t) { const c = CHUNKS.find(c => t >= c.t0 - 0.07 && t < c.end); if (!c) return; const y = H * 0.855;
  o2.save(); o2.font = '800 66px Nunito'; o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.lineJoin = 'round'; o2.shadowColor = 'rgba(0,0,0,0.45)'; o2.shadowBlur = 10; o2.shadowOffsetY = 4; o2.lineWidth = 10; o2.strokeStyle = '#111'; o2.strokeText(c.text, W / 2, y);
  o2.shadowColor = 'transparent'; o2.fillStyle = c.text.includes('"') || WORDS.find(w => w[1] === c.t0)?.[3] !== 'narr' ? '#ffe9a8' : '#ffffff'; o2.fillText(c.text, W / 2, y); o2.restore(); }
window.renderFrame = function (f) { const t = f / FPS; setState(t); composer.render(); o2.drawImage(renderer.domElement, 0, 0);
  const vg = o2.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.0); vg.addColorStop(0, 'rgba(20,10,30,0)'); vg.addColorStop(1, 'rgba(20,10,30,0.2)'); o2.fillStyle = vg; o2.fillRect(0, 0, W, H);
  if (!window.NOCAP) caption(t); return outC.toDataURL(window.PNG ? 'image/png' : 'image/jpeg', 0.93); };
window.camPath = () => { const o = []; for (let f = 0; f < window.TOTAL; f += 3) { const c = camAt(f / FPS); o.push([+(f / FPS).toFixed(2), +c.p.x.toFixed(2), +c.p.y.toFixed(2), +c.p.z.toFixed(2), +c.g.x.toFixed(2), +c.g.y.toFixed(2), +c.g.z.toFixed(2)]); } return o; };
window.events = () => EV; window.glLost = () => renderer.getContext().isContextLost();
window.__dbg = { A, P, G, scene, camera, setSection };
window.stateOnly = (t) => setState(t); window.secOnAt = secOn;
window.THREE = THREE;
window.pick3 = (f, pts) => { window.renderFrame(f); scene.updateMatrixWorld(true); const t = f / FPS; const sec = secOn(t); const rc = new THREE.Raycaster(); const vis = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
  return pts.map(([nx, ny]) => { rc.setFromCamera(new THREE.Vector2(nx, ny), camera); const hs = rc.intersectObjects(scene.children, true).filter(h => vis(h.object) && !(sec && h.point.x > 46.0)).slice(0, 4);
    return hs.map(h => { const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : null; const front = n ? n.dot(rc.ray.direction) < 0 : null;
      const bb = new THREE.Box3().setFromObject(h.object); return { p: h.point.toArray().map(v => +v.toFixed(3)), d: +h.distance.toFixed(3), front, side: m.side, col: m.color ? m.color.getHexString() : '', map: m.map && m.map.image ? (m.map.image.src || '').split('/').pop() : '', bb: [bb.min.toArray().map(v => +v.toFixed(2)), bb.max.toArray().map(v => +v.toFixed(2))], shadow: [h.object.castShadow, h.object.receiveShadow] }; }); }); };
window.READY = true;
window.pick = (t, pts) => { window.renderFrame(Math.round(t * FPS)); scene.updateMatrixWorld(true); const rc = new THREE.Raycaster(); const vis = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
  return pts.map(([nx, ny]) => { rc.setFromCamera(new THREE.Vector2(nx, ny), camera); const h = rc.intersectObjects(scene.children, true).filter(h => vis(h.object))[0]; if (!h) return 'sky'; let o = h.object, path = []; while (o && path.length < 4) { path.push((o.name || o.type)); o = o.parent; } const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; return { p: h.point.toArray().map(v => +v.toFixed(2)), path: path.join('<'), mat: m.type + ' #' + (m.color ? m.color.getHexString() : '') + (m.map && m.map.image ? ' ' + (m.map.image.src || '').split('/').pop() : '') }; }); };
window.where = (t, k) => { window.renderFrame(Math.round(t * FPS)); const a = A[k]; const p = new THREE.Vector3(); a.B.head.getWorldPosition(p); return { vis: a.root.visible, root: a.root.position.toArray().map(v => +v.toFixed(2)), head: p.toArray().map(v => +v.toFixed(2)) }; };
window.objAt = (t, which) => { window.renderFrame(Math.round(t * FPS)); const o = which === 'paper' ? PR.paper : PR.letterT; const p = new THREE.Vector3(); o.getWorldPosition(p); return { vis: o.visible, p: p.toArray().map(v => +v.toFixed(2)), cam: camera.position.toArray().map(v => +v.toFixed(2)) }; };
// ---- thumbnail staging: window.thumbShot({ t, cam, tgt, fov, act: { name: { pose, face, look, at:[x,y,z,yaw] } }, hide: [...], key: [x,y,z,I,col], rim: [...], sec, sat, crayon })
window.thumbShot = (S) => {
  const t = S.t; setState(t);
  for (const [k, o] of Object.entries(S.act || {})) { const a = A[k]; const fn = SCH.get(a); let p = (o.at ? { x: o.at[0], y: o.at[1], z: o.at[2], yaw: o.at[3], pitch: o.at[4] } : (fn && fn(t))); if (!p) continue;
    const saved = a.keys; a.keys = [{ t: -1e9, pose: o.pose || 'idle', face: o.face || 'neutral', look: o.look ? new THREE.Vector3(...o.look) : null, dur: 0.001, fdur: 0.001 }]; a.lipT = null; a.root.visible = true;
    a.place(p.x, p.y, p.z, t, { yaw: p.yaw, camera, pitch: p.pitch, lookAt: o.look ? new THREE.Vector3(...o.look) : undefined, face: o.extra }); a.keys = saved; }
  for (const k of S.hide || []) A[k].root.visible = false;
  for (const [n, on] of Object.entries(S.props || {})) if (PR[n]) PR[n].visible = on;
  if (S.sec !== undefined) setSection(S.sec, 46, ACTOR_MATS);
  camera.position.set(...S.cam); camera.fov = S.fov || 40; camera.up.set(0, 1, 0); camera.lookAt(...S.tgt); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  updateRoofs(camera.position, S.roofs ?? (S.sec ? false : null));
  const fd = camera.position.distanceTo(new THREE.Vector3(...S.tgt)); dof.uniforms.focus.value = S.focus || fd; dof.uniforms.aper.value = S.aper ?? 10 / Math.max(1.5, fd);
  if (S.key) { RIG[3].position.set(...S.key.slice(0, 3)); RIG[3].intensity = S.key[3]; RIG[3].color.set(S.key[4] || '#fff0e0'); RIG[3].distance = 12; }
  if (S.rim) { RIG[4].position.set(...S.rim.slice(0, 3)); RIG[4].intensity = S.rim[3]; RIG[4].color.set(S.rim[4] || '#ffd090'); RIG[4].distance = 12; }
  grade.uniforms.crayon.value = S.crayon ?? 0.35; grade.uniforms.sat.value = S.sat ?? 1.12; grade.uniforms.sharp.value = 0.25; grade.uniforms.vig.value = 0.3; grade.uniforms.sepia.value = 0; grade.uniforms.flash.value = 0;
  if (S.exp) renderer.toneMappingExposure *= S.exp;
  if (S.goldGlow) { M.gold.emissive.set('#7a4c00'); M.gold.emissiveIntensity = 0.55; }
  composer.render(); const d = renderer.domElement.toDataURL('image/png'); grade.uniforms.crayon.value = 1; grade.uniforms.sat.value = 1; grade.uniforms.sharp.value = 0; M.gold.emissive.set('#000000'); return d; };
