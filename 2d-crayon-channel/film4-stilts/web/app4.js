// "The Town on Stilts" - 16:9 crayon-channel film. One continuous camera keyed to the narration. Desert world + RC cut-out cast.
import * as THREE from 'three';
import { W, H, renderer, scene, camera, sun, hemi } from '/web/world.js';
import { skyState, applySky } from '/web/sky.js';
import { composer, dof, grade, bloom, inkSetup } from '/web/post.js';
import { GRP, M, cx, halfW, ground, BED, HOUSES, ELDER_HOUSES, LADDERS, PALACE, GATE, PLATS, LIZARDS, STILT_H } from '/web/desert.js';
import { buildCharacter, setCharTint } from '/web/rc/rig.js';
import '/web/rc/desert_cast.js';
import { setFaceLight } from '/web/rc/faceLight.js';
import { setFlood, WATER, FLOOD, waterY, hideDebris } from '/web/flood.js';
import { Camel, Goat, Hen } from '/web/animals.js';
import { lightning, setStorm, setStreams } from '/web/storm.js';
import { CRUST, CRUST_AT, setDrops, PLANT, setPlant, setPalaceBuild, setSquare, squareTip, setRope, RAFT, setLanterns } from '/web/props4.js';
import { pop, updatePops } from '/web/pops.js';
import { K, KEYS, applyCam, camAt } from '/web/cam.js';
import { cl, ramp, sm, lerp, words } from '/web/motion.js';
import { Kit } from '/web/kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FPS = 30;
const WORDS = await (await fetch('/audio/words.json')).json(); const LIPS = await (await fetch('/audio/lips.json')).json();
const LINES = Object.fromEntries((await (await fetch('/audio/lines.json')).json()).map(l => [l.id, l]));
const DUR = Math.ceil((WORDS[WORDS.length - 1][2] + 3.2) * 10) / 10; window.TOTAL = Math.round(DUR * FPS);
const { T, TE } = words(WORDS); const L0 = id => LINES[id].t0, L1 = id => LINES[id].t1;
const EV = []; window.EVENTS = EV; const ev = (t, name, g = 1) => EV.push([+t.toFixed(3), name, g]);
const within = (t, a, b) => t >= a && t < b;
// ================================================================ word markers
const tOpen = 0, tStilts = T('on stilts,'), tDriest = T('driest desert'), tLegs = T('Every house stood'), tTenFeet = T('ten feet'), tDoorL = T('Every front door'),
  tGoats = T('Goats lived'), tChickens = T('Chickens lived'), tWell = T('Even the well'), tAfraid = T('like it was afraid'), tRained = T("It hadn't rained");
const tCaravan = T('And every caravan'), tFell = T('nearly fell off'), tPoint = T('Traders would stop'), tChildren = T('Children threw pebbles'), tWobble = T('would wobble.'),
  tWaved = T('The old-timers just waved,'), tBackUp = T('went back up their ladders.'), tRule = T('But the town had one rule,'), tCarved = T('carved right over the gate.'), tNever = T('Never build in the riverbed.');
const tWait = T('Wait. What river,'), tNoRiver = T('Because there was no river.'), tStrip = T('There was a long,'), tSmooth = T('smooth as a tabletop,'), tWinding = T('winding off toward'),
  tNoWater = T('No water.'), tPebbles = T('Just pebbles,'), tLizards = T('lizards,'), tBranches = T('a few dead branches'), tFlattest = T('It was the flattest'), tBoneDry = T('and bone dry');
const tYoung = T('The young people asked'), tSame = T('And the old-timers would only'), tClimb = T("Then they'd climb"), tPullUp = T('and pull them up');
const tMerchant = T('So when a rich merchant'), tLaughed = T('he laughed at the ladders,'), tBuiltPal = T('and built a palace'), tBuilders = T('He brought builders'), tStone = T('Camels loaded with stone.'),
  tCarpets = T('Carpets from three'), tPicked = T('He picked the flattest,'), tSquare = T('and drew a big square'), tMarble = T('Marble floors,'), tFount1 = T('a fountain,'), tStair = T('not a single stair.');
const tWorked = T('And it worked.'), tBeautiful = T('The palace was beautiful.'), tCool = T('Cool in the day,'), tSparkled = T('His fountain sparkled'), tTravelers = T('and travelers came'),
  tYear = T('Within a year,'), tFamilies = T('Young families.'), tShops = T('Shopkeepers.'), tGroceries = T('Anyone tired of carrying'), tBuiltH = T('They built houses around'), tFlat = T('flat on the sand,'), tDoors = T('and doors that opened');
const tWaving = T('Waving up at the old-timers,'), tHauling = T('hauling water up'), tWaveBack = T('The old-timers would wave back.'), tLookPast = T("And they'd look past"), tEvening = T('Every evening.'), tWaitingFor = T('Like they were waiting');
const tNight = T('Then one night,'), tFlicker = T('the tiniest flicker'), tNoSound = T('Not even a sound.'), tBlink = T('Just a little blink'), tDinner = T('The merchant is having dinner'), tNoLook = T("and doesn't even look up.");
const tPullsUp = T('And every old-timer quietly'), tOneByOne = T('One by one,'), tClick1 = T('Click.'), tClick2 = T('Click.', tClick1 + 0.1), tClick3 = T('Click.', tClick2 + 0.1),
  tRopes = T('Ropes pulled.'), tDoorsC = T('Doors closed.'), tNobody = T('Nobody shouts.'), tWholeLives = T("They've been waiting");
const tYouSee = T('You see, desert ground'), tSoak = T("rain can't soak in."), tYearsSun = T('Years of sun'), tPottery = T('like pottery.'), tSink = T("Water doesn't sink"), tBounces = T('It bounces off it.'),
  tPlant = T('Ever watered a bone-dry'), tSlides = T('It just slides across'), tPours = T('and pours straight out');
const tStorm = T('Now pour a whole mountain storm'), tRaces = T('every drop races down'), tRainFall = T('Rain falling on a hundred'), tDownhill = T('all of it running downhill,'), tStreams = T('gathering into streams,'),
  tGiant = T('then one giant wave.'), tHeading = T('And all of it heading'), tLowest = T('the lowest, flattest path'), tRiverbed2 = T('The riverbed.', tHeading), tNeverGone = T('The river was never gone.'), tWaitRain = T('It was just waiting for rain.');
const tMidnight = T('At midnight,'), tRumble = T('hears a rumble,'), tSitsUp = T('He sits up in bed.'), tTrembling = T('The fountain is trembling.'), tCup = T('A cup on the table'), tWalksOut = T('He walks out onto'),
  tStars = T('He steps out under'), tNoCloud = T('Not one cloud.'), tLouder = T('And yet the rumble'), tNoTurn = T("It doesn't turn.");
const tWall = T('And a wall of water'), tBend = T('comes around the bend.'), tBrown = T('Brown, roaring,'), tTaller = T('taller than his gate.'), tCarrying = T('Carrying trees,'), tTrain = T('like a train.'),
  tNoSlow = T("It doesn't slow down."), tAlways = T('It goes exactly where');
const tMorning = T('By morning,'), tGone = T('the palace is gone.'), tBuried = T('All of it buried'), tFloating = T('The merchant is floating past,'), tLeans = T('And an old-timer leans'),
  tThrows = T('He throws down a rope.'), tGrabs = T('The merchant grabs it.'), tUpComes = T('Up he comes,'), tLaughedAt = T('climbing the ladder he laughed at');
const tSameMorning = T('That same morning,'), tBlankets = T('Wrapped in blankets,'), tAlive = T('Every one of them is alive,'), tPulledUp = T('was pulled up a ladder'),
  tMonth = T('A month later,'), tSameMarble = T('Same marble floors.'), tOnStilts = T('On stilts, ten feet up,'), tFinished = T("And when it's finished,"), tCarver = T('he hires a stone carver'), tBelieve = T('Believe the old-timers.');
const tReal = T('And this part is real.'), tNames = T('the dry riverbeds have names.'), tArroyos = T('Arroyos.'), tWadis = T('Wadis.'), tWashes = T('Washes.'), tEmpty = T('They can sit empty'),
  tStormCant = T("And then a storm you can't"), tMinutes = T('fills them in minutes.'), tOften = T("It's often said"), tDrown = T('more people drown'), tNotDry = T("Because the desert isn't dry."), tJustW = T("It's just waiting.");
