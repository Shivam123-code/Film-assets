// "The Firecracker" - 16:9 crayon-channel film. One continuous camera keyed to the narration. 1913 oil field + RC cut-out cast.
import * as THREE from 'three';
import { W, H, renderer, scene, camera, sun, hemi } from '/web/world.js';
import { skyState, applySky } from '/web/sky.js';
import { composer, dof, grade, bloom, inkSetup } from '/web/post.js';
import { M, GRP, ground, W1, W2, W0, CAMP, TANKS, CRANE, CANDLE, KUWAIT, D1, D2, D0, WELLTOP, SCORCH, PIPE_M, CAP, CAP_M, CABLE, setCrane, BOOM_LEN, CANDLE_TOP, KW_WELLS, OFFICE, WAGONS, CRANEG } from '/web/field.js';
import { Flame, fxBegin, fxEnd, emit, SMOKE, STEAM, DUST, EMBER, DROPS, Hose, Column, blast, OilRun, RealFire } from '/web/fire.js';
const RFIRE = new RealFire(1);   // thumbnails only (window.THUMB.realFire)
import { POLE, POLE_LEN, setPole, drumWorld, setTorpedo, XC, XFLAME_AT, setLayer, buildTri, setTri, TRI_P, setShock } from '/web/props5.js';
import { buildCharacter, setCharTint } from '/web/rc/rig.js';
import '/web/rc/well_cast.js';
import { setFaceLight } from '/web/rc/faceLight.js';
import { pop, updatePops } from '/web/pops.js';
import { K, KEYS, applyCam, camAt } from '/web/cam.js';
import { cl, sm, lerp, words } from '/web/motion.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FPS = 30;
const WORDS = await (await fetch('/audio/words.json')).json(); const LIPS = await (await fetch('/audio/lips.json')).json();
const LINES = Object.fromEntries((await (await fetch('/audio/lines.json')).json()).map(l => [l.id, l]));
const DUR = Math.ceil((WORDS[WORDS.length - 1][2] + 3.2) * 10) / 10; window.TOTAL = Math.round(DUR * FPS);
const { T } = words(WORDS); const L0 = id => LINES[id].t0, L1 = id => LINES[id].t1;
const EV = []; const ev = (t, name, g = 1) => EV.push([+t.toFixed(3), name, g]);
const within = (t, a, b) => t >= a && t < b;
const ramp = (t, a, b) => sm(cl((t - a) / (b - a)));
// ================================================================ word markers
const tWalked = T('walked it straight'), tLit = T('and lit the fuse.'), tYouSee = T("You see, he wasn't"), tBlowOut = T('He was trying to blow out'), tCandle = T('Like a birthday candle.'), tChurch = T('A birthday candle taller');
const t1913 = T("It's 1913,"), tForest = T('A forest of wooden derricks,'), tSoaked = T('and every one of them is soaked');
const tGus = T('Gus is a well shooter.'), tJob = T('His whole job is dropping'), tCrack = T('to crack the rock'), tMoreOil = T('so more oil comes up.'), tNobody = T('Nobody likes standing near him.'), tHale = T('The field boss, Hale,');
const tNight = T('Then one night,'), tTooStrong = T('a well comes in too strong.'), tBlast = T('Oil and gas blast out'), tSpark = T('a spark hits it,'), tGoesUp = T('and the whole thing goes up.'), tPillar = T('A pillar of fire,'), tMatch = T('so hot the wooden derrick');
const tProblem = T("And here's the problem."), tThree = T('A fire needs three things:'), tEarth = T('The fuel is coming straight'), tNoClose = T('and nobody can get close');
const tWater = T('Hale does what everyone did'), tLine = T('A line of men with hoses,'), tSteam = T('The water hits the flame'), tNotice = T("The fire doesn't even notice.");
const tDay1 = T('Day one.'), tDay5 = T('Day five.'), tDay9 = T('Day nine.'), tMoney = T('Oil money,');
const tBig = T('So Hale goes big.'), tCrane = T('A crane and a giant steel cap.'), tLower = T('Lower it over the fire,');
const tGusUp = T("That's when Gus walks up."), tLaughs = T('The whole crew laughs.');
const tKnows = T("But here's what Gus knows."), tLayer = T('happening in a thin layer'), tPush = T('Push that layer away'), tCandleOut = T("That's why a candle goes out"), tShoved = T('The flame gets shoved off');
const tBreath = T('Now turn that breath into a blast.'), tSplit = T('Nitroglycerin goes off'), tBlink = T('For one blink,'), tEats = T('and the blast eats up'), tPouring = T('The gas keeps pouring out');
const tCatch = T("There's a catch, though."), tRedHot = T('Gas will light itself again'), tCool = T('So before you shoot,'), tUseless = T("Which means Hale's hoses"), tStep1 = T('They were step one');
const tDay11 = T('Day eleven.'), tSwings = T('The crane swings the steel cap'), tWorks = T('For a second, it works.'), tChokes = T('The fire chokes.'), tGlow = T('Then the cap starts glowing red.'), tNowhere = T('The gas has nowhere to go,'), tBang = T('and bang.');
const tThrown = T('The cap is thrown off,'), tTips = T('the crane tips over,'), tDownhill = T('and burning oil runs downhill'), tTwo = T('Now two wells are on fire.'), tTanks = T('And the oil tanks are next.');
const tBlack = T('Hale stands there, black with smoke,'), tAllNight = T('The hoses pour on the pipe all night,'), tHiss = T('until the metal stops hissing.'), tDawn = T('At dawn,'), tSoaks = T('Gus soaks his clothes'), tHangs = T('and hangs the drum');
const tWalksIn = T('He walks it in.'), tOven = T('The heat hits him'), tSwingsDrum = T('He swings the drum'), tFuse = T('Lights the fuse.'), tRuns = T('And runs.'), tBOOM = T('BOOM.'), tSilence = T('And then... silence.'), tColumn = T('Just a column of raw gas,');
const tNobodyMoves = T('Nobody moves.'), tBrass = T('Then the crew closes the well'), tSecond = T('And Gus walks over to the second well.'), tEvening = T('That evening,');
const tReal = T('This part is real.'), tTaft = T('In 1913, near Taft,'), tShooters = T('well shooters Ford Alexander'), tMyron = T("Karl's teenage son Myron"), tFamous = T('He grew up to be'), tCallK = T('Call Kinley.'), tAdair = T('He trained Red Adair,'), tKuwait = T('in Kuwait in 1991.');
const tLaughed = T('They laughed at the man'), tFirst = T('Then they started calling him first.');
const SMOKE_IN = tCallK + 0.9, SMOKE_OUT = tAdair + 0.3;
window.MARKERS = { tLit, t1913, tNight, tWater, tBig, tKnows, tDay11, tAllNight, tDawn, tBOOM, tEvening, tReal, tKuwait, DUR };
// ================================================================ places
const g = (x, z, dy = 0) => V(x, ground(x, z) + dy, z);
const A = v => Array.isArray(v) ? v : v.toArray();
const HOSEP = [115, 126, 137, 148, 159].map(d => g(21 * Math.cos(d * Math.PI / 180), 21 * Math.sin(d * Math.PI / 180)));
const GUS0 = g(-30.6, -25.8), HALE0 = g(-27.2, -24.0);
const GW0 = g(-12, 15), DIRW = GW0.clone().sub(W1).setY(0).normalize(), GW1 = g(W1.x + DIRW.x * 6.4, W1.z + DIRW.z * 6.4);
const BOSS = g(-17, 16), CRANE_SW = -0.234;
const HALEW = g(WAGONS.x + 2.2, WAGONS.z + 3.0), GUSW = g(WAGONS.x - 0.8, WAGONS.z + 4.4);
{ const c = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.5, 0.7), M.plank); c.position.copy(GUSW).add(V(-0.72, 0.25, -0.22)); c.rotation.y = 0.3; c.castShadow = c.receiveShadow = true; scene.add(c); }   // Gus's crate seat
// ================================================================ sky / mood keys
const SKYK = [[0, 'dawn2', 1], [t1913 - 0.6, 'deep', 1.4], [tNight - 0.4, 'night2', 2.0], [tWater - 0.6, 'deep', 1.6], [tKnows - 0.2, 'eve', 1.4], [tBreath - 0.2, 'deep', 1.2],
  [tAllNight - 0.4, 'night2', 1.8], [tDawn, 'dawn2', 1.6], [tNobodyMoves, 'morning', 1.6], [tEvening - 0.3, 'eve', 1.6], [tReal - 0.2, 'deep', 1.2], [tAdair - 0.4, 'eve', 1.4], [tFirst, 'eve', 2]];