window.MARKERS = { tStilts, tCaravan, tWait, tYoung, tMerchant, tWorked, tWaving, tNight, tYouSee, tStorm, tMidnight, tWall, tMorning, tSameMorning, tMonth, tReal, DUR };
// ================================================================ places
const E = ELDER_HOUSES.main, R = ELDER_HOUSES.rescue, E2 = ELDER_HOUSES.west2, E3 = ELDER_HOUSES.east;
const ladderFoot = (H) => { const L = H.ladder, d = V(Math.sin(L.piv.rotation.y), 0, Math.cos(L.piv.rotation.y)); const p = L.piv.position.clone().add(d.multiplyScalar(1.2)); p.y = ground(p.x, p.z); return p; };
const ladderTop = (H) => H.ladder.piv.position.clone();
const outward = (H) => V(Math.sin(H.ladder.piv.rotation.y), 0, Math.cos(H.ladder.piv.rotation.y));
const A = v => Array.isArray(v) ? v : v.toArray();
const at = (x, z, dy = 0) => [x, ground(x, z) + dy, z];
const off = (c, dist, az, el) => V(c.x + dist * Math.cos(el) * Math.sin(az), c.y + dist * Math.sin(el), c.z + dist * Math.cos(el) * Math.cos(az));
const shot = (t, c, dist, az, el, fov = 40, o = {}) => K(t, A(off(c, dist, az, el)), A(c), fov, o);
const EF = ladderFoot(E), ET = ladderTop(E), EO = outward(E), EP = E.porch(), RF = ladderFoot(R), RT = ladderTop(R), RO = outward(R), RP = R.porch();
const GATEP = V(GATE.x, GATE.y, GATE.z), GSTONE = V(GATE.x - 1.12, GATE.y + 5.95, GATE.z);
const PAL = V(PALACE.x, BED, PALACE.z), PFOUNT = PALACE.fountain.clone(), PTABLE = PALACE.table.clone(), PBED = PALACE.bed.clone();
const goatP = PLATS.goat.g.position.clone(), henP = PLATS.hens.g.position.clone(), wellP = PLATS.well.g.position.clone();
const azTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
// ================================================================ sky / mood keys
const SKYK = [[0, 'deep', 1], [tWaveBack + 1.0, 'eve', 3.5], [tNight - 0.4, 'night2', 2.2], [tYouSee + 0.6, 'deep', 1.2], [tStorm + 0.2, 'storm', 1.6], [tWaitRain - 0.5, 'night2', 1.6], [tMorning + 0.6, 'dawn2', 1.6], [tSameMorning, 'morning', 1.5], [tMonth, 'deep', 1.2], [tReal + 1.5, 'eve', 3]];
// ================================================================ flood schedule (front z, level, crest)
const zBend = -190, zPal = PALACE.z - PALACE.D / 2 - 2;
function floodAt(t) {
  if (t < tWall - 0.6) return null;
  if (t < tMorning) { const u = cl((t - (tWall - 0.6)) / (tAlways + 1.6 - (tWall - 0.6))); const front = lerp(zBend, zPal + 30, u); return [front, 3.0, 5.0]; }
  if (t < tSameMorning) { const u = cl((t - tMorning) / 4); return [400, lerp(2.6, 1.7, u), 2.0]; }
  return null;
}
// ================================================================ animals
const camels = [new Camel('pack'), new Camel('pack'), new Camel('pack'), new Camel('stone'), new Camel('stone'), new Camel('none', M.gold)];
const goats = [new Goat(), new Goat(M.goatD), new Goat()], hens = [new Hen(), new Hen(M.henY), new Hen(), new Hen(M.henY)];
const ROAD = (x) => [x, ground(x, GATE.z + 1.6), GATE.z + 1.6];
// caravan: three camels walk in from the west, through the gate, stop inside town
const CAR = [0, 1, 2].map(i => ({ i, start: -150 - i * 7, stop: GATE.x + 13 - i * 6.5 }));
const carX = (c, t) => { const t0 = tCaravan - 6.5, t1 = tPoint - 0.5, u = cl((t - t0) / (t1 - t0)); return lerp(c.start, c.stop, sm(u)); };
// ================================================================ cast schedules
const ACT = [];
/** spec: {who, t0, t1, p: [x,y,z] | t=>[x,y,z], acts: [[t, act, expr], ...], line, gaze, view, dir, held, heldL, sit, lie: t=>0..1, pace, basket} */
const person = (s) => ACT.push(s);
const visOf = (line, t) => { const L = LIPS[line]; if (!L) return 'M'; const i = Math.round((t - L.t0) * L.fps); const v = L.v[i], o = L.o[i] ?? 0; if (!v || o < 0.22) return 'M'; return v === 'A' ? 'A' : v === 'O' || v === 'U' ? 'O' : v === 'M' ? 'M' : 'E'; };
// --- opening: town folk on porches and on the sand
for (const [H, who, k] of [[E2, 'elder3', 0], [E3, 'elder2', 1], [HOUSES[3], 'bgB', 2], [HOUSES[12], 'bgC', 3], [HOUSES[20], 'elder4', 4], [HOUSES[28], 'bgA', 5]]) {
  const p = H.porch(0.6 - k * 0.2, 0); person({ who, t0: 0, t1: tCaravan - 2, p: A(p), acts: [[0, k % 2 ? 'idle' : 'stand', k % 3 ? 'happy' : 'neutral']], gaze: 'cam' });
}
// the elder climbs his ladder for "Every front door had a ladder" (shown from the sand)
const climb = (H, ta, tb) => (t) => { const u = sm(cl((t - ta) / (tb - ta))), f = ladderFoot(H), top = ladderTop(H); top.add(outward(H).multiplyScalar(-0.25)); const p = f.clone().lerp(top, u); return A(p); };
person({ who: 'elder', t0: tDoorL - 1.2, t1: tGoats - 0.2, p: climb(E, tDoorL - 0.6, tGoats - 0.6), acts: [[0, 'climb', 'neutral']], view: 'back', dir: 1 });
// a woman carries a jar up the well staircase
const wellStairs = (t) => { const g = PLATS.well.g; g.updateMatrixWorld(true); const u = sm(cl((t - (tWell - 0.6)) / (tAfraid + 1.0 - tWell))); const lp = V(0, 0.15 + u * 2.15, 4.75 - u * 2.95); return A(lp.applyMatrix4(g.matrixWorld)); };
person({ who: 'bgD', t0: tWell - 1, t1: tRained + 1.5, p: wellStairs, acts: [[0, 'walk', 'happy'], [tAfraid + 1.0, 'stand', 'happy']], held: 'jar', view: 'auto' });
// caravan traders on camels (sitting on the saddle), laughing; the lead trader points and speaks d01
for (const [k, who] of [[0, 'trader'], [1, 'trader2'], [2, 'trader3']]) person({ who, t0: tCaravan - 6.5, t1: tWaved + 0.5, p: (t) => { const c = camels[k]; return A(c.seat().add(V(0, -0.5, 0))); }, sit: true,
  acts: k === 0 ? [[0, 'idle', 'happy'], [tCaravan, 'laugh', 'grin'], [tPoint - 0.2, 'point', 'grin'], [L0('d01') - 0.1, 'talk', 'grin'], [L1('d01') + 0.1, 'laugh', 'grin']] : [[0, 'idle', 'happy'], [tCaravan + 0.2 * k, 'laugh', 'grin']],
  line: k === 0 ? 'd01' : null, gaze: k === 0 ? A(E3.porch()) : 'cam', view: 'front', pointUp: false });
// kids throwing pebbles at the stilts of the first house inside the gate
const KH = HOUSES.reduce((b, h) => (!b || Math.hypot(h.x - GATE.x, h.z - GATE.z) < Math.hypot(b.x - GATE.x, b.z - GATE.z)) ? h : b, null);
const KHF = KH.front(-2.0); const KHB = V(KH.x, 0, KH.z);
for (const [k, who] of [[0, 'kid1'], [1, 'kid2']]) { const kp = KHB.clone().add(V(-1.5 + k * 2.3, 0, 7.0 + k * 0.6)); person({ who, t0: tChildren - 1.2, t1: tWaved + 2, p: at(kp.x, kp.z), acts: [[0, 'idle', 'grin'], [tChildren + 0.3 * k, 'throw', 'grin'], [tWobble - 0.3 + 0.2 * k, 'throw', 'grin'], [tWobble + 0.4, 'laugh', 'grin']], gaze: A(KHB.clone().add(V(0, 1, 0))), view: 'front' }); }
// elders wave and go back up (E2 porch waves; E elder climbs)
person({ who: 'elder4', t0: tChildren - 0.5, t1: tRule + 1, p: (t) => t < tBackUp ? A(ladderFoot(KH).add(outward(KH).multiplyScalar(0.45))) : t < tBackUp + 1.7 ? climb(KH, tBackUp, tBackUp + 1.7)(t) : A(KH.porch(0.3, 0)), acts: [[0, 'idle', 'neutral'], [tWaved - 0.2, 'wave', 'happy'], [tBackUp, 'climb', 'neutral'], [tBackUp + 1.7, 'wave', 'happy']], view: (t) => within(t, tBackUp, tBackUp + 1.7) ? 'back' : 'front', gaze: 'cam' });
// --- the young people ask (on the sand under E's porch), the elder answers, then climbs and pulls the ladder up
const EY = EF.clone().add(EO.clone().multiplyScalar(2.0)).add(V(EO.z * 1.1, 0, -EO.x * 1.1)), EK = EF.clone().add(EO.clone().multiplyScalar(2.9)).add(V(EO.z * 2.0, 0, -EO.x * 2.0));
person({ who: 'youth', t0: tYoung - 2, t1: tPullUp + 3, p: at(EY.x, EY.z), acts: [[0, 'idle', 'neutral'], [L0('d02') - 0.1, 'talk', 'worried'], [L1('d02') + 0.1, 'idle', 'neutral'], [tPullUp, 'shrug', 'worried']], line: 'd02', gaze: A(EF.clone().add(V(0, 1.3, 0))) });
person({ who: 'kid1', t0: tYoung - 2, t1: tPullUp + 3, p: at(EK.x, EK.z), acts: [[0, 'idle', 'happy'], [tPullUp, 'lookSide', 'surprised']], gaze: A(EF.clone().add(V(0, 1.3, 0))) });
person({ who: 'elder', t0: tYoung - 2, t1: tMerchant + 6, p: (t) => t < tClimb ? A(EF.clone().add(EO.clone().multiplyScalar(0.4))) : t < tPullUp - 0.1 ? climb(E, tClimb, tPullUp - 0.2)(t) : A(EP.clone().add(EO.clone().multiplyScalar(-0.4))),
  acts: [[0, 'idle', 'smug'], [L0('d03') - 0.1, 'talk', 'smug'], [L1('d03') + 0.1, 'idle', 'smug'], [tClimb, 'climb', 'neutral'], [tPullUp - 0.1, 'haul', 'smug'], [tPullUp + 1.6, 'stand', 'smug'], [tLaughed - 0.2, 'cross', 'neutral']],
  line: 'd03', gaze: (t) => t < tClimb ? A(EY.clone().add(V(0, 1.2, 0))) : 'cam', view: (t) => within(t, tClimb, tPullUp - 0.1) ? 'back' : 'front' });