// ================================================================ fire + effects schedule
const F1 = new Flame(WELLTOP, 36, 15, { layers: 4, seed: 1 }), F2 = new Flame(V(W2.x, W2.y + 1.4, W2.z), 30, 12, { layers: 3, seed: 2 });
const FCANDLE = new Flame(CANDLE_TOP, 7, 3.2, { layers: 2, seed: 9, light: false }), FX = new Flame(XFLAME_AT, 0.16, 0.06, { layers: 2, seed: 11, light: false });
const KWF = KW_WELLS.map((p, i) => new Flame(p, 22 + (i % 4) * 5, 15, { layers: 2, seed: 40 + i, light: i < 2 }));
const GUSH = new Column(V(W1.x, W1.y + 1.6, W1.z), 26, 0.55, 1.6, true), GAS = new Column(V(W1.x, W1.y + 2.5, W1.z), 26, 0.35, 2.2, false), SPURT = new Column(V(W0.x, W0.y + 1.0, W0.z), 16, 0.4, 1.2, true);
const hoseTargets = HOSEP.map((p, i) => V(W1.x + DIRW.x * 1.4 + (i - 2) * 0.5, W1.y + 2.2 + (i % 2) * 1.2, W1.z + DIRW.z * 1.4));
const HOSES = HOSEP.map((p, i) => { const d = W1.clone().sub(p).setY(0).normalize(); return new Hose(p.clone().add(d.multiplyScalar(0.55)).add(V(0, 1.05, 0)), hoseTargets[i], 3.2); });
const OR1 = new OilRun([g(2.5, 1.5, 0.06), g(11, 7, 0.06), g(20, 12.5, 0.06), g(28, 17.5, 0.06), g(W2.x - 2, W2.z - 1.5, 0.06)]);
const OR2 = new OilRun([g(W2.x + 2, W2.z + 2, 0.06), g(48, 32, 0.06), g(60, 39, 0.06), g(70, 45, 0.06)]);
function k1(t) { if (t < tCandle + 0.6) return 1; if (t < tGoesUp) return 0; if (t < tBOOM) return ramp(t, tGoesUp - 0.1, tGoesUp + 0.7); return 0; }
// char the hero derricks (own materials)
for (const D of [D1, D2]) D.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.userData.c0 = o.material.color.clone(); } });
function charDerrick(D, t, t0, dur) { const u = cl((t - t0) / dur); D.visible = u < 1; D.traverse(o => { if (o.isMesh) o.material.color.copy(o.userData.c0).lerp(new THREE.Color('#1a1410'), Math.min(1, u * 1.6)); });
  D.scale.set(1, Math.max(0.05, 1 - Math.max(0, u - 0.45) * 1.8), 1); D.position.set(0, 0, 0); }
inkSetup(scene);
buildTri(W1, 11, W1.y + 4);
// ================================================================ cast
const ACT = []; const person = (s) => ACT.push(s);
const visOf = (line, t) => { const L = LIPS[line]; if (!L) return 'M'; const i = Math.round((t - L.t0) * L.fps); const v = L.v[i], o = L.o[i] ?? 0; if (!v || o < 0.22) return 'M'; return v === 'A' ? 'A' : v === 'O' || v === 'U' ? 'O' : v === 'M' ? 'M' : 'E'; };
const walkPath = (pts, t0, t1) => (t) => { const u = sm(cl((t - t0) / (t1 - t0))), Ls = pts.slice(1).map((q, i) => q.distanceTo(pts[i])), tot = Ls.reduce((a, b) => a + b); let d = u * tot, i = 0; while (i < Ls.length - 1 && d > Ls[i]) { d -= Ls[i]; i++; } return A(pts[i].clone().lerp(pts[i + 1], Ls[i] ? d / Ls[i] : 0)); };
// --- the hook (dawn, the climax seen first): Gus walks the drum toward the fire and lights the fuse
const HOOKW = walkPath([GW0.clone().add(V(-4, 0, 5)), GW1], 0, tWalked + 2.2);
person({ who: 'guswet', t0: 0, t1: tCandle + 0.4, p: (t) => t < tLit + 0.6 ? HOOKW(t) : walkPath([GW1, GW0.clone().add(V(-2, 0, 3))], tLit + 0.6, tLit + 3.4)(t), acts: [[0, 'push', 'neutral'], [tLit - 0.2, 'push', 'smirk'], [tLit + 0.6, 'walk', 'worried']], gaze: A(WELLTOP), view: 'auto', held: (t) => within(t, tLit - 0.6, tLit + 0.6) ? 'match' : null });
// --- 1913: Gus shoots a well (W0); the crew keeps its distance; Hale's jabs
person({ who: 'gus', t0: tGus - 1.0, t1: tNight - 0.5, p: A(GUS0), acts: [[0, 'idle', 'neutral'], [tJob, 'haul', 'neutral'], [tMoreOil, 'proud', 'happy'], [L0('d02') - 0.1, 'talk', 'smirk'], [L1('d02') + 0.1, 'idle', 'smirk']], line: 'd02', gaze: (t) => t < L0('d01') ? A(V(W0.x, W0.y + 6, W0.z)) : A(HALE0.clone().add(V(0, 1.1, 0))) });
person({ who: 'hale', t0: tHale - 0.8, t1: tNight - 0.5, p: (t) => walkPath([g(-22, -18), HALE0], tHale - 0.8, L0('d01') - 0.2)(t), acts: [[0, 'walk', 'smug'], [L0('d01') - 0.2, 'talk', 'grin'], [L1('d01') + 0.1, 'cross', 'smug'], [L0('d03') - 0.1, 'talk', 'smirk'], [L1('d03') + 0.2, 'laugh', 'grin']], line: (t) => t < L0('d03') - 0.3 ? 'd01' : 'd03', gaze: A(GUS0.clone().add(V(0, 1.1, 0))) });
for (const [k, who] of [[0, 'crew1'], [1, 'crew3'], [2, 'crew5']]) person({ who, t0: tGus - 1, t1: tNight - 0.5, p: (t) => walkPath([g(-35 + k * 2.2, -23 + k * 0.6), g(-42 + k * 2.5, -16 + k * 2)], tNobody - 0.3, tNobody + 1.6)(t), acts: [[0, 'idle', 'neutral'], [tNobody - 0.3, 'backwalk', 'worried'], [tNobody + 1.6, 'cross', 'neutral']], gaze: A(GUS0.clone().add(V(0, 1, 0))) });
// --- the night it goes up: a night watchman runs from the gusher
person({ who: 'crew4', t0: tTooStrong - 1, t1: tPillar + 2, p: (t) => walkPath([g(4, 9), g(10, 26)], tSpark - 0.2, tGoesUp + 1.6)(t), acts: [[0, 'idle', 'surprised'], [tSpark - 0.2, 'walk', 'shock']], gaze: A(WELLTOP), view: 'auto', pace: 1.6 });
// --- the hose line (day one..nine; the cooling explainer; all night before the shot)
const HOSE_WIN = (t) => within(t, tLine - 0.5, tDay9 + 1.2) || within(t, tCool - 0.3, tStep1 + 2.0) || within(t, tAllNight - 0.6, tDawn + 0.4);
['crew1', 'crew2', 'crew3', 'crew5', 'crew6'].forEach((who, i) => person({ who, t0: tLine - 0.6, t1: tDawn + 0.5, p: A(HOSEP[i]), on: HOSE_WIN, acts: [[0, 'push', 'worried']], held: 'nozzle', gaze: A(WELLTOP.clone().add(V(0, 2, 0))), view: 'front' }));
person({ who: 'hale', t0: tWater - 0.5, t1: tNotice + 1, p: A(BOSS), acts: [[0, 'point', 'angry'], [tNotice - 0.2, 'cross', 'sad']], gaze: A(WELLTOP.clone().add(V(0, 6, 0))) });
// --- Hale goes big; Gus walks up; the crew laughs
person({ who: 'hale', t0: tBig - 0.4, t1: tKnows - 0.2, p: A(BOSS), acts: [[0, 'present', 'proud'], [tCrane, 'point', 'grin'], [L0('d05') - 0.1, 'talk', 'grin'], [L1('d05') + 0.1, 'laugh', 'grin'], [L0('d07') - 0.1, 'talk', 'angry'], [L1('d07') + 0.1, 'point', 'angry']], line: (t) => t < L0('d07') - 0.3 ? 'd05' : 'd07', gaze: (t) => t < tGusUp ? A(V(CRANE.x, 6, CRANE.z)) : A(BOSS.clone().add(V(-2.4, 1.1, 1.6))) });
person({ who: 'gus', t0: tGusUp - 0.5, t1: tKnows - 0.2, p: (t) => walkPath([g(-24, 26), BOSS.clone().add(V(-2.4, 0, 1.6))], tGusUp - 0.5, L0('d04') - 0.2)(t), acts: [[0, 'walk', 'neutral'], [L0('d04') - 0.15, 'talk', 'neutral'], [L1('d04') + 0.1, 'idle', 'neutral'], [L0('d06') - 0.1, 'talk', 'smirk'], [L1('d06') + 0.1, 'idle', 'smirk']], line: (t) => t < L0('d06') - 0.3 ? 'd04' : 'd06', gaze: A(BOSS.clone().add(V(0, 1.15, 0))) });
[['crew2', -5.0, -1.5], ['crew4', 3.4, -1.2], ['crew6', 1.2, -3.2]].forEach(([who, dx, dz]) => person({ who, t0: tGusUp, t1: tKnows - 0.2, p: A(BOSS.clone().add(V(dx, 0, dz))), acts: [[0, 'idle', 'neutral'], [tLaughs, 'laugh', 'grin']], gaze: A(BOSS.clone().add(V(-2.4, 1.1, 1.6))) }));
// --- the explainer candle at the camp at dusk: Gus blows it out
person({ who: 'gus', t0: tKnows - 0.3, t1: tBreath, p: A(g(XC.x - 0.9, XC.z + 0.6)), acts: [[0, 'think', 'neutral'], [tPush, 'present', 'smirk'], [tCandleOut - 0.2, 'lean', 'neutral']], gaze: A(XFLAME_AT) });
// --- day eleven: Hale black with smoke; Gus soaked at dawn; the walk in; the run
person({ who: 'halesoot', t0: tTips, t1: tAllNight - 0.3, p: A(g(-12, 24)), acts: [[0, 'slump', 'shock'], [L0('d08') - 0.2, 'talk', 'sad'], [L1('d08') + 0.1, 'slump', 'sad']], line: 'd08', gaze: 'cam' });
const RUNW = walkPath([GW1, GW0.clone().add(V(-6, 0, 7))], tRuns - 0.1, tBOOM - 0.15);
person({ who: 'gus', t0: tDawn - 0.3, t1: tSoaks + 1.0, p: A(GW0), acts: [[0, 'idle', 'neutral']], gaze: A(WELLTOP) });
person({ who: 'crew2', t0: tSoaks - 0.4, t1: tWalksIn, p: A(GW0.clone().add(V(-1.1, 0, 0.8))), acts: [[0, 'throw', 'neutral']], held: 'bucket', gaze: A(GW0.clone().add(V(0, 1.2, 0))) });
person({ who: 'guswet', t0: tSoaks + 1.0, t1: tNobodyMoves + 1.5, p: (t) => t < tWalksIn ? A(GW0) : t < tRuns - 0.1 ? walkPath([GW0, GW1], tWalksIn, tSwingsDrum)(t) : RUNW(t),
  acts: [[0, 'push', 'neutral'], [L0('d09') - 0.1, 'talk', 'neutral'], [L1('d09') + 0.1, 'push', 'neutral'], [tWalksIn, 'push', 'worried'], [tFuse - 0.3, 'push', 'smirk'], [tRuns - 0.1, 'walk', 'shock'], [tBOOM + 0.3, 'idle', 'surprised'], [tColumn, 'proud', 'smirk']], line: 'd09', held: (t) => within(t, tFuse - 0.5, tRuns) ? 'match' : null,
  gaze: (t) => within(t, L0('d09') - 0.3, L1('d09') + 0.3) ? 'cam' : A(WELLTOP), view: 'auto', pace: (t) => t > tRuns ? 1.8 : 1.0 });
[['crew1', -5.5, 1.5], ['crew3', -4.0, 3.2], ['crew5', -6.5, 4.6], ['hale', -3.0, 5.2]].forEach(([who, dx, dz]) => person({ who, t0: tHangs, t1: tSecond, p: A(GW0.clone().add(V(dx - 3, 0, dz + 3))), acts: [[0, 'idle', 'worried'], [tBOOM, 'idle', 'shock'], [tSilence + 0.8, 'idle', 'surprised'], [tNobodyMoves + 0.8, 'cheer', 'happy']], gaze: A(WELLTOP.clone().add(V(0, 3, 0))) }));
// --- brass tools at the wellhead; Gus heads for the second well
[['crew2', 1.4, 0.4], ['crew4', -0.4, 1.4], ['crew6', -1.3, -0.6]].forEach(([who, dx, dz]) => person({ who, t0: tBrass - 0.3, t1: tEvening - 0.5, p: A(g(W1.x + dx, W1.z + dz)), acts: [[0, 'haul', 'neutral']], held: 'wrench', gaze: A(WELLTOP.clone().add(V(0, -0.8, 0))) }));
person({ who: 'guswet', t0: tSecond - 0.2, t1: tEvening - 0.5, p: (t) => walkPath([g(-6, 9), g(8, 9), g(18, 13)], tSecond - 0.2, tEvening - 0.4)(t), acts: [[0, 'walk', 'neutral']], gaze: A(V(W2.x, W2.y + 6, W2.z)), view: 'auto' });
// --- that evening, by the wagons
person({ who: 'hale', t0: tEvening - 0.4, t1: tReal + 0.5, p: (t) => walkPath([HALEW.clone().add(V(5, 0, -2)), HALEW], tEvening - 0.4, L0('d10') - 0.2)(t), acts: [[0, 'walk', 'neutral'], [L0('d10') - 0.1, 'talk', 'neutral'], [L1('d10') + 0.1, 'idle', 'neutral'], [L0('d12') - 0.1, 'talk', 'happy'], [L1('d12') + 0.1, 'nod', 'happy']], line: (t) => t < L0('d12') - 0.3 ? 'd10' : 'd12', gaze: A(GUSW.clone().add(V(0, 1.1, 0))) });
person({ who: 'gus', t0: tEvening - 0.4, t1: tReal + 0.5, p: A(GUSW), sit: true, acts: [[0, 'tired', 'neutral'], [L0('d11') - 0.1, 'talk', 'neutral'], [L1('d11') + 0.1, 'idle', 'smirk'], [L1('d12') + 0.2, 'wink', 'smirk']], line: 'd11', gaze: A(HALEW.clone().add(V(0, 1.15, 0))) });
// --- this part is real (sepia): Karl Kinley and Ford Alexander by the blown-out well; young Myron; Myron grown up; Red Adair in Kuwait
person({ who: 'karl', t0: tReal - 0.3, t1: tFamous, p: A(g(-2.4, 4.2)), acts: [[0, 'proud', 'neutral']], gaze: 'cam' });
person({ who: 'alexander', t0: tReal - 0.3, t1: tFamous, p: A(g(1.2, 4.6)), acts: [[0, 'stand', 'neutral']], gaze: 'cam' });
person({ who: 'myron', t0: tMyron - 0.5, t1: tFamous, p: A(g(-3.6, 6.4)), acts: [[0, 'idle', 'surprised'], [tMyron + 0.8, 'point', 'happy']], gaze: A(WELLTOP.clone().add(V(0, 2, 0))) });
person({ who: 'kinley', t0: tFamous - 0.3, t1: SMOKE_IN + 0.2, p: A(g(26, 12)), acts: [[0, 'proud', 'smug'], [tCallK - 0.3, 'point', 'smug']], gaze: 'cam' });
person({ who: 'adair', t0: SMOKE_IN, t1: DUR + 1, p: A(g(KUWAIT.x - 58, KUWAIT.z + 2)), acts: [[0, 'stand', 'neutral'], [tKuwait - 0.2, 'point', 'smug'], [tLaughed, 'proud', 'smug'], [tFirst + 0.3, 'wink', 'wink']], gaze: (t) => t < tKuwait - 0.2 || t > tLaughed ? 'cam' : KW_WELLS[6].clone().add(V(0, 6, 0)) });
// ================================================================ events (SFX)
ev(0.1, 'fire', 0.7); ev(tLit, 'fuse', 0.9); ev(tCandle, 'pop', 0.5); ev(t1913 - 0.5, 'whoosh', 0.6); ev(tJob + 0.4, 'winch', 0.6); ev(tCrack, 'thump', 1); ev(tMoreOil, 'gush', 0.8); ev(tNobody, 'steps', 0.5);
ev(tBlast, 'gush', 1); ev(tSpark, 'spark', 0.9); ev(tGoesUp, 'ignite', 1); ev(tPillar, 'fire', 1); ev(tThree, 'pop', 0.5); ev(tLine, 'water', 0.8); ev(tSteam, 'steam', 0.8); ev(tDay1, 'tick', 0.7); ev(tDay5, 'tick', 0.7); ev(tDay9, 'tick', 0.7); ev(tMoney, 'kaching', 0.8);
ev(tCrane, 'crane', 0.7); ev(tLaughs, 'laugh', 0.9); ev(tPush, 'blow', 0.7); ev(tCandleOut, 'blow', 0.8); ev(tSplit, 'boomsmall', 0.7); ev(tRedHot, 'sizzle', 0.6); ev(tCool, 'steam', 0.8);
ev(tSwings, 'crane', 0.9); ev(tChokes, 'clang', 0.9); ev(tGlow, 'sizzle', 0.8); ev(tBang, 'bang', 1); ev(tTips, 'crash', 1); ev(tDownhill, 'ignite', 0.7); ev(tTwo, 'fire', 0.8);
ev(tAllNight, 'water', 0.7); ev(tHiss, 'steam', 0.6); ev(tDawn, 'birds', 0.4); ev(tSoaks, 'splash', 0.8); ev(tFuse, 'fuse', 1); ev(tRuns, 'steps', 0.8); ev(tBOOM, 'boom', 1); ev(tSilence, 'silence', 1); ev(tColumn, 'hiss', 0.8);
ev(tBrass, 'clank', 0.8); ev(tEvening, 'crickets', 0.6); ev(tReal, 'whoosh', 0.6); ev(tCallK, 'pop', 0.7); ev(tKuwait, 'fire', 0.8); ev(DUR - 2.4, 'title', 0.8);
// pops
pop({ t: tDay1, text: 'DAY 1', pos: V(0, 40, 0), size: 2.6, life: 1.0 }); pop({ t: tDay5, text: 'DAY 5', pos: V(0, 40, 0), size: 2.6, life: 1.0 }); pop({ t: tDay9, text: 'DAY 9', pos: V(0, 40, 0), size: 2.6, life: 1.2 });
pop({ t: tMoney + 0.2, text: '$$$', pos: V(3, 44, -2), size: 4, life: 1.6, fill: '#8ad06a', fill2: '#3a8a2a' }); pop({ t: tDay11, text: 'DAY 11', pos: V(0, 40, 0), size: 2.6, life: 1.2 });
pop({ t: tThree + 0.9, text: 'FUEL', pos: () => TRI_P[0].clone().add(V(0, -1.4, 1)), size: 1.4, life: 2.6 }); pop({ t: tThree + 1.5, text: 'AIR', pos: () => TRI_P[1].clone().add(V(2.4, 0.6, 1)), size: 1.4, life: 2.2 }); pop({ t: tThree + 2.1, text: 'HEAT', pos: () => TRI_P[2].clone().add(V(-2.6, 0.6, 1)), size: 1.4, life: 1.8 });
pop({ t: tEats + 0.2, text: 'O₂ GONE', pos: V(W1.x, W1.y + 9, W1.z), size: 2.0, life: 1.4, fill: '#bfe8ff', fill2: '#3a7ac8' }); pop({ t: tBOOM, text: 'BOOM!', pos: V(W1.x, W1.y + 12, W1.z), size: 3.4, life: 1.3 });
pop({ t: tTaft, text: 'TAFT, CALIFORNIA · 1913', pos: V(-1.5, 8.6, 5), size: 0.55, life: 3.0 }); pop({ t: tCallK, text: 'CALL KINLEY!', pos: () => g(25.2, 13.6, 2.75), size: 0.55, life: 1.6 }); pop({ t: tKuwait, text: 'KUWAIT 1991', pos: () => g(KUWAIT.x - 30, KUWAIT.z + 9, 9), size: 0.75, life: 2.4 });
// ================================================================ camera (keys land on the words that name the subject)
const KK = (t, p, tg, f = 44, o = {}) => K(t, A(p), A(tg), f, o);
// hook: behind Gus walking the drum at the fire; the fuse; candle gag (long lens to the hill); swing to the 1913 field
const PERP = V(DIRW.z, 0, -DIRW.x);   // to Gus's right as he walks toward the fire
const HK = (t) => V(...HOOKW(t));
KK(0, HK(0).add(DIRW.clone().multiplyScalar(6.0)).add(PERP.clone().multiplyScalar(2.6)).add(V(0, 2.7, 0)), HK(0).lerp(WELLTOP, 0.25).add(V(0, 1.4, 0)), 48);   // behind his shoulder, walking into the fire
KK(tWalked + 0.6, HK(tWalked + 0.6).add(DIRW.clone().multiplyScalar(5.6)).add(PERP.clone().multiplyScalar(2.6)).add(V(0, 2.6, 0)), HK(tWalked + 0.6).lerp(WELLTOP, 0.28).add(V(0, 1.5, 0)), 46);
KK(tLit + 0.1, GW1.clone().add(PERP.clone().multiplyScalar(4.2)).add(DIRW.clone().multiplyScalar(-2.4)).add(V(0, 1.6, 0)), drumAtStart().add(V(0, 0.3, 0)), 38, { ease: true });
KK(tYouSee + 0.5, V(-21, 8, 30), WELLTOP.clone().add(V(0, 14, 0)), 48);
KK(tBlowOut + 0.6, V(-24, 12, 34), V(14, 18, -16), 46);
KK(tCandle + 0.4, V(-24, 13, 34), V(28, 24, -30), 36, { ease: true });
KK(tChurch + 0.7, V(-24, 13.5, 34), CANDLE_TOP.clone().add(V(-6, -30, 0)), 22, { ease: true });
KK(t1913 + 0.9, V(40, 26, 80), V(-6, 6, -10), 48, { slerp: true });
KK(tForest + 0.6, V(18, 16, 52), V(-14, 6, -16), 46);
KK(tSoaked + 0.6, V(-14, 6, -6), V(-30, 3, -24), 44);
// Gus shoots the well at W0; the crew backs off; Hale's jabs
const GH = GUS0.clone().lerp(HALE0, 0.5), GHD = HALE0.clone().sub(GUS0).setY(0).normalize(), GHP = V(-GHD.z, 0, GHD.x);   // two-shot axis
KK(tGus + 0.4, GUS0.clone().add(V(2.3, 1.5, 2.9)), GUS0.clone().add(V(-0.5, 1.1, -0.9)), 40, { ease: true });
KK(tJob + 0.4, GUS0.clone().add(V(3.0, 1.4, 3.4)), V(W0.x, W0.y + 6.5, W0.z), 44);
KK(tCrack + 0.2, GUS0.clone().add(V(4.0, 1.8, 4.6)), V(W0.x, W0.y + 2.5, W0.z), 44);
KK(tMoreOil + 0.6, GUS0.clone().add(V(14, 4.6, 13)), V(W0.x, W0.y + 3.5, W0.z), 46);   // stays under the crane boom
KK(tNobody + 0.4, GUS0.clone().add(V(6, 2.6, 9)), GUS0.clone().add(V(-4, 1.1, 2)), 46);
KK(L0('d01') + 0.2, GH.clone().add(GHP.clone().multiplyScalar(5.2)).add(V(0, 1.5, 0)), GH.clone().add(V(0, 1.1, 0)), 40, { ease: true });
KK(L1('d02') + 0.1, GH.clone().add(GHP.clone().multiplyScalar(4.8)).add(V(0, 1.5, 0)), GH.clone().add(V(0, 1.1, 0)), 38);
KK(L1('d03') + 0.3, GH.clone().add(GHP.clone().multiplyScalar(4.8)).add(GHD.clone().multiplyScalar(0.5)).add(V(0, 1.45, 0)), GH.clone().lerp(HALE0, 0.2).add(V(0, 1.15, 0)), 36, { ease: true });
// the night it goes up
KK(tNight + 0.6, V(26, 7, 34), V(0, 8, 0), 44, { slerp: true });
KK(tBlast + 0.4, V(20, 5, 26), V(0, 10, 0), 44);
KK(tGoesUp + 0.4, V(24, 6, 32), V(0, 14, 0), 46);
KK(tMatch + 0.4, V(30, 9, 40), V(0, 18, 0), 48);
// the fire triangle; the fuel pours out of the earth
KK(tThree + 0.3, V(0, 9, 42), V(0, 8.5, 0), 46, { ease: true });
KK(tNoClose + 0.6, V(4, 8, 40), V(0, 8, 0), 46);
// day: the hose line, steam; days pass; oil money in the smoke
KK(tLine + 0.4, HOSEP[2].clone().add(V(-7, 5, 9)), HOSEP[2].clone().lerp(W1, 0.5).add(V(0, 2.5, 0)), 46);
KK(tSteam + 0.4, V(-9, 4, 14), WELLTOP.clone().add(V(0, 1, 0)), 40, { ease: true });
KK(tDay1 + 0.2, V(-30, 12, 40), V(0, 24, 0), 48);
KK(tMoney + 0.6, V(-28, 16, 44), V(0, 34, 0), 48);
// Hale goes big: the crane and the cap; Gus walks up; the laugh
KK(tCrane + 0.3, BOSS.clone().add(V(-6, 4, 9)), V(CRANE.x + 4, 6, CRANE.z), 44, { ease: true });
KK(tLower + 0.6, BOSS.clone().add(V(-4, 3, 9)), V(CRANE.x + 9, 5, CRANE.z + 2), 44);
KK(L0('d04') + 0.2, BOSS.clone().add(V(-1.0, 1.6, 6.2)), BOSS.clone().add(V(-1.2, 1.15, 0.8)), 36, { ease: true });
KK(tLaughs + 0.4, BOSS.clone().add(V(0, 2.2, 8.5)), BOSS.clone().add(V(-0.5, 1.2, 2.0)), 42);
KK(L0('d06') + 0.2, BOSS.clone().add(V(-3.8, 1.5, 4.6)), BOSS.clone().add(V(-2.4, 1.15, 1.6)), 34, { ease: true });
KK(L1('d07') + 0.2, BOSS.clone().add(V(-0.4, 1.6, 6.4)), BOSS.clone().add(V(-1.2, 1.15, 0.8)), 38);
// the candle explainer at dusk (camp)
KK(tKnows + 0.4, XFLAME_AT.clone().add(V(2.0, 0.6, 2.6)), XFLAME_AT.clone().add(V(-0.4, 0.0, 0.2)), 38, { ease: true, slerp: true });
KK(tLayer + 0.3, XFLAME_AT.clone().add(V(1.0, 0.12, 0.55)), XFLAME_AT.clone().add(V(0, 0.05, 0)), 30, { ease: true });
KK(tShoved + 0.6, XFLAME_AT.clone().add(V(1.15, 0.25, 0.6)), XFLAME_AT.clone().add(V(0, 0.2, 0)), 32);
KK(tBreath - 0.2, XFLAME_AT.clone().add(V(1.45, 0.35, 0.8)), XFLAME_AT.clone().add(V(0, 0.3, 0)), 34);
// breath into a blast at the well (day): shock sphere, oxygen gone, gas pours on
KK(tBreath + 1.4, V(-16, 7, 26), V(0, 9, 0), 46, { slerp: true });
KK(tEats + 0.4, V(-10, 5, 22), V(0, 6, 0), 44);
KK(tPouring + 0.6, V(-8, 4, 18), V(0, 5, 0), 42);
// the catch: red-hot metal; the hoses cool the pipe
KK(tRedHot + 0.4, WELLTOP.clone().add(V(-9, 1.6, 11)), WELLTOP.clone().add(V(0, 0.6, 0)), 30, { ease: true });
KK(tCool + 0.6, HOSEP[2].clone().add(V(-4, 3, 6)), W1.clone().add(V(0, 2, 0)), 44);
KK(tStep1 + 0.6, HOSEP[1].clone().add(V(2, 4, 8)), HOSEP[2].clone().lerp(W1, 0.5).add(V(0, 2.5, 0)), 46);
// day eleven: the cap goes on, glows, blows; the crane tips; burning oil runs to the next well; the tanks
KK(tSwings + 0.4, V(-34, 9, 22), V(-8, 8, 0), 46, { slerp: true });
KK(tChokes + 0.3, V(-26, 5, 22), V(0, 3, 0), 44);
KK(tGlow + 0.4, V(-14, 4, 15), V(0, 3, 0), 38, { ease: true });
KK(tBang + 0.1, V(-18, 5, 20), V(0, 6, 0), 44);
KK(tTips + 0.5, V(-24, 8, 26), V(-10, 4, -2), 48);
KK(tDownhill + 1.2, V(-2, 6, 20), V(16, 1, 11), 46, { slerp: true });
KK(tTwo + 0.6, V(-6, 9, 40), V(17, 7, 11), 48);
KK(tTanks + 1.1, V(-4, 10, 36), V(TANKS.x, 5, TANKS.z), 30, { slerp: true, ease: true });
KK(tBlack + 1.0, g(-12, 24).add(V(2.0, 1.6, 4.2)), g(-12, 24).add(V(0, 1.1, 0)), 36, { ease: true, slerp: true });
KK(L1('d08') + 0.1, g(-12, 24).add(V(1.8, 1.55, 3.8)), g(-12, 24).add(V(0, 1.1, 0)), 34);
// the night of hoses; dawn: the soaked shirt, the drum on the pole; the walk in; the fuse; the run; BOOM; silence
KK(tAllNight + 0.6, V(-30, 7, 36), V(0, 6, 0), 46, { slerp: true });
KK(tHiss + 0.6, V(-24, 6, 30), W1.clone().add(V(0, 3, 0)), 44);
KK(tSoaks + 0.4, GW0.clone().add(V(3.2, 1.7, 4.4)), GW0.clone().add(V(0, 1.15, 0)), 36, { ease: true });
KK(L0('d09') + 0.1, GW0.clone().add(V(2.4, 1.6, 4.0)), GW0.clone().add(V(0, 1.15, 0)), 34);
const GWK = walkPath([GW0, GW1], tWalksIn, tSwingsDrum), GWV = (t) => V(...GWK(t));
KK(tWalksIn + 0.5, GWV(tWalksIn + 0.5).add(DIRW.clone().multiplyScalar(6.0)).add(PERP.clone().multiplyScalar(2.6)).add(V(0, 2.7, 0)), GWV(tWalksIn + 0.5).lerp(WELLTOP, 0.25).add(V(0, 1.4, 0)), 48);
KK(tOven + 0.5, GWV(tOven + 0.5).add(DIRW.clone().multiplyScalar(5.4)).add(PERP.clone().multiplyScalar(2.8)).add(V(0, 2.6, 0)), GWV(tOven + 0.5).lerp(WELLTOP, 0.3).add(V(0, 1.4, 0)), 46);
KK(tFuse + 0.2, GW1.clone().add(PERP.clone().multiplyScalar(4.2)).add(DIRW.clone().multiplyScalar(-2.2)).add(V(0, 1.6, 0)), drumAtStart().add(V(0, 0.3, 0)), 38, { ease: true });
KK(tBOOM - 0.1, V(-20, 6, 30), V(0, 5, 0), 46);
KK(tBOOM + 1.2, V(-22, 7, 32), V(0, 9, 0), 46);
KK(tColumn + 0.6, V(-18, 5, 26), V(0, 14, 0), 44, { ease: true });
// the brass tools; on to the second well
KK(tBrass + 0.5, W1.clone().add(V(4, 3, 6)), W1.clone().add(V(0, 1.6, 0)), 40, { ease: true });
KK(tBrass + 2.0, W1.clone().add(V(4.4, 3.0, 5.6)), W1.clone().add(V(0, 1.5, 0)), 40);
KK(tSecond + 0.8, V(-4, 4, 22), V(16, 5, 15), 46, { slerp: true });
// that evening, by the wagons
// time passes: tilt up to the sky at the second well, come down at the camp (the move happens against open sky)
KK(tEvening - 0.1, V(-3, 5, 23), V(4, 30, 10), 48);
KK(tEvening + 0.25, GUSW.clone().lerp(HALEW, 0.5).add(V(6.5, 2.0, 1.5)).add(V(0, 0.5, 0)), GUSW.clone().lerp(HALEW, 0.5).add(V(6.5, 2.0, 1.5)).add(V(-10, 40, -1)), 48);
KK(tEvening + 0.85, GUSW.clone().lerp(HALEW, 0.5).add(V(6.5, 2.0, 1.5)), GUSW.clone().lerp(HALEW, 0.5).add(V(0, 1.0, 0)), 42, { ease: true });
KK(L0('d10') + 0.2, GUSW.clone().lerp(HALEW, 0.5).add(V(4.6, 1.6, 1.4)), GUSW.clone().lerp(HALEW, 0.5).add(V(0, 1.05, 0)), 38, { ease: true });
KK(L0('d12') + 0.2, HALEW.clone().add(V(2.6, 1.6, 2.4)), HALEW.clone().add(V(0, 1.15, 0)), 34, { ease: true });
KK(L1('d12') + 0.15, HALEW.clone().add(V(4.2, 1.9, 1.8)), GUSW.clone().lerp(HALEW, 0.5).add(V(0, 1.0, 0)), 38);
// "this part is real": tilt up to the sky at the camp, come down (sepia) at the 1913 well
KK(tReal + 0.45, HALEW.clone().add(V(4.2, 2.2, 1.8)), HALEW.clone().add(V(-3.8, 42, -0.2)), 48);
KK(tReal + 0.8, V(-6, 8, 22), V(-4, 48, 12), 48);
// this part is real
KK(tReal + 1.45, V(-6, 7, 22), V(0, 4, 0), 44, { ease: true });
KK(tShooters + 0.4, g(-0.6, 9.4, 1.5), g(-0.6, 4.4, 1.15), 38, { ease: true });
KK(tMyron + 1.6, g(-2.4, 9.8, 1.3), g(-3.6, 6.4, 0.95), 36, { slerp: true });
KK(tFamous + 0.55, g(8, 11.5, 6.0), g(26, 12, 2.4), 42);   // over the pipeline, not through it
KK(tFamous + 1.45, g(22.4, 8.6, 1.1), g(26, 12, 1.6), 40, { slerp: true });
KK(tCallK + 0.2, g(20.2, 7.6, 1.55), g(26, 12, 1.55), 38);
// up into the fire's smoke ... and down out of Kuwait's smoke (SMOKE_IN..SMOKE_OUT covers the 200 m move)
KK(SMOKE_IN, g(21.4, 8.6, 1.7), g(26, 12, 1.5), 36, { ease: true });
KK(SMOKE_OUT - 0.1, g(KUWAIT.x - 67, KUWAIT.z + 6, 4.2), g(KUWAIT.x - 56, KUWAIT.z + 1.2, 2.2), 42, { ease: true });
KK(tAdair + 1.2, g(KUWAIT.x - 64.5, KUWAIT.z + 4.2, 1.9), g(KUWAIT.x - 57.5, KUWAIT.z + 1.6, 1.25), 40, { ease: true });
KK(tKuwait + 0.6, g(KUWAIT.x - 63.6, KUWAIT.z + 0.2, 1.8), g(KUWAIT.x - 56.5, KUWAIT.z + 2.4, 1.35), 42);
KK(tLaughed + 0.4, g(KUWAIT.x - 63.6, KUWAIT.z + 5.0, 2.0), g(KUWAIT.x - 57.5, KUWAIT.z + 1.8, 1.35), 40);
KK(tFirst + 0.3, g(KUWAIT.x - 65, KUWAIT.z + 6.5, 3.0), g(KUWAIT.x - 56, KUWAIT.z + 0.8, 1.8), 42);
KK(DUR, g(KUWAIT.x - 72, KUWAIT.z + 9.5, 8.0), g(KUWAIT.x - 50, KUWAIT.z - 3, 3.6), 48);
function drumAtStart() { return GW1.clone().add(DIRW.clone().multiplyScalar(-POLE_LEN + 0.2)).add(V(0, 0.4, 0)); }
KEYS.sort((a, b) => a.t - b.t);
// ================================================================ per-frame state
const PEOPLE = []; const outC = document.createElement('canvas'); outC.width = W; outC.height = H; const o2 = outC.getContext('2d');
function pickAct(s, t) { let i = 0; while (i + 1 < s.acts.length && s.acts[i + 1][0] <= t) i++; const [ta, act, expr] = s.acts[i], prev = i > 0 ? s.acts[i - 1] : null;
  return { act, expr, lf: Math.max(0, Math.round((t - ta) * FPS)), from: prev ? { act: prev[1], expr: prev[2] } : undefined, k: prev ? cl((t - ta) / 0.25) : 1 }; }