// --- the merchant: arrives on a gold camel through the gate, laughs at the ladders, draws the square, proclaims in his palace
const MER_A = V(-22, 0, 15.2), MER_B = V(-5.0, 0, 12.8), MER_HEAD = Math.atan2(MER_B.z - MER_A.z, MER_B.x - MER_A.x);
const MER_IN = (t) => { const u = sm(cl((t - (tMerchant - 2.2)) / (tLaughed - 0.3 - (tMerchant - 2.2)))); const x = lerp(MER_A.x, MER_B.x, u), z = lerp(MER_A.z, MER_B.z, u); return [x, ground(x, z), z]; };
const merU = (t) => 0.07 * cl((t - tSquare) / (tMarble - 1.3 - tSquare)), sqU = (t) => t < tMarble - 1.3 ? merU(t) : 1;   // he draws the first stretch; the crane-up hides the rest
person({ who: 'merchant', t0: tMerchant - 2.5, t1: tBuilders + 0.2, p: (t) => A(camels[5].seat().add(V(0, -0.5, 0))), sit: true, acts: [[0, 'idle', 'proud'], [tLaughed - 0.2, 'laugh', 'grin'], [tBuiltPal + 0.3, 'point', 'smug']], gaze: (t) => t < tBuiltPal ? A(ET) : A(PAL.clone().add(V(0, 1, 0))), view: (t) => within(t, tBuiltPal + 0.3, tBuilders - 0.3) ? 'back' : 'front' });
person({ who: 'merchant', t0: tPicked - 1.0, t1: tStair + 0.3, p: (t) => { const q = squareTip(merU(t)); return [q.x, BED, q.z]; }, acts: [[0, 'idle', 'smug'], [tSquare - 0.2, 'draw', 'smug']], held: 'stick', view: 'auto', pace: 1.2 });
person({ who: 'merchant', t0: tStair + 0.3, t1: tWorked + 1.0, p: A(PFOUNT.clone().add(V(0, 0.12, 3.4))), acts: [[0, 'present', 'proud'], [L0('d04') - 0.1, 'talk', 'grin'], [L0('d04') + 1.9, 'present', 'grin'], [L1('d04') - 0.6, 'flex', 'proud']], line: 'd04', gaze: 'cam', held: 'stick' });
// builders + stone camels walking down into the bed (camels 3,4) during "He brought builders"
for (const [k, who] of [[0, 'builder'], [1, 'builder2']]) person({ who, t0: tBuilders - 0.8, t1: tSquare + 0.5, p: (t) => { const u = cl((t - (tBuilders - 0.8)) / 6); const x = lerp(-8 - k * 2, PALACE.x - 8, u), z = lerp(20 + k * 1.5, PALACE.z + 6 + k, u); return [x, Math.max(BED, ground(x, z)), z]; }, acts: [[0, 'walk', 'happy']], view: 'auto', held: k ? 'hammer' : null });
// travelers admiring the fountain; families in the new town; the cheeky shopkeeper; elders hauling water
person({ who: 'trader2', t0: tTravelers - 0.5, t1: tYear + 0.5, p: A(PFOUNT.clone().add(V(-3.2, 0.12, 2.6))), acts: [[0, 'cheer', 'surprised']], gaze: A(PFOUNT.clone().add(V(0, 1.6, 0))) });
person({ who: 'bgB', t0: tTravelers - 0.5, t1: tYear + 0.5, p: A(PFOUNT.clone().add(V(3.0, 0.12, 2.9))), acts: [[0, 'present', 'happy']], gaze: A(PFOUNT.clone().add(V(0, 1.6, 0))) });
const NT = (dx, dz) => { const z = PALACE.z + dz, x = cx(z) + dx; return [x, BED, z]; };
person({ who: 'mom', t0: tYear - 0.5, t1: tWaving - 1, p: NT(-10, 20), acts: [[0, 'wave', 'happy']], gaze: 'cam' });
person({ who: 'dad', t0: tYear - 0.5, t1: tWaving - 1, p: NT(-8.8, 20.4), acts: [[0, 'idle', 'happy']], gaze: 'cam' });
person({ who: 'kid2', t0: tYear - 0.5, t1: tWaving - 1, p: NT(-9.4, 21.6), acts: [[0, 'bounce', 'grin']], gaze: 'cam' });
const GH = HOUSES.filter(h => h.ladder && h.x < 0).reduce((b, h) => (!b || Math.hypot(h.x + 11, h.z - 27) < Math.hypot(b.x + 11, b.z - 27)) ? h : b, null);
person({ who: 'shopkeep', t0: tShops - 0.5, t1: tGroceries + 1, p: NT(-14, 18), acts: [[0, 'present', 'happy']], gaze: 'cam' });
person({ who: 'bgA', t0: tGroceries - 0.6, t1: tBuiltH + 0.5, p: (t) => climb(GH, tGroceries - 0.2, tBuiltH + 3)(t), acts: [[0, 'tiredWalk', 'tired']], basket: true, view: 'back', dir: 1 });
person({ who: 'elder', t0: tWaving - 1.5, t1: tLookPast + 0.2, p: (t) => t < tHauling ? A(EF.clone().add(EO.clone().multiplyScalar(0.3))) : climb(E, tHauling, tWaveBack - 0.3)(t), acts: [[0, 'idle', 'neutral'], [tHauling, 'climb', 'tired'], [tWaveBack - 0.3, 'wave', 'happy']], held: 'jar', view: (t) => within(t, tHauling, tWaveBack - 0.3) ? 'back' : 'front', gaze: 'cam' });
const CK = EF.clone().add(EO.clone().multiplyScalar(5.0)).add(V(EO.z * 1.5, 0, -EO.x * 1.5));
person({ who: 'cheeky', t0: tWaving - 1.5, t1: tLookPast + 0.2, p: [CK.x, Math.max(BED, ground(CK.x, CK.z)), CK.z], acts: [[0, 'wave', 'grin'], [L0('d05') - 0.1, 'talk', 'grin'], [L1('d05') + 0.1, 'wave', 'grin']], line: 'd05', gaze: A(ET.clone().add(V(0, 0.6, 0))) });
// evening: elders on porches looking north up the riverbed
for (const [H, who] of [[E, 'elder'], [E2, 'elder3'], [E3, 'elder2'], [R, 'elder4']]) person({ who, t0: tLookPast - 0.2, t1: tNight + 0.5, p: A(H.porch(0.3, 0)), acts: [[0, 'stand', 'neutral'], [tWaitingFor, 'backwalk', 'neutral']], gaze: [cx(-400), 20, -400], view: 'front' });
// the night: merchant dines on the terrace; the elders pull up their ladders; an elder at the window watches the flicker
person({ who: 'merchant', t0: tDinner - 1.0, t1: tPullsUp + 0.5, p: A(PTABLE.clone().add(V(0, -0.5, -1.0))), sit: true, acts: [[0, 'eat', 'happy']], held: 'grapes', gaze: A(PTABLE.clone().add(V(0, 0.2, 0))) });
person({ who: 'elder', t0: tFlicker - 1.5, t1: tDinner - 0.3, p: A(EP.clone()), acts: [[0, 'stand', 'neutral'], [tFlicker + 0.3, 'nod', 'neutral']], gaze: [cx(-1200), 200, -1200], view: 'front' });
person({ who: 'elder', t0: tPullsUp - 1, t1: tYouSee + 0.3, p: A(EP.clone().add(EO.clone().multiplyScalar(0.6))), acts: [[0, 'haul', 'neutral'], [tOneByOne + 0.8, 'stand', 'smug'], [tWholeLives, 'stand', 'closed']], gaze: [cx(-1200), 200, -1200], view: 'front' });
person({ who: 'elder2', t0: tPullsUp - 1, t1: tYouSee + 0.3, p: A(E3.porch(0.2, 0)), acts: [[0, 'haul', 'neutral'], [tRopes + 0.6, 'stand', 'neutral']], gaze: [cx(-1200), 200, -1200] });
// the house plant on the elder's porch (explainer)
const SDv = V(EO.z, 0, -EO.x), PLANT_P = ET.clone().add(SDv.clone().multiplyScalar(-1.5)).add(V(0, 1.02, 0));   // the pot sits on the porch rail: a clean side view
person({ who: 'elder', t0: tPlant - 1.0, t1: tStorm + 0.2, p: A(ET.clone().add(SDv.clone().multiplyScalar(-2.5)).add(EO.clone().multiplyScalar(-0.7))), acts: [[0, 'present', 'neutral']], gaze: A(PLANT_P.clone().add(V(0, 0.3, 0))) });
// midnight: the merchant in bed -> sits up -> walks out onto the marble floor -> looks up -> turns to the wave (shock)
const MB = PBED.clone().add(V(0.3, 0.3, 0));
person({ who: 'merchant', t0: tMidnight - 0.8, t1: tWalksOut, p: A(MB), lie: (t) => 0.3 * (1 - sm(cl((t - tSitsUp) / 0.5))), sit: true, acts: [[0, 'idle', 'closed'], [tRumble + 0.3, 'idle', 'surprised'], [tSitsUp + 0.1, 'idle', 'worried']], gaze: A(PFOUNT) });
const WS = V(16.2, BED + 0.12, -4.6), MPATH = [V(MB.x, BED + 0.12, MB.z), V(17.0, BED + 0.12, -0.9), WS];   // out through the north arcade onto the riverbed
const MWALK = (t) => { const u = sm(cl((t - tWalksOut) / (tStars + 0.4 - tWalksOut))); const Ls = MPATH.slice(1).map((q, i) => q.distanceTo(MPATH[i])), tot = Ls.reduce((a, b) => a + b); let d = u * tot, i = 0; while (i < Ls.length - 1 && d > Ls[i]) { d -= Ls[i]; i++; } return MPATH[i].clone().lerp(MPATH[i + 1], Ls[i] ? d / Ls[i] : 0); };
person({ who: 'merchant', t0: tWalksOut, t1: tAlways + 0.9, p: (t) => A(MWALK(t)),
  acts: [[0, 'walk', 'worried'], [tStars + 0.5, 'lookSide', 'worried'], [tNoCloud, 'shrug', 'worried'], [tWall + 0.4, 'idle', 'shock'], [tTaller, 'idle', 'shock']], gaze: (t) => t < tWall ? [PALACE.x + 4, 40, PALACE.z - 10] : [cx(-150), 3, -150], view: 'auto', pace: 1.2 });
person({ who: 'elder', t0: tTrain - 0.5, t1: tMorning + 0.3, p: A(EP.clone().add(EO.clone().multiplyScalar(0.6))), acts: [[0, 'stand', 'neutral']], gaze: [cx(-40), 2, -40], view: 'front' });
// morning: the merchant floats past on his door; the elder leans over the railing ("Need a hand?"), throws a rope; the merchant climbs
const rafX = (t) => lerp(cx(RF.z) + (RF.x - cx(RF.z)) * 0.55, RF.x - 1.3, sm(cl((t - tGrabs) / (tUpComes - tGrabs)))),   // hauled in on the rope to the ladder foot
  rafZ = (t) => lerp(RF.z - 26, RF.z, sm(cl((t - (tFloating - 1.0)) / (tGrabs + 0.3 - (tFloating - 1.0)))));
const rafY = (t) => (waterY(rafX(t), rafZ(t), t) ?? BED + 1.7) + 0.06;
person({ who: 'merchant', t0: tFloating - 1.0, t1: tUpComes, p: (t) => [rafX(t), rafY(t) + 0.12, rafZ(t)], sit: true, acts: [[0, 'slump', 'sad'], [tLeans + 0.5, 'idle', 'worried'], [tThrows + 0.6, 'push', 'worried']], gaze: A(RP.clone().add(V(0, 1.3, 0))), sweat: true });
person({ who: 'merchant', t0: tUpComes, t1: tSameMorning + 0.5, p: climb(R, tUpComes, tLaughedAt + 1.4), acts: [[0, 'climb', 'sad']], view: 'back', dir: 1, sweat: true });
person({ who: 'elder2', t0: tFloating - 1.0, t1: tSameMorning + 0.5, p: A(RP.clone().add(RO.clone().multiplyScalar(0.55))), acts: [[0, 'stand', 'smug'], [tLeans, 'lean', 'smug'], [L0('d06') - 0.1, 'talk', 'smug'], [L1('d06') + 0.1, 'lean', 'smug'], [tThrows, 'throw', 'smug'], [tGrabs + 0.4, 'haul', 'smug']], line: 'd06', gaze: (t) => [rafX(t), rafY(t) + 1, rafZ(t)], held: (t) => t < tThrows + 0.5 ? 'rope' : null });
// the same morning: families on the porches wrapped in blankets, drinking tea
for (const [H, list] of [[E, ['blkA', 'blkK', 'blkB']], [E2, ['blkC', 'blkB']], [R, ['blkM', 'blkA', 'blkC']], [E3, ['blkB', 'blkK', 'blkA']]]) list.forEach((who, k) => person({ who, t0: tSameMorning - 0.3, t1: tMonth + 0.3, p: A(H.porch(-1.2 + k * 1.1, -0.2 + (k % 2) * 0.3)), sit: true, acts: [[0, k % 2 ? 'tired' : 'eat', k === 0 ? 'happy' : 'tired']], held: 'cup', gaze: 'cam' }));
for (const [H, who] of [[E, 'elder'], [E2, 'elder3'], [R, 'elder2'], [E3, 'elder4']]) person({ who, t0: tSameMorning - 0.3, t1: tMonth + 0.3, p: A(H.porch(1.6, 0.5)), acts: [[0, 'proud', 'smug']], gaze: 'cam' });
// a month later: the merchant on his stilted palace; the stone carver at the gate
person({ who: 'merchant', t0: tMonth - 0.3, t1: tFinished + 0.5, p: A(PALACE.p2.clone().add(V(-6.6, STILT_H + 0.25, 0))), acts: [[0, 'proud', 'smug'], [tOnStilts, 'present', 'happy']], gaze: 'cam' });
const CARV = V(GATE.x - 1.7, GATE.y + 3.4, GATE.z + 2.5);
person({ who: 'carver', t0: tCarver - 1.0, t1: tReal + 1.0, p: A(CARV), acts: [[0, 'type', 'neutral'], [tBelieve - 0.2, 'present', 'proud']], held: 'hammer', heldL: 'chisel', gaze: A(GSTONE.clone().add(V(0, -1.0, 0))), view: 'front' });
person({ who: 'merchant', t0: tCarver - 1.0, t1: tReal + 1.0, p: at(GATE.x - 4.0, GATE.z - 1.6), acts: [[0, 'idle', 'neutral'], [tBelieve, 'nod', 'happy']], gaze: A(GSTONE) });
person({ who: 'elder', t0: tCarver - 1.0, t1: tReal + 1.0, p: at(GATE.x - 4.2, GATE.z + 0.4), acts: [[0, 'idle', 'smug'], [tBelieve + 0.3, 'wink', 'smug']], gaze: A(GSTONE) });
// bits of the palace sticking out of the morning flood; the carver's scaffold
const FLOT = new THREE.Group(); scene.add(FLOT); FLOT.visible = false; const FL_D = new THREE.Group(), FL_B = new THREE.Group(), FL_C = new THREE.Group(); FLOT.add(FL_D, FL_B, FL_C);
{ const k1 = new Kit(); k1.lathe([[0, 0], [2.0, 0], [1.8, 1.0], [1.2, 1.7], [0.4, 2.1], [0, 2.2]], M.marbleR, 0, 0, 0, 22); k1.build(FL_D);
  const k2 = new Kit(); k2.lathe([[0, 0], [1.1, 0], [1.2, 0.3], [1.05, 0.34], [0, 0.18]], M.marble, 0, 0, 0, 22); k2.build(FL_B);
  const k3 = new Kit(); k3.box(2.0, 0.05, 1.3, M.cloth[0], 0, 0, 0, [0, 0, 0], 0.01); k3.box(1.6, 0.06, 0.9, M.cloth[3], 0, 0.01, 0, [0, 0, 0], 0.01); k3.build(FL_C); }
const SCAF = new THREE.Group(); scene.add(SCAF); SCAF.visible = false;
{ const k = new Kit(), c = CARV, gy0 = GATE.y; k.box(1.5, 0.1, 1.3, M.plank || M.wood, c.x, c.y - 0.05, c.z, [0, 0, 0], 0.02);
  for (const dx of [-0.65, 0.65]) for (const dz of [-0.55, 0.55]) k.box(0.1, c.y - gy0, 0.1, M.wood, c.x + dx, (c.y + gy0) / 2, c.z + dz, [0, 0, 0], 0.02);
  for (const dz of [-0.55, 0.55]) k.box(0.06, 0.06, Math.hypot(1.3, c.y - gy0), M.wood, c.x - 0.65, (c.y + gy0) / 2, c.z + dz * 0, [Math.atan2(c.y - gy0, 1.3) * (dz > 0 ? 1 : -1), 0, 0], 0.01);
  k.build(SCAF); }