const val = (v, t) => typeof v === 'function' ? v(t) : v;
function setState(t) {
  const f = Math.round(t * FPS); const TH = window.THUMB;
  const s = TH && TH.sky ? skyState([[0, TH.sky, 1]], t) : skyState(SKYK, t); applySky(s, t);
  const c = applyCam(camera, t); if (window.DBGCAM) { const d = window.DBGCAM; camera.position.set(...d.p); camera.fov = d.f || 40; camera.lookAt(...d.g); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); c.g = V(...d.g); }
  const night = within(t, tNight - 0.4, tWater - 0.6) || within(t, tAllNight - 0.4, tDawn + 0.8) ? 1 : 0;
  // --- world state by era
  const hook = t < tCandle + 0.6;
  GRP.candle.visible = within(t, tCandle - 1.2, t1913 - 0.3);
  const fireOn = hook || within(t, tGoesUp - 0.1, tBOOM);
  SCORCH.visible = hook || t >= tGoesUp;
  if (hook) D1.visible = false; else if (t < tGoesUp) { D1.visible = true; charDerrick(D1, t, 1e9, 1); } else charDerrick(D1, t, tGoesUp, tMatch + 2.2 - tGoesUp);
  if (t < tTwo - 0.2 || within(t, tFamous - 0.5, SMOKE_OUT)) { D2.visible = !within(t, tFamous - 0.5, SMOKE_OUT); if (D2.visible) charDerrick(D2, t, 1e9, 1); } else charDerrick(D2, t, tTwo - 0.2, 4);
  // --- crane + cap
  let sw = CRANE_SW + 1.25, lift = 0.62, drop = 6.5, tip = 0;
  if (t >= tBig - 0.5) { const u = ramp(t, tBig - 0.5, tLower + 1.0); sw = CRANE_SW + lerp(1.25, 0.55, u); lift = lerp(0.62, 0.45, u); }
  if (t >= tSwings - 0.3) { const u = ramp(t, tSwings - 0.3, tWorks); sw = CRANE_SW + lerp(0.55, 0, u); lift = lerp(0.45, 0.2, u); drop = lerp(6.5, 2.6, ramp(t, tSwings + 0.6, tChokes)); }
  if (t >= tTips) tip = ramp(t, tTips, tTips + 1.3);
  const tipP = setCrane(sw, lift, drop, tip);
  let capP = tipP.clone().add(V(0, -drop - 4.7, 0)), capR = [0, 0, 0];
  if (within(t, tChokes - 0.2, tBang)) capP = V(W1.x, Math.max(W1.y + 0.3, capP.y), W1.z);
  if (t >= tBang) { const a = t - tBang, u = Math.min(1, a / 1.7); capP = V(W1.x + 15 * u, W1.y + 0.3 + 24 * u - 24 * u * u, W1.z - 9 * u); capR = [a * 3.1 * (1 - u * 0.6), 0, a * 2.3 * (1 - u * 0.6)]; if (u >= 1) capR = [1.2, 0, 2.0]; }
  const recap = within(t, tReal - 0.2, SMOKE_IN + 0.3); CAP.visible = !recap; CRANEG.visible = !recap;
  CAP.position.copy(capP); CAP.rotation.set(...capR); CABLE.visible = t < tBang; if (CABLE.visible) { const top = tipP, bot = capP.clone().add(V(0, 4.7, 0)); CABLE.position.copy(top).lerp(bot, 0.5); CABLE.scale.set(1, Math.max(0.1, top.distanceTo(bot)), 1); }
  CAP_M.emissiveIntensity = within(t, tGlow - 0.3, tBang + 2) ? 2.6 * ramp(t, tGlow - 0.3, tNowhere + 0.5) * (t > tBang ? 1 - ramp(t, tBang, tBang + 3) : 1) : 0;
  PIPE_M.emissiveIntensity = within(t, tRedHot - 0.4, tStep1 + 1) ? 2.2 * ramp(t, tRedHot - 0.4, tRedHot + 0.6) * (1 - ramp(t, tCool + 0.4, tStep1)) : 0;
  // --- fires
  fxBegin();
  let k = fireOn ? k1(t) : 0, sq = 0; if (within(t, tChokes - 0.2, tBang)) { sq = ramp(t, tChokes - 0.2, tChokes + 0.4); k = 1 - 0.6 * sq; } if (within(t, tBang, tBang + 0.8)) k = 1.4 - 0.4 * ramp(t, tBang, tBang + 0.8);
  const lightK = night ? 260 : 40;
  const flLift = within(t, tBlink - 0.3, tPouring + 2.5) ? 5.5 * Math.min(ramp(t, tBlink - 0.3, tBlink + 0.3), 1 - ramp(t, tPouring + 1.6, tPouring + 2.5)) : 0; F1.base.copy(WELLTOP).add(V(0, flLift, 0));
  F1.set(t, k, { sq, lightK, hot: 1 }); if (k > 0.02) F1.puffs(t, Math.min(1, k), { from: hook ? -1e9 : tGoesUp - 0.1, to: tBOOM });
  const k2 = within(t, tTwo - 0.4, tEvening - 0.2) ? ramp(t, tTwo - 0.4, tTwo + 0.6) : within(t, tFamous - 0.5, SMOKE_OUT) ? 1 : 0; F2.set(t, k2, { lightK: night ? 200 : 30 }); if (k2 > 0.02) F2.puffs(t, k2, { from: within(t, tFamous - 0.5, SMOKE_OUT) ? tFamous - 8 : tTwo - 0.4 });
  FCANDLE.set(t, GRP.candle.visible ? 1 : 0, {});
  // the explainer candle: flame + glowing reaction layer; shoved off the wick
  const xOn = within(t, tKnows - 0.3, tBreath + 0.3); let xk = xOn ? 1 : 0; const shove = ramp(t, tShoved - 0.3, tShoved + 0.6); FX.base.copy(XFLAME_AT).add(V(-0.05 * shove, 0.32 * shove, 0)); if (shove > 0.6) xk = Math.max(0, 1 - (shove - 0.6) * 4); FX.set(t, xk, {});
  setLayer(xOn, FX.base, ramp(t, tLayer - 0.2, tLayer + 0.6) * (1 - ramp(t, tShoved, tShoved + 0.5)));
  if (within(t, tPush - 0.2, tShoved + 0.8)) emit(STEAM, t, { rate: 18, life: 0.7, src: () => XFLAME_AT.clone().add(V(-0.8, 0.12, 0.45)), vel: [1.2, 0.05, -0.6], grow: [0.04, 0.22], alpha: 0.5, color: [0.92, 0.95, 1], wind: [0, 0, 0], jitter: 0.08, from: tPush - 0.2, to: tShoved + 0.4, seed: 5 });
  // gushers, gas, steam, oil runs, Kuwait
  GUSH.set(t, within(t, tBlast - 0.2, tGoesUp + 0.5) ? ramp(t, tBlast - 0.2, tBlast + 0.5) : 0);
  if (within(t, tBlast, tGoesUp + 0.6)) emit(DROPS, t, { rate: 30, life: 2.2, src: () => V(W1.x, W1.y + 22, W1.z), vel: [0, 2, 0], grow: [0.5, 0.9], alpha: 0.9, color: [0.08, 0.05, 0.03], wind: [0, 0, 0], jitter: 6, from: tBlast, to: tGoesUp + 0.3, seed: 12, gravity: 9 });
  if (within(t, tSpark - 0.1, tGoesUp + 0.3)) emit(EMBER, t, { rate: 40, life: 0.5, src: () => V(W1.x + 1, W1.y + 1.5, W1.z), vel: [0, 3, 0], grow: [0.4, 0.1], alpha: 1, color: [1.8, 1.2, 0.4], jitter: 4, from: tSpark - 0.1, to: tSpark + 0.3, seed: 13 });
  SPURT.set(t, within(t, tMoreOil - 0.3, tMoreOil + 2.6) ? Math.min(ramp(t, tMoreOil - 0.3, tMoreOil + 0.3), 1 - ramp(t, tMoreOil + 1.6, tMoreOil + 2.6)) : 0);
  setTorpedo(within(t, tJob - 0.3, tCrack + 0.1), 8 * ramp(t, tJob, tCrack));
  const gas = within(t, tBOOM + 0.05, tSecond + 1.2) ? ramp(t, tBOOM + 0.05, tBOOM + 0.6) * (1 - ramp(t, tBrass + 1.0, tSecond + 0.8)) : flLift > 0.5 ? 0.22 * flLift / 5.5 : 0; GAS.set(t, gas);
  HOSES.forEach(h => h.set(t, HOSE_WIN(t) && fireOn, 1));
  if (within(t, tCool - 0.3, tStep1 + 1.5) || within(t, tAllNight, tDawn)) emit(STEAM, t, { rate: 10, life: 3, src: () => WELLTOP.clone().add(V(0, -0.6, 0)), vel: [0, 3.5, 0], grow: [1, 6], alpha: 0.6, color: [0.95, 0.95, 0.97], wind: [1.2, 0, 0.4], jitter: 1, seed: 21 });
  OR1.set(t, t >= tDownhill ? ramp(t, tDownhill - 0.2, tTwo) : 0, within(t, tDownhill - 0.2, tAllNight + 1) ? 1 : 0);
  OR2.set(t, t >= tTwo ? 0.75 * ramp(t, tTwo, tTanks + 2) : 0, within(t, tTwo, tAllNight + 1) ? 1 : 0);
  const kw = within(t, tAdair - 1.5, DUR + 1) ? 1 : 0; KWF.forEach((F, i) => { F.set(t, kw, { lightK: 30 }); if (kw) F.puffs(t, 1, { from: tAdair - 12, dark: 0.05, wind: [3.5, 0, 1.2] }); });
  // the pole + drum, the fuse sparks, the blast
  const gp = (() => { for (const sp of ACT) if ((sp.who === 'guswet') && within(t, sp.t0, sp.t1)) return V(...val(sp.p, t)); return null; })();
  const poleOn = (hook && t < tLit + 0.6) || within(t, tHangs, tBOOM); let hands = gp ? gp.clone().add(V(0, 1.1, 0)) : GW1.clone().add(V(0, 1.1, 0));
  if (within(t, tRuns - 0.1, tBOOM) || (hook && t > tLit)) hands = GW1.clone().add(V(0, 0.25, 0));   // he drops the pole and runs
  setPole(poleOn, hands, WELLTOP, Math.sin(t * 2.3) * 0.15 * (within(t, tSwingsDrum, tFuse) ? 3 : 1));
  const dw = drumWorld(); if ((hook && within(t, tLit - 0.2, tCandle)) || within(t, tFuse - 0.1, tBOOM)) emit(EMBER, t, { rate: 30, life: 0.6, src: () => dw.clone().add(V(0, 0.4, 0)), vel: [0, 1.8, 0], grow: [0.18, 0.05], alpha: 1, color: [2, 1.3, 0.5], jitter: 1.4, seed: 31 });
  const flash = blast(t, tBOOM, V(W1.x, W1.y + 2.0, W1.z));
  setShock(t, tSplit - 0.1, WELLTOP.clone().add(V(0, 1, 0)), 1.8);
  setTri(t, tThree + 0.6, within(t, tThree, tEarth + 0.4));
  // soaking water
  if (within(t, tSoaks, tSoaks + 1.2)) emit(DROPS, t, { rate: 40, life: 0.8, src: () => GW0.clone().add(V(0, 2.2, 0)), vel: [0, -1, 0], grow: [0.12, 0.18], alpha: 0.85, color: [0.6, 0.78, 0.95], wind: [0, 0, 0], jitter: 0.8, from: tSoaks, to: tSoaks + 0.8, seed: 41, gravity: 9 });
  fxEnd();
  if (TH && TH.realFire) { const R = TH.realFire; F1.g.visible = false; F2.g.visible = false; RFIRE.set(true, V(...R.at), R.w, R.h, { t: R.t ?? t, wind: R.wind ?? 0.6, seed: R.seed, mode: R.mode || 0 }); if (F1.light) F1.light.intensity = R.light ?? 60; } else RFIRE.set(false);
  if (TH && TH.noSmoke) SMOKE.mesh.visible = false;
  // --- characters
  for (const o of PEOPLE) scene.remove(o); PEOPLE.length = 0;
  setFaceLight(night ? 'night' : 'golden', 0, s.sun.clone()); setCharTint(new THREE.Color(night ? '#c8b0a8' : '#ffffff'));
  const LIST = TH ? (TH.hideAll ? [] : ACT).concat((TH.people || []).map(q => ({ t0: -1, t1: 1e9, acts: [[0, q.act || 'idle', q.expr || 'neutral']], ...q }))) : ACT;
  for (const sp of LIST) { if (!within(t, sp.t0, sp.t1) || (sp.on && !sp.on(t))) continue; const p = val(sp.p, t), p2 = val(sp.p, t + 1 / FPS), A_ = pickAct(sp, t);
    const ln = val(sp.line, t); const line = ln && within(t, L0(ln), L1(ln)) ? ln : null;
    const pp = { who: sp.who, p, ...A_, talk: !!line, vis: line ? visOf(line, t) : undefined, view: val(sp.view, t) ?? 'front', dir: sp.dir, gaze: val(sp.gaze, t), held: val(sp.held, t), heldL: val(sp.heldL, t), sit: sp.sit, lie: 0, pace: val(sp.pace, t), sweat: sp.sweat, seed: sp.who.length * 3.1 };
    const vel = new THREE.Vector3(p2[0] - p[0], 0, p2[2] - p[2]);
    let o; try { o = buildCharacter(pp, f, camera.position, vel.length() > 0.002 ? vel : null); } catch (e) { (window.CHAR_ERR = window.CHAR_ERR || []).push([t.toFixed(2), sp.who, pp.act, pp.expr, e.message]); try { o = buildCharacter({ ...pp, expr: 'neutral', from: undefined, k: 1 }, f, camera.position, null); } catch (e2) { continue; } }
    scene.add(o); PEOPLE.push(o); }
  updatePops(t);
  // --- light + post
  const tg = c.g; sun.position.copy(tg).add(s.sun.clone().multiplyScalar(300)); sun.target.position.copy(tg); const fd = camera.position.distanceTo(tg); const hs = Math.min(170, Math.max(30, fd * 0.9));
  Object.assign(sun.shadow.camera, { left: -hs, right: hs, top: hs, bottom: -hs }); sun.shadow.camera.updateProjectionMatrix();
  dof.uniforms.focus.value = fd; dof.uniforms.aper.value = fd < 30 ? 9 / Math.max(1.5, fd) : 0;
  const sep = within(t, tReal - 0.2, SMOKE_IN + 0.3) ? ramp(t, tReal - 0.2, tReal + 0.8) * (1 - ramp(t, SMOKE_IN - 0.15, SMOKE_IN + 0.3)) : 0;
  grade.uniforms.smoke.value = within(t, SMOKE_IN - 0.6, SMOKE_OUT + 0.6) ? ramp(t, SMOKE_IN - 0.4, SMOKE_IN) * (1 - ramp(t, SMOKE_OUT, SMOKE_OUT + 0.42)) : 0;
  grade.uniforms.flash.value = flash * 0.9; grade.uniforms.cool.value = night ? 0.18 : 0; grade.uniforms.warm.value = night ? 0.12 : 0.05; if (grade.uniforms.sepia) grade.uniforms.sepia.value = sep * 0.85;
  grade.uniforms.boil.value.set(Math.floor(t * 8) * 0.137 % 1, Math.floor(t * 8) * 0.291 % 1); grade.uniforms.time.value = t;
}
// ================================================================ captions + frame
const CHUNKS = (() => { const out = []; let cur = []; const flush = () => { if (cur.length) { out.push({ text: cur.map(w => w[0]).join(' '), t0: cur[0][1], t1: cur[cur.length - 1][2] }); cur = []; } };
  WORDS.forEach((w, i) => { if (cur.length && cur[0][3] !== w[3]) flush(); cur.push(w); const nx = WORDS[i + 1]; const gap = nx ? nx[1] - w[2] : 9; if (/[.,!?]$/.test(w[0]) || cur.length >= 3 || gap > 0.25 || (nx && nx[3] !== w[3])) flush(); }); flush();
  out.forEach((c, i) => { c.end = Math.min(i + 1 < out.length ? out[i + 1].t0 - 0.07 : c.t1 + 0.6, c.t1 + 0.6); }); return out; })();