// ================================================================ events (SFX)
ev(tStilts - 0.2, 'whoosh', 0.5); ev(tTenFeet, 'pop', 0.6); ev(tGoats + 0.3, 'goat', 0.8); ev(tChickens + 0.3, 'hen', 0.8); ev(tRained, 'tick', 0.5);
ev(tCaravan - 4, 'camels', 0.6); ev(tCaravan + 0.2, 'laugh', 0.9); ev(tChildren + 0.5, 'pebble', 0.7); ev(tChildren + 0.8, 'pebble', 0.6); ev(tWobble - 0.1, 'pebble', 0.7); ev(tCarved, 'chisel', 0.4); ev(tNever, 'sting', 0.6);
ev(tPullUp, 'ladder', 0.8); ev(tMerchant, 'fanfare', 0.7); ev(tLaughed, 'laugh', 0.8); ev(tStone, 'camels', 0.5); ev(tSquare, 'scrape', 0.6); ev(tMarble, 'build', 0.8); ev(tFount1, 'splash', 0.6); ev(tStair, 'ding', 0.5);
ev(tSparkled, 'sparkle', 0.7); ev(tYear, 'whoosh', 0.5); ev(tFlicker + 0.1, 'flicker', 0.4); ev(tBlink + 0.2, 'flicker', 0.4); ev(tClick1, 'click', 1); ev(tClick2, 'click', 1); ev(tClick3, 'click', 1); ev(tDoorsC, 'door', 0.7);
ev(tBounces, 'drip', 0.7); ev(tSlides, 'pour', 0.7); ev(tStorm, 'thunder', 0.9); ev(tRainFall, 'rain', 0.8); ev(tGiant, 'rumble', 0.8); ev(tRumble, 'rumble', 0.7); ev(tCup, 'rattle', 0.8); ev(tWall, 'roar', 1); ev(tTrain, 'roar', 0.8);
ev(tMorning, 'birds', 0.6); ev(tLeans, 'creak', 0.5); ev(tThrows + 0.3, 'whoosh', 0.6); ev(tGrabs, 'splash', 0.6); ev(tSameMorning, 'birds', 0.5); ev(tMonth, 'whoosh', 0.6); ev(tCarver + 0.5, 'chisel', 0.7); ev(tBelieve, 'sting', 0.7);
ev(tArroyos, 'pop', 0.7); ev(tWadis, 'pop', 0.7); ev(tWashes, 'pop', 0.7); ev(tStormCant + 0.6, 'flicker', 0.5); ev(tMinutes, 'roar', 0.5); ev(DUR - 2.4, 'title', 0.8);
// pops (comic words)
pop({ t: tTenFeet, text: '10 FT!', pos: ET.clone().add(V(EO.x * 1.6, -1.6, EO.z * 1.6)), size: 0.9, life: 1.2 });
pop({ t: tRained + 0.3, text: '11 YEARS', pos: V(-50, 10, -33), size: 2.6, life: 1.8 });
pop({ t: tCaravan + 0.4, text: 'HA HA HA!', pos: (t) => camels[0].seat().add(V(0, 1.6, 0)), size: 0.9, life: 1.4 });
const CLK = LADDERS.filter(L => L !== E.ladder).map(L => [L, L.piv.position.distanceTo(V(-9, 3.2, -2))]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(a => a[0]).sort((a, b) => b.piv.position.z - a.piv.position.z);   // three ladders in shot lock on the three clicks
[tClick1, tClick2, tClick3].forEach((tc, k) => pop({ t: tc, text: 'CLICK', pos: () => CLK[k].piv.position.clone().add(V(0, 1.3, 0)), size: 0.8 }));
pop({ t: tRumble + 0.2, text: 'RUMBLE...', pos: PFOUNT.clone().add(V(-1, 3.4, 0)), size: 0.9, life: 1.6, fill: '#c8a07a', fill2: '#7a4a2a' });
pop({ t: tArroyos, text: 'ARROYO', pos: V(cx(-90), 4, -90), size: 1.6, life: 0.7 }); pop({ t: tWadis, text: 'WADI', pos: V(cx(-40) - 40, 6, -40), size: 1.6, life: 0.5 }); pop({ t: tWashes, text: 'WASH', pos: V(cx(30) + 45, 6, 30), size: 1.6, life: 1.2 });
// ================================================================ camera (keys land on the words that name the subject)
const TOWN = V(cx(8), 2, 8);
const gy = (x, z, dy = 0) => V(x, ground(x, z) + dy, z);   // a point dy above the real ground
// opening: a slow push from a wide of the stilt town (desert, mountains) into the elder's house on its legs
K(0, [16, 9.5, 36], [-9, 2.5, 4], 50);
K(tDriest + 0.4, [6, 6.0, 22], [-10, 2.4, 6], 48);
shot(tLegs + 0.2, EF.clone().add(V(0, 1.6, 0)), 9.0, azTo(EF, EF.clone().add(EO)) + 0.9, 0.06, 44);
shot(tTenFeet + 0.5, ET.clone().add(V(0, -1.2, 0)), 7.0, azTo(EF, EF.clone().add(EO)) + 0.6, 0.02, 44);
shot(tDoorL + 0.4, EF.clone().lerp(ET, 0.5), 6.2, azTo(EF, EF.clone().add(EO)) + 0.35, 0.12, 42, { ease: true });
K(tGoats - 0.3, [2, 6, -10], [-18, 2.5, -32], 46);   // up the open riverbed to the animal platforms on the bank
K(tGoats + 0.6, A(goatP.clone().add(V(7.5, 2.4, 3.5))), A(goatP.clone().add(V(0, 2.6, 0))), 42, { ease: true });
K(tChickens + 0.5, A(henP.clone().add(V(6.5, 2.0, 3.0))), A(henP.clone().add(V(0, 2.2, 0))), 40, { ease: true });
K(tWell + 0.2, A(wellP.clone().add(V(9, 3.0, 4.0))), A(wellP.clone().add(V(0, 1.6, 0))), 42);
K(tAfraid + 0.4, A(wellP.clone().add(V(7.5, 2.6, 2.5))), A(wellP.clone().add(V(0, 1.8, 0))), 40, { ease: true });
K(tRained + 0.4, [-26, 12, -50], [-62, 3, -20], 48);   // up over the north edge of town: open desert, no rain
K(tCaravan - 0.2, [-28, 10, -2], [-62, 2.5, 15], 46);
// the caravan arrives through the gate
K(tCaravan + 1.4, [-29, 4.2, 17.2], [-56, 2.6, 15.6], 44);   // on the road axis: the camels come through the arch
K(tFell + 0.2, [-30, 3.8, 24.5], A(V(carX(CAR[0], tFell) - 1, 2.8, 15.6)), 42);
{ const cmx = CAR[0].stop, cz = GATE.z + 1.6, ty = ground(cmx, cz) + 3.3;   // slow orbit around the laughing trader on his camel, the gate behind him
  K(L0('d01') + 0.2, [cmx + 5.2, ty - 0.1, cz + 5.6], [cmx, ty, cz], 38); K((L0('d01') + L1('d01')) / 2, [cmx + 6.4, ty - 0.2, cz + 2.8], [cmx, ty, cz], 36, { ease: true }); K(L1('d01') + 0.1, [cmx + 6.2, ty, cz - 0.6], [cmx, ty - 0.1, cz], 36); }
K(tChildren + 0.4, A(gy(KHB.x + 2.4, KHB.z + 12.5, 1.6)), A(gy(KHB.x, KHB.z + 2, 1.2)), 44, { ease: true });
{ const KF = ladderFoot(KH), KT = ladderTop(KH), KO = outward(KH), az = azTo(KF, KF.clone().add(KO));   // the old-timer waves from his ladder foot, then climbs back up as the camera rises
  shot(tWaved + 0.2, KF.clone().add(V(0, 1.1, 0)), 4.6, az + 0.35, 0.18, 42); }
K(tRule + 0.2, [GATE.x + 18, 16, GATE.z + 16], [GATE.x, 6, GATE.z], 46);
K(tRule + 1.2, [GATE.x - 14, 13, GATE.z + 10], A(GSTONE), 42);
K(tCarved - 0.3, A(V(GATE.x - 11, 6.4, GATE.z + 3.5)), A(GSTONE), 40);
K(tCarved + 0.2, A(V(GATE.x - 9.5, 5.6, GATE.z + 1.4)), A(GSTONE), 36, { ease: true });
K(tNever + 1.6, A(V(GATE.x - 8.6, 5.8, GATE.z + 0.6)), A(GSTONE), 34);
// "What river?" - rise over the town and look up the empty riverbed toward the mountains
K(tNoRiver + 0.3, A(V(GATE.x + 10, 28, GATE.z + 26)), A(V(cx(0), 0, 0)), 50);
K(tStrip + 0.6, A(V(cx(30) + 20, 30, 40)), A(V(cx(-60), 0, -60)), 50);
K(tWinding + 0.4, A(V(cx(-20) + 10, 26, -10)), A(V(cx(-300), 20, -300)), 50);
K(tNoWater + 0.2, A(V(cx(-34) + 5, 2.2, -26)), A(V(cx(-34), BED + 0.4, -36)), 44);
K(tPebbles + 0.2, A(V(cx(-34) + 4, 1.2, -30)), A(V(cx(-34) + 1, BED + 0.2, -36)), 40);
K(tLizards + 0.1, A(LIZARDS[0].position.clone().add(V(1.6, 0.9, 1.6))), A(LIZARDS[0].position), 36, { ease: true });
K(tBranches + 0.3, A(V(cx(-20) + 8, 2.6, -12)), A(V(cx(-28), BED + 0.3, -28)), 42);
K(tFlattest + 0.3, A(V(cx(-10) + 15, 7, 6)), A(V(cx(-60), 0, -60)), 46);
// the young people ask the elder (two-shot on the sand), the elder answers, climbs and pulls the ladder up
{ const EL = EF.clone().add(EO.clone().multiplyScalar(0.4)), MID = EL.clone().lerp(EY.clone().lerp(EK, 0.5), 0.5);   // real ground heights: the young ones stand down in the bed, north-east of the elder
  const hd = (v, dy) => gy(v.x, v.z, dy);
  K(tYoung + 0.3, A(hd(V(MID.x + 5.0, 0, MID.z + 4.2), 1.5)), A(hd(MID, 0.95)), 42, { ease: true });
  K(L1('d02') + 0.1, A(hd(V(EY.x + 3.0, 0, EY.z + 2.4), 1.45)), A(hd(EY.clone().lerp(EL, 0.3), 1.0)), 40);
  K(L0('d03') + 0.3, A(hd(V(EL.x + 2.5, 0, EL.z + 2.0), 1.35)), A(hd(EL, 1.1)), 36, { ease: true });
  K(L1('d03') + 0.1, A(hd(V(EL.x + 2.3, 0, EL.z + 2.2), 1.35)), A(hd(EL, 1.1)), 35);
  K(tPullUp + 0.6, A(hd(V(EF.x + 7.0, 0, EF.z - 3.0), 2.6)), A(EF.clone().lerp(ET, 0.75)), 42, { ease: true }); }
// the merchant rides in, laughs at the ladders, rides on toward the riverbed
{ const m1 = MER_IN(tMerchant + 0.4), m2 = MER_IN(tLaughed + 0.2);   // ride alongside the gold camel; he laughs at the ladders; points down at the riverbed
  K(tMerchant + 0.4, [m1[0] + 4.5, m1[1] + 3.0, m1[2] + 6.5], [m1[0], m1[1] + 2.9, m1[2]], 42);
  K(tLaughed + 0.2, [m2[0] + 5.0, m2[1] + 3.2, m2[2] + 5.2], [m2[0] - 0.3, m2[1] + 3.0, m2[2] - 0.2], 38, { ease: true }); }
K(tBuiltPal + 0.5, A(V(MER_B.x - 4.2, 4.6, MER_B.z + 3.6)), A(PAL.clone().add(V(-2, 1.0, 0))), 44);   // over his shoulder: he points at the middle of the riverbed
K(tBuiltPal + 1.6, [-3.5, 4.5, 18.5], [-4, 0.5, 15], 44);
K(tBuilders + 0.3, [5, 1.6, 27], [-6, 0, 21], 44);
K(tCarpets + 0.3, [7, 1.7, 26], [-1, -0.2, 18], 44);
{ const S0 = squareTip(0), S1 = squareTip(0.07), d = S1.clone().sub(S0).normalize(); let pp = V(d.z, 0, -d.x); if (pp.dot(S0.clone().sub(PAL)) < 0) pp.negate();   // he picks the spot; the stick draws; crane up = the whole square
  const at2 = (q, dist, h) => A(q.clone().add(pp.clone().multiplyScalar(dist)).add(V(0, h, 0)));
  K(tPicked + 0.4, at2(S0.clone().sub(d.clone().multiplyScalar(3)), 8.5, 2.6), A(S0.clone().add(V(0, 0.7, 0))), 44);
  const mq = (t) => squareTip(merU(t)); K(tSquare + 0.3, at2(mq(tSquare + 0.3).add(d.clone().multiplyScalar(0.8)), 4.6, 1.3), A(mq(tSquare + 0.3).add(d.clone().multiplyScalar(0.5)).add(V(0, 0.6, 0))), 40, { ease: true });
  K(tMarble - 1.4, at2(mq(tMarble - 1.4).add(d.clone().multiplyScalar(0.8)), 4.4, 1.3), A(mq(tMarble - 1.4).add(d.clone().multiplyScalar(0.5)).add(V(0, 0.6, 0))), 40); }
K(tMarble + 0.3, A(V(PALACE.x + 3, 13, PALACE.z + 23)), A(PAL.clone().add(V(0, 0.4, 0))), 46);
K(tStair + 0.4, A(V(PALACE.x + 18, 4.5, PALACE.z + 4)), A(PAL.clone().add(V(0, 0.5, 0))), 44, { ease: true });
K(L0('d04') + 0.3, A(PFOUNT.clone().add(V(1.5, 1.45, 6.5))), A(PFOUNT.clone().add(V(0, 1.25, 3.4))), 36, { ease: true });
K(L1('d04') + 0.1, A(PFOUNT.clone().add(V(-1.3, 1.5, 6.4))), A(PFOUNT.clone().add(V(0, 1.25, 3.4))), 36);
K(tWorked + 0.3, A(PFOUNT.clone().add(V(0, 4.6, 5.0))), A(PAL.clone().add(V(0, 2, -1))), 42);   // rise over the gilded gate
// the palace is beautiful; the fountain sparkles; travelers admire; the new town grows
K(tBeautiful + 0.4, A(V(PALACE.x + 16, 7.5, PALACE.z + 20)), A(PAL.clone().add(V(0, 2.0, -1))), 44);
K(tSparkled + 0.3, A(PFOUNT.clone().add(V(3.2, 2.2, 5.2))), A(PFOUNT.clone().add(V(0, 1.4, 0))), 38, { ease: true });
K(tTravelers + 1.2, A(PFOUNT.clone().add(V(-4.5, 1.7, 3.0))), A(PFOUNT.clone().add(V(0.5, 1.0, 1.5))), 40);
K(tYear + 0.6, A(V(PALACE.x + 22, 18, PALACE.z + 42)), A(V(PALACE.x, BED, PALACE.z + 6)), 48);
K(tFamilies + 0.2, [8.5, 0.7, 35.0], [4.9, -0.1, 28.2], 42, { ease: true });
K(tShops + 0.3, [4.2, 0.7, 33.6], [0.4, -0.1, 26.0], 42);
{ const GF = ladderFoot(GH), GT = ladderTop(GH); shot(tGroceries + 0.9, GF.clone().lerp(GT, 0.35), 7.0, azTo(GF, GF.clone().add(outward(GH))) + 0.25, 0.12, 44); }
K(tBuiltH + 0.5, [8.6, 14, 70], [9.6, 0, 32], 48);
K(tFlat + 0.5, [12, 5, 34], [7, -0.3, 45], 44);
K(tDoors + 0.3, [8.9, 0.7, 39.5], [7.3, -0.2, 44.6], 42, { ease: true });
K(tWaving - 1.0, [-2, 6, 26], [-6, 1.5, 9], 44);
// "Need a hand, Grandpa?" - the elder hauls water up the ladder; the cheeky shopkeeper calls up
{ const MIDc = CK.clone().lerp(EF, 0.5);   // the cheeky shopkeeper calls up; the elder hauls water up his ladder; then the long look north
  K(tWaving + 0.2, A(gy(MIDc.x + 4.2, MIDc.z - 6.4, 1.7)), A(gy(MIDc.x, MIDc.z, 1.4)), 44);
  K(L0('d05') + 0.2, A(gy(CK.x + 1.9, CK.z - 2.8, 1.45)), A(gy(CK.x, CK.z, 1.05)), 38, { ease: true });
  K(L1('d05') + 0.05, A(gy(CK.x + 1.85, CK.z - 2.7, 1.45)), A(gy(CK.x, CK.z, 1.05)), 38);
  K(tWaveBack + 0.4, A(gy(CK.x + 0.9, CK.z - 1.6, 1.3)), A(ET.clone().add(V(0, 0.9, 0))), 42); }
K(tLookPast + 0.3, [-8.9, 4.2, 12.4], [-24, -2, -200], 44);
K(tEvening + 0.2, [-8.8, 4.3, 12.8], [-24, 2, -220], 42);
K(tWaitingFor + 1.6, [-8.7, 4.4, 13.2], [-30, 10, -600], 40);
// night: the flicker behind the peaks; the merchant's dinner; ladders pulled up one by one
K(tFlicker + 0.3, [-8.7, 4.3, 14.0], [-32, 12, -1150], 40);
K(tBlink + 0.5, [-8.8, 4.3, 13.6], [-20, 16, -1150], 36);
K(tDinner + 0.3, [-2, 7.5, 14.5], A(PTABLE.clone().add(V(0, 0.2, -0.6))), 40);   // over the palace wall, down to the terrace
K(tDinner + 1.5, [12.5, 3.0, 16.5], A(PTABLE.clone().add(V(0, 0.2, -0.6))), 38, { ease: true });
K(tNoLook + 0.8, [14.5, 1.6, 15.5], A(PTABLE.clone().add(V(0, 0.2, -0.6))), 36);
K(tPullsUp + 0.4, A(EP.clone().add(V(EO.x * 7 + EO.z * 3, 2.8, EO.z * 7 - EO.x * 3))), A(EP.clone().add(V(EO.x * 1.5, 0.6, EO.z * 1.5))), 42);
{ const Cc = CLK.reduce((a, Lx) => a.add(Lx.piv.position), V(0, 0, 0)).multiplyScalar(1 / 3);   // frame the three ladders that click
  K(tOneByOne + 0.6, [Cc.x + 15, 9, Cc.z + 12], A(Cc.clone().add(V(0, -0.5, 0))), 44); K(tClick3 + 0.3, [Cc.x + 13, 8, Cc.z + 10], A(Cc.clone().add(V(0, -0.5, 0))), 42); }
K(tDoorsC + 0.4, A(EP.clone().add(EO.clone().multiplyScalar(5.5)).add(V(0, 1.6, 2.5))), A(EP.clone().add(V(0, 1.0, 0))), 42);
K(tWholeLives + 0.4, A(EP.clone().add(V(EO.x * 3.2, 1.5, EO.z * 3.2))), A(EP.clone().add(V(0, 1.25, 0))), 36, { ease: true });
// explainer: the baked crust (like pottery), drops bounce off; the dry house plant
K(tYouSee - 0.4, [-5, 6.5, 2], A(CRUST_AT), 46);
K(tYouSee + 0.9, A(CRUST_AT.clone().add(V(3.8, 2.8, 3.8))), A(CRUST_AT.clone().add(V(0, 0.1, 0))), 44, { ease: true });
K(tPottery + 0.3, A(CRUST_AT.clone().add(V(3.1, 1.2, 2.9))), A(CRUST_AT.clone().add(V(1.2, 0.2, 1.0))), 36, { ease: true });
K(tBounces + 0.3, A(CRUST_AT.clone().add(V(2.2, 1.0, 1.6))), A(CRUST_AT.clone().add(V(0, 0.3, 0))), 36);
K(tPlant + 0.5, A(PLANT_P.clone().add(EO.clone().multiplyScalar(2.5)).add(SDv.clone().multiplyScalar(-0.9)).add(V(0, 0.35, 0))), A(PLANT_P.clone().add(SDv.clone().multiplyScalar(-0.4)).add(V(0, 0.3, 0))), 38, { ease: true, slerp: true });
K(tPours + 0.9, A(PLANT_P.clone().add(EO.clone().multiplyScalar(2.2)).add(SDv.clone().multiplyScalar(-0.5)).add(V(0, 0.1, 0))), A(PLANT_P.clone().add(V(0, 0.15, 0))), 36);
// the mountain storm: streams gather into rivers, into one wave, down the canyon toward the town
K(tStorm - 0.3, [-3, 14, 22], [cx(-1100), 150, -1200], 44);   // rise off the porch looking north
K(tStorm + 1.2, [-6, 40, 40], [cx(-1100), 200, -1250], 16, { ease: true });   // long lens: the storm over the peaks
K(tRainFall + 0.4, [-4, 46, 40], [cx(-1000), 150, -1150], 18);
K(tStreams + 0.6, [-2, 48, 30], [cx(-850), 60, -900], 20);
K(tGiant + 0.4, [-2, 46, 20], [cx(-700), 10, -700], 22);
K(tLowest + 0.3, [20, 45, -30], [cx(-150), 0, -150], 40);
K(tRiverbed2 + 0.2, [cx(-60) + 30, 40, -30], [cx(10), 0, 10], 50);
K(tWaitRain + 1.0, A(V(PALACE.x + 14, 12, PALACE.z + 18)), A(PAL), 46);
// midnight in the palace: rumble, the merchant sits up, the fountain trembles, the cup rattles; out onto the marble under the stars
K(tRumble + 0.3, A(PBED.clone().add(V(0.45, 1.7, 4.4))), A(PBED.clone().add(V(0.3, 0.75, 0))), 40, { ease: true });
K(tSitsUp + 0.4, A(PBED.clone().add(V(0.45, 1.55, 3.4))), A(PBED.clone().add(V(0.3, 0.8, 0))), 38);
K(tTrembling + 0.3, A(PFOUNT.clone().add(V(3.2, 1.6, 4.0))), A(PFOUNT.clone().add(V(0, 0.8, 0))), 40);
K(tCup + 0.4, A(PALACE.cup.clone().add(V(0.9, 0.45, 1.1))), A(PALACE.cup.clone().add(V(0, 0.05, 0))), 30, { ease: true });
// he walks out (round the main hall to its east side), looks up at the stars, then north up the riverbed
K(tWalksOut + 0.6, [19.0, 1.4, 6.5], [17.3, 0.2, 1.2], 42, { slerp: true });
K(tStars - 1.3, [14.4, 1.4, 1.0], A(MWALK(tStars - 1.3).add(V(0, 0.9, 0))), 44);   // north-west of the bed, never through it
K(tStars + 0.6, [14.0, -0.45, -9.0], A(WS.clone().add(V(0.1, 1.7, 0.4))), 50);   // low, in front of him: the starry sky behind
K(tNoCloud + 0.4, [17.7, 0.4, -2.3], [12, 10, -40], 46);
K(tLouder + 0.5, [17.9, 0.6, -2.2], [cx(-170), 3, -170], 42, { ease: true });
K(tBend + 0.4, [17.8, 0.7, -2.2], [cx(-170), 3, -170], 40);
K(tTaller + 0.3, [18.0, 0.9, -2.0], [cx(-120), 3.5, -120], 32);
K(tCarrying - 0.6, [21.5, 3.0, -5.5], [cx(-100), 3, -100], 42);   // out past the north-east tower, then up
K(tCarrying + 0.5, [24, 10, 2], [cx(-80), 2, -80], 44);
K(tTrain + 0.2, [-12, 11, -8], [cx(-50), 2, -52], 46);
K(tNoTurn + 0.4, [-8.4, 4.6, 14.0], [cx(-40), 2, -40], 44);
K(tAlways + 1.2, [-8.0, 4.8, 14.5], A(PAL.clone().add(V(0, 1.5, 0))), 44);
// morning: where the palace stood (bits of it sticking out of the flood); the merchant floats past on his door; "Need a hand?"; rope; up the ladder
K(tGone + 0.3, [-7.0, 5.0, 15.5], A(PAL.clone().add(V(0, 0.5, 0))), 42, { ease: true });
K(tBuried + 0.5, [-3.5, 4.2, 20], A(PAL.clone().add(V(0, 0.3, 0))), 42);
K(tFloating + 0.6, [35, 2.6, 26], [rafX(tFloating + 0.6), BED + 2.0, rafZ(tFloating + 0.6)], 42);
K(tLeans + 0.3, [28, 4.0, 46], [33, 2.2, 37], 44);
K(L0('d06') + 0.1, [34.5, 3.6, 47.6], A(RP.clone().add(RO.clone().multiplyScalar(0.55)).add(V(0, 1.15, 0))), 38, { ease: true });
K(L1('d06') + 0.2, [34.3, 3.6, 47.8], A(RP.clone().add(RO.clone().multiplyScalar(0.55)).add(V(0, 1.15, 0))), 37);
K(tThrows + 0.4, [31.5, 5.0, 52], [33, 2.4, 41], 44);
K(tGrabs + 0.4, [30.5, 3.0, 50.5], [34, 1.6, 45.5], 42);
K(tUpComes + 0.5, A(RF.clone().add(V(RO.x * 5.2 + 3, 2.4, RO.z * 5.2 + 3.2))), A(RF.clone().lerp(RT, 0.45)), 42);
K(tLaughedAt + 1.2, A(RF.clone().add(V(RO.x * 5.0 + 2.6, 3.6, RO.z * 5.0 + 3))), A(RT.clone().add(V(0, 0.8, 0))), 42, { ease: true });
// the same morning: porches full of families in blankets with tea
K(tSameMorning + 0.4, [8, 6, 28], [-10, 3, 8], 46);   // the morning town from the bed: every porch full
K(tBlankets + 0.3, A(EP.clone().add(V(EO.x * 5.5, 1.6, EO.z * 5.5))), A(EP.clone().add(V(0, 0.8, 0))), 42, { ease: true });
K(tAlive - 0.6, [6, 6.5, 2], A(E3.porch().add(V(0, 0.7, 0))), 46);
K(tAlive + 0.4, A(E3.porch().add(V(-6.5, 3.4, 4.5))), A(E3.porch().add(V(0, 0.7, 0))), 44);
K(tPulledUp + 0.6, [cx(20) + 2, 10, 46], A(V(cx(10), 3.5, 10)), 48);
// a month later: the palace again, on stilts; the stone carver adds the new line
K(tMonth + 0.6, A(PALACE.p2.clone().add(V(16, 7, 16))), A(PALACE.p2.clone().add(V(0, 4, 0))), 44);
K(tOnStilts + 0.3, A(PALACE.p2.clone().add(V(14, 2.0, 12))), A(PALACE.p2.clone().add(V(0, 2.6, 0))), 44, { ease: true });
K(tFinished + 0.6, [10, 28, 45], [GATE.x, 4, GATE.z], 48);
K(tCarver + 0.4, [GATE.x - 13, 2.6, GATE.z + 3.5], [GATE.x - 2, 2.9, GATE.z + 0.8], 46);
K(tBelieve - 0.2, [GATE.x - 7.5, 4.9, GATE.z + 1.6], [GATE.x - 1.1, 4.95, GATE.z + 0.4], 38, { ease: true });
K(tBelieve + 1.6, [GATE.x - 7.2, 5.0, GATE.z + 1.4], [GATE.x - 1.1, 4.95, GATE.z + 0.4], 36);
// this part is real: rise over the valley, name the riverbeds, the storm you can't see, the final wide
K(tNames + 0.4, [GATE.x - 40, 60, GATE.z + 60], A(V(cx(-30), 0, -30)), 52);
K(tWashes + 0.8, [cx(-30) - 60, 120, 80], A(V(cx(-40), 0, -40)), 52);
K(tMinutes + 0.4, [cx(-30) - 30, 140, 40], [cx(-400), 40, -450], 52);
K(tNotDry + 0.4, [GATE.x - 30, 40, GATE.z + 50], A(TOWN), 50);
K(DUR, [GATE.x - 55, 55, GATE.z + 70], A(TOWN), 50);
KEYS.sort((a, b) => a.t - b.t);
window.PLACES = Object.fromEntries(Object.entries({ EF, ET, EO, EP, RF, RT, RO, RP, GSTONE, PAL, PFOUNT, PTABLE, PBED, goatP, henP, wellP, TOWN, CK, EY, EK, KHB, KHP: KH.porch(), E2P: E2.porch(), E3P: E3.porch(), PLANT_P, CRUST_AT, P2: PALACE.p2, CUP: PALACE.cup, GATEP, E2F: ladderFoot(E2) }).map(([k, v]) => [k, v.toArray().map(x => +x.toFixed(2))]));
// ================================================================ per-frame state
inkSetup(scene);
const PEOPLE = []; const outC = document.createElement('canvas'); outC.width = W; outC.height = H; const o2 = outC.getContext('2d');
function pickAct(s, t) { let i = 0; while (i + 1 < s.acts.length && s.acts[i + 1][0] <= t) i++; const [ta, act, expr] = s.acts[i], prev = i > 0 ? s.acts[i - 1] : null;
  return { act, expr, lf: Math.max(0, Math.round((t - ta) * FPS)), from: prev ? { act: prev[1], expr: prev[2] } : undefined, k: prev ? cl((t - ta) / 0.25) : 1 }; }
const val = (v, t) => typeof v === 'function' ? v(t) : v;
function setState(t) {
  const f = Math.round(t * FPS);
  const TH = window.THUMB; const s = TH && TH.sky ? skyState([[0, TH.sky, 1]], t) : skyState(SKYK, t); applySky(s, t);
  const c = applyCam(camera, t); if (window.DBGCAM) { const d = window.DBGCAM; camera.position.set(...d.p); camera.fov = d.f || 40; camera.lookAt(...d.g); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); c.g = new THREE.Vector3(...d.g); }
  // flood
  const F = TH && TH.flood !== undefined ? TH.flood : floodAt(t); if (F) setFlood(true, F[0], F[1], F[2], t); else setFlood(false, 0, 0, 0, t);
  // lightning (tiny flickers, the storm, the final unseen storm)
  const FL = [[tFlicker + 0.15, cx(-1200), -1250, 120, false], [tBlink + 0.25, cx(-1100) + 200, -1250, 90, false], [tStorm + 0.3, cx(-1100), -1300, 260, true], [tRaces + 0.2, cx(-1100) - 260, -1250, 240, true],
    [tRainFall + 0.9, cx(-1100) + 300, -1300, 260, true], [tStreams + 0.5, cx(-1050), -1250, 220, true], [tStormCant + 0.6, cx(-1200) + 150, -1300, 130, false]];
  const lk = lightning(t, FL, camera);
  setStorm(within(t, tStorm - 0.5, tRiverbed2 + 2), t); setStreams(within(t, tRainFall - 0.5, tRiverbed2 + 3), cl((t - (tRainFall - 0.2)) / (tGiant + 1.0 - (tRainFall - 0.2))));
  // ladders: down by day; the elder's goes up at "pull them up"; all go up one by one at night; back down in the morning
  for (let i = 0; i < LADDERS.length; i++) { const L = LADDERS[i]; let u = 0;
    if (L === E.ladder && within(t, tPullUp, tMerchant - 1)) u = sm(cl((t - tPullUp - 0.2) / 0.7));
    const tn = tPullsUp + 0.3 + (i % 17) * ((tDoorsC - tPullsUp) / 17); if (within(t, tPullsUp, tMorning + 1)) u = sm(cl((t - tn) / 0.6));
    const ck = CLK.indexOf(L); if (ck >= 0 && within(t, tPullsUp, tMorning + 1)) u = sm(cl((t - ([tClick1, tClick2, tClick3][ck] - 0.5)) / 0.5));
    if (L === R.ladder && within(t, tMorning, tSameMorning)) u = 1 - sm(cl((t - tLeans) / 0.8));
    L.set(u); }
  // the town's eras: palace build -> new town -> night -> gone (mud) -> stilted palace
  const palT = [tMarble - 0.1, tFount1 - 0.1, tStair - 0.6, tStair + 0.2];
  if (t < tMorning - 0.2) setPalaceBuild(t, palT); else GRP.palace.visible = false;
  setSquare(within(t, tSquare - 0.2, tMorning), sqU(t));
  GRP.newTown.visible = within(t, tYear - 0.3, tMorning - 0.2);
  GRP.mud.visible = within(t, tMorning - 0.2, tMonth - 0.3);
  GRP.palace2.visible = t >= tMonth - 0.3;
  GATE.stone2.visible = t >= tBelieve - 0.15; GATE.blank2.visible = false; if (GATE.stone2.visible) { const u = cl((t - (tBelieve - 0.15)) / 0.9); GATE.stone2.scale.x = Math.max(0.001, u); GATE.stone2.position.x = -2.1 * (1 - u); }
  // fountain water trembles; lanterns + window glow at night
  if (PALACE.fountainWater) PALACE.fountainWater.position.y = 0.58 + (within(t, tTrembling - 0.5, tWall) ? 0.02 * Math.sin(t * 60) : 0);
  const night = TH && TH.day ? 0 : within(t, tNight - 0.6, tMorning + 0.4) && !within(t, tYouSee + 0.6, tStorm - 0.2) ? 1 : 0; setLanterns(night * (t < tMorning - 0.2 ? 1 : 0)); M.winGlow.emissiveIntensity = night ? 1.8 : 0;
  // explainer props
  CRUST.visible = within(t, tYouSee - 0.6, tPlant); setDrops(within(t, tSink - 0.2, tPlant), t);
  setPlant(within(t, tPlant - 1.2, tStorm + 0.2), PLANT_P, cl((t - (tSlides - 0.6)) / (tPours + 1.2 - (tSlides - 0.6))), t);
  // lizards dart
  LIZARDS.forEach((l, i) => { l.rotation.y = i + 0.3 * Math.sin(t * 0.7 + i); });
  // animals
  camels.forEach((cm, i) => { if (i < 3) { const C = CAR[i], x = carX(C, t), mv = within(t, tCaravan - 6.5, tPoint - 0.5); cm.root.visible = within(t, tCaravan - 7, tWaved + 1); cm.place(x, ground(x, GATE.z + 1.6 + i * 0.3), GATE.z + 1.6 + i * 0.3, 0, mv ? t * 5.2 : null, within(t, tCaravan, tPoint) ? (t - tCaravan) : 0); }
    else if (i < 5) { const u = cl((t - (tBuilders - 0.5)) / 7), x0 = -6 - (i - 3) * 5, z0 = 23, x1 = PALACE.x - 10, z1 = PALACE.z + 10 + (i - 3) * 3, x = lerp(x0, x1, u), z = lerp(z0, z1, u); cm.root.visible = within(t, tBuilders - 1, tPicked - 0.3); cm.place(x, Math.max(BED, ground(x, z)), z, Math.atan2(z1 - z0, x1 - x0), u < 1 ? t * 4.8 : null); }
    else { const p = MER_IN(t); cm.root.visible = within(t, tMerchant - 2.5, tBuilders + 0.2); cm.place(p[0], p[1], p[2], MER_HEAD, within(t, tMerchant - 2.2, tLaughed - 0.3) ? t * 6.5 : null, within(t, tLaughed, tBuiltPal) ? t - tLaughed : 0); } });
  goats.forEach((g, i) => { const gp = goatP.clone(); g.root.visible = t < tCaravan + 1 || within(t, tSameMorning - 1, tMonth); g.place(gp.x + [-0.6, 0.5, 0.1][i], gp.y + 2.45, gp.z + [-0.5, 0.3, 0.8][i], [0.5, 2.6, -1.2][i], t, i); });
  hens.forEach((h, i) => { const hp = henP.clone(); h.root.visible = t < tCaravan + 1; h.place(hp.x + [-0.4, 0.3, 0.6, -0.2][i], hp.y + 2.05, hp.z + [0.6, 0.7, 0.2, 0.1][i], [1.2, 2.8, 0.3, 4.0][i], t, i); });
  FLOT.visible = within(t, tMorning - 0.2, tSameMorning); if (FLOT.visible) { const wy = (x, z) => waterY(x, z, t) ?? BED + 1.5;
    FL_D.position.set(PAL.x - 3, wy(PAL.x - 3, PAL.z - 2) - 1.1, PAL.z - 2); FL_D.rotation.set(0.15 * Math.sin(t * 0.9), 0.3, 0.55 + 0.05 * Math.sin(t * 1.3));
    FL_B.position.set(PFOUNT.x + 1, wy(PFOUNT.x + 1, PFOUNT.z) - 0.12, PFOUNT.z); FL_B.rotation.set(0.45 + 0.08 * Math.sin(t * 1.7), 0, 0.1 * Math.sin(t * 1.1));
    const cz = PAL.z + 4 + (t - tMorning) * 0.9, cxp = PAL.x + 3 + 0.8 * Math.sin(t * 0.4); FL_C.position.set(cxp, wy(cxp, cz) + 0.03, cz); FL_C.rotation.set(0.05 * Math.sin(t * 2.1), 0.4 + 0.15 * Math.sin(t * 0.5), 0.04 * Math.sin(t * 1.7)); }
  SCAF.visible = within(t, tCarver - 1.0, tReal + 1.5);
  RAFT.visible = within(t, tFloating - 1.0, tUpComes + 1); if (RAFT.visible) { RAFT.position.set(rafX(t), rafY(t), rafZ(Math.min(t, tUpComes))); RAFT.rotation.set(0.04 * Math.sin(t * 1.9), 0.4 + 0.1 * Math.sin(t * 0.7), 0.05 * Math.sin(t * 2.3)); }
  // rescue rope from the elder's hand to the merchant
  if (within(t, tThrows + 0.35, tUpComes + 0.2)) { const a = RP.clone().add(RO.clone().multiplyScalar(0.9)).add(V(0, 1.15, 0)), u = cl((t - tThrows - 0.35) / 0.4), b = V(rafX(t), rafY(t) + 0.9, rafZ(t)); setRope(true, a, a.clone().lerp(b, u), 0.6 * u); } else setRope(false);
  // characters
  for (const o of PEOPLE) scene.remove(o); PEOPLE.length = 0;
  setFaceLight(night ? 'night' : 'golden', 0, s.sun.clone()); setCharTint(new THREE.Color(night ? '#9aa8d8' : '#ffffff'));
  const LIST = TH ? (TH.hideAll ? [] : ACT).concat((TH.people || []).map(q => ({ t0: -1, t1: 1e9, acts: [[0, q.act || 'idle', q.expr || 'neutral']], ...q }))) : ACT;
  for (const sp of LIST) { if (!within(t, sp.t0, sp.t1)) continue; const p = val(sp.p, t), p2 = val(sp.p, t + 1 / FPS), A_ = pickAct(sp, t);
    const line = sp.line && within(t, L0(sp.line), L1(sp.line)) ? sp.line : null;
    const pp = { who: sp.who, p, ...A_, talk: !!line, vis: line ? visOf(line, t) : undefined, view: val(sp.view, t) ?? 'front', dir: sp.dir, gaze: val(sp.gaze, t), held: val(sp.held, t), heldL: val(sp.heldL, t), sit: sp.sit, lie: sp.lie ? sp.lie(t) : 0, pace: sp.pace, basket: sp.basket, sweat: sp.sweat, seed: sp.who.length * 3.1 };
    const vel = new THREE.Vector3(p2[0] - p[0], 0, p2[2] - p[2]);
    let o; try { o = buildCharacter(pp, f, camera.position, vel.length() > 0.002 ? vel : null); } catch (e) { (window.CHAR_ERR = window.CHAR_ERR || []).push([t.toFixed(2), sp.who, pp.act, pp.expr, pp.from && pp.from.expr, e.message]); try { o = buildCharacter({ ...pp, expr: 'neutral', from: undefined, k: 1 }, f, camera.position, null); } catch (e2) { continue; } } scene.add(o); PEOPLE.push(o); }
  updatePops(t);
  // light + post
  const tg = c.g; sun.position.copy(tg).add(s.sun.clone().multiplyScalar(300)); sun.target.position.copy(tg); const fd = camera.position.distanceTo(tg); const hs = Math.min(170, Math.max(30, fd * 0.9));
  Object.assign(sun.shadow.camera, { left: -hs, right: hs, top: hs, bottom: -hs }); sun.shadow.camera.updateProjectionMatrix();
  dof.uniforms.focus.value = fd; dof.uniforms.aper.value = fd < 30 ? 9 / Math.max(1.5, fd) : 0;
  grade.uniforms.flash.value = lk * 0.35 * (night || within(t, tStorm, tRiverbed2) ? 1 : 0.3); grade.uniforms.cool.value = night ? 0.35 : 0; grade.uniforms.warm.value = within(t, tLookPast, tNight) ? 0.15 : 0.04;
  grade.uniforms.boil.value.set(Math.floor(t * 8) * 0.137 % 1, Math.floor(t * 8) * 0.291 % 1); grade.uniforms.time.value = t;
}
// ================================================================ captions + frame
const CHUNKS = (() => { const out = []; let cur = []; const flush = () => { if (cur.length) { out.push({ text: cur.map(w => w[0]).join(' '), t0: cur[0][1], t1: cur[cur.length - 1][2] }); cur = []; } };
  WORDS.forEach((w, i) => { if (cur.length && cur[0][3] !== w[3]) flush(); cur.push(w); const nx = WORDS[i + 1]; const gap = nx ? nx[1] - w[2] : 9; if (/[.,!?]$/.test(w[0]) || cur.length >= 3 || gap > 0.25 || (nx && nx[3] !== w[3])) flush(); }); flush();
  out.forEach((c, i) => { c.end = Math.min(i + 1 < out.length ? out[i + 1].t0 - 0.07 : c.t1 + 0.6, c.t1 + 0.6); }); return out; })();