function caption(t) { const c = CHUNKS.find(c => t >= c.t0 - 0.07 && t < c.end); if (!c) return; const y = H * 0.855;
  o2.save(); o2.font = '800 66px Nunito'; o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.lineJoin = 'round'; o2.shadowColor = 'rgba(0,0,0,0.45)'; o2.shadowBlur = 10; o2.shadowOffsetY = 4; o2.lineWidth = 10; o2.strokeStyle = '#111'; o2.strokeText(c.text, W / 2, y);
  o2.shadowColor = 'transparent'; o2.fillStyle = '#ffffff'; o2.fillText(c.text, W / 2, y); o2.restore(); }
window.renderFrame = function (f) { const t = f / FPS; setState(t);
  if (window.ONLYPEOPLE) { const keep = new Set(); PEOPLE.forEach(o => o.traverse(q => keep.add(q))); scene.traverse(o => { if ((o.isMesh || o.isLine || o.isPoints || o.isSprite) && !keep.has(o)) o.visible = false; });
    scene.background = new THREE.Color(0, 1, 0); scene.fog = null; grade.uniforms.crayon.value = 0; dof.uniforms.aper.value = 0; }
  composer.render(); o2.drawImage(renderer.domElement, 0, 0); if (window.ONLYPEOPLE) return outC.toDataURL('image/png');
  const vg = o2.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.0); vg.addColorStop(0, 'rgba(20,10,30,0)'); vg.addColorStop(1, 'rgba(20,10,30,0.2)'); o2.fillStyle = vg; o2.fillRect(0, 0, W, H);
  if (!window.NOCAP) caption(t); return outC.toDataURL(window.PNG ? 'image/png' : 'image/jpeg', 0.93); };
window.stateOnly = (t) => setState(t);
window.camPath = () => { const o = []; for (let f = 0; f < window.TOTAL; f += 3) { const c = camAt(f / FPS); o.push([+(f / FPS).toFixed(2), +c.p.x.toFixed(2), +c.p.y.toFixed(2), +c.p.z.toFixed(2), +c.g.x.toFixed(2), +c.g.y.toFixed(2), +c.g.z.toFixed(2)]); } return o; };
window.events = () => EV; window.glLost = () => renderer.getContext().isContextLost();
window.__dbg = { scene, camera, renderer, GRP, camAt, THREE, KW_WELLS, KUWAIT };
window.READY = true;