function caption(t) { const c = CHUNKS.find(c => t >= c.t0 - 0.07 && t < c.end); if (!c) return; const y = H * 0.855;
  o2.save(); o2.font = '800 66px Nunito'; o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.lineJoin = 'round'; o2.shadowColor = 'rgba(0,0,0,0.45)'; o2.shadowBlur = 10; o2.shadowOffsetY = 4; o2.lineWidth = 10; o2.strokeStyle = '#111'; o2.strokeText(c.text, W / 2, y);
  o2.shadowColor = 'transparent'; o2.fillStyle = '#ffffff'; o2.fillText(c.text, W / 2, y); o2.restore(); }
window.renderFrame = function (f) { const t = f / FPS; setState(t); composer.render(); o2.drawImage(renderer.domElement, 0, 0);
  const vg = o2.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.0); vg.addColorStop(0, 'rgba(20,10,30,0)'); vg.addColorStop(1, 'rgba(20,10,30,0.2)'); o2.fillStyle = vg; o2.fillRect(0, 0, W, H);
  if (!window.NOCAP) caption(t); return outC.toDataURL(window.PNG ? 'image/png' : 'image/jpeg', 0.93); };
window.stateOnly = (t) => setState(t);
window.camPath = () => { const o = []; for (let f = 0; f < window.TOTAL; f += 3) { const c = camAt(f / FPS); o.push([+(f / FPS).toFixed(2), +c.p.x.toFixed(2), +c.p.y.toFixed(2), +c.p.z.toFixed(2), +c.g.x.toFixed(2), +c.g.y.toFixed(2), +c.g.z.toFixed(2)]); } return o; };
window.events = () => EV; window.glLost = () => renderer.getContext().isContextLost();
window.__dbg = { scene, camera, renderer, GRP, PALACE, GATE, E, R, camAt, THREE };
window.READY = true;
