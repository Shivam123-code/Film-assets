// "He ripped out every traffic light" — 16:9 film. One continuous camera, keyed to the narration's words.
import * as THREE from 'three';
import { W, H, renderer, scene, camera, sun, hemi } from '/web/world.js';
import { skyState, applySky } from '/web/sky.js';
import { composer, dof, grade, bloom, inkSetup } from '/web/post.js';
import { GRP, AFTER, BEFORE, LAY, SPECIAL, MILLS, CLOUDS, MATS } from '/web/town.js';
import { LAMPS, POLES, SIGNS, RAILS, MARK, FURN, NIGHT, updateFountain, FOUNT, setPins, MODEL, ROOMS } from '/web/props.js';
import { Char2, setCam } from '/web/chars2.js';
import { Car, Bike, Scooter, makeStroller, makeCart, setVehLights } from '/web/veh2.js';
import { Sim, ringRoute, laneRoute, polyRoute, withStop, signals, RING, LN, BL } from '/web/traffic.js';
import { pop, updatePops, label, EXPL } from '/web/pops.js';
EXPL.segs.visible = EXPL.chips.visible = EXPL.block.visible = false; EXPL.segs.count = 0; EXPL.chips.count = 0;   // bridge-film explainer glows: unused here (they sat at the crossing centre as a glowing blob)
import { Puffs, emit } from '/web/fx.js';
import { K, KEYS, FRAMES, applyCam, camAt } from '/web/cam.js';
import { cl, ramp, sm, lerp, words, mono, walker } from '/web/motion.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
setCam(camera);
const FPS = 30; const WORDS = await (await fetch('/audio/words.json')).json(); const LIPS = await (await fetch('/audio/lips.json')).json(); const LINES = Object.fromEntries((await (await fetch('/audio/lines.json')).json()).map(l => [l.id, l]));
const DUR = Math.ceil((WORDS[WORDS.length - 1][2] + 2.6) * 10) / 10; window.TOTAL = Math.round(DUR * FPS);
const { T, TE } = words(WORDS); const L0 = id => LINES[id].t0, L1 = id => LINES[id].t1;
const EV = []; window.EVENTS = EV; const ev = (t, name, g = 1) => EV.push([+t.toFixed(3), name, g]);
// ================================================================ word times
const tRipped = T('ripped'), tLight0 = T('traffic light'), tBusiest = T('busiest crossing'), tClosed0 = T('closed his eyes'), tWalked0 = T('walked into'), tBackwards0 = T('backwards.'), tYouSee = T('You see,'), tEngineer = T('engineer.');
const tThatCrossing = T('And that crossing'), tLights1 = T('lights, signs,'), tSigns1 = T('signs, and'), tPainted = T('painted lanes.'), tEverything = T('It had everything.');
const tRed = T('Red lights,'), tGreen = T('green lights,'), tArrowsL = T('arrows for turning left,'), tArrowsR = T('arrows for turning right.'), tSlow = T('slow down,'), tYield = T('yield,'), tWatch = T('watch for the other');
const tWhite = T('White lines,'), tYellowL = T('yellow lines,'), tZebra = T('zebra stripes.'), tRailing = T('A railing'), tWander = T("wouldn't wander."), tBox = T('And a little box'), tBeeped = T('beeped'), tSafeX = T('safe to cross.');
const tCrashing = T('And people kept'), tFewWeeks = T('Every few weeks,'), tSameSound = T('the same sound.'), tBrakes = T('Brakes,'), tCrunch = T('a crunch,'), tSilence = T('then a long silence.');
const tCyclist = T('A cyclist clipped'), tTurningTruck = T('turning truck.'), tCarRear = T('A car rear-ending'), tYellowLight = T('at a yellow light.'), tPed = T('A pedestrian who'), tBeep2 = T('on the beep'), tMetDriver = T('met a driver'), tRacing = T('racing the red.');
const tTownDid = T('So the town did'), tMeetings = T('They held meetings.'), tMaps = T('They drew maps.'), tAskedMore = T('They asked for more.'), tExpected = T('Everyone expected'), tMoreLights = T('more lights.'), tMoreSigns = T('More signs.'), tBigger = T('Maybe a bigger railing.'), tCamera = T('Maybe a camera.');
const tInstead = T('Instead,'), tTookLights = T('the lights,', tInstead), tTookSigns = T('the signs,', tInstead), tTookLines = T('the lines,', tInstead), tCurbs = T('even the curbs', tInstead), tOpenSq = T('left one open square'), tShare = T('to share.');
const tWorkers = T('Workers came at night'), tJack = T('jackhammers.'), tMorning = T('By morning,'), tGone = T('the crossing was gone.'), tInPlace = T('In its place,'), tFlatSq = T('a flat square of brick,'), tFountainW = T('a fountain in the middle,'), tNothing = T('and nothing else.');
const tNoLanes = T('No lanes.'), tNoStripes = T('No stripes.'), tNoBox = T('No beeping box.'), tJustBig = T('Just a big open space'), tFourRoads = T('where four roads met'), tNobodyTold = T('nobody was told');
const tLostMind = T('The town thought'), tNobodyKnew = T('nobody knew'), tFirst = T('go first.'), tLetters = T('The letters came in'), tSackful = T('sackful.');
const tMayorCalled = T('The mayor called'), tCarefully = T('very carefully,'), tShrugged = T('He just shrugged.');
const tHereMeant = T("Here's what he meant."), tThinkGreen = T('Think about a green light.'), tTellsYou = T('It tells you the road is yours,'), tSpeedUp = T('so you speed up'), tStopWatching = T('stop watching people.'), tOldMan = T('the old man on the corner.'), tKidBike = T('the kid on the bike.');
const tCircle = T('a little circle'), tFeelSafe = T('you feel safe.'), tEvenWhen = T("Even when you're not."), tEverySign = T('Every sign at that old crossing'), tThinking = T('Doing your thinking'), tMoreThinking = T('And the more thinking'), tLessThinking = T('the less thinking');
const tEverSeen = T('But ever seen anyone'), tNoLightsLot = T('There are no lights there,'), tKidBall = T('A kid chasing a ball.'), tCarts = T('A man pushing six carts'), tReversing = T('A woman reversing'), tCrawls = T('So everybody crawls.'), tWatches = T('Everybody watches.'), tWaves = T('Everybody waves each other');
const tNobodyNeeds = T('Nobody needs to be told'), tLotTells = T('The parking lot tells you.'), tTurnedLot = T('He had turned the crossing'), tSinceNothing = T('And since nothing told'), tSlowedDown = T('they all slowed down'), tEyeEye = T('looked each other in the eye.');
const tPredicted = T('That was the part'), tEyeContact = T('The eye contact.'), tDriverRolls = T('A driver rolls up'), tStrollerW = T('a woman with a stroller.'), tRightOfWay = T("He doesn't know who"), tNeither = T('and neither does she.');
const tLooksHer = T('So he looks at her.'), tLooksHim = T('She looks at him.'), tTwoFingers = T('He lifts two fingers'), tNods = T('She nods and walks.'), tThreeSec = T('Three seconds.'), tNoHorn = T('No horn.'), tNoLight = T('No light.'), tAgreeing = T('Just two people agreeing.');
const tCyclistsDo = T('Cyclists started doing it.'), tTruckDo = T('Truck drivers started'), tOldLadies = T('Old ladies with shopping bags'), tConversation = T('The whole square turned');
const tYearLater = T('A year later,'), tThirdMore = T('a third more cars'), tHalfCrashes = T('half as many crashes.'), tMoreTraffic = T('More traffic.'), tFewer = T('Fewer accidents.'), tShorter = T('Shorter waits,'), tRedLight2 = T('sitting at a red light'), tEmptyRoad = T('with an empty road');
const tStillSwore = T('And the town still swore'), tStrangest = T("That's the strangest part."), tHated = T('People hated it.'), tHeSaid = T('And he said,'), tFeltDanger = T('The crossing felt dangerous,'), tOldFelt = T('The old one felt safe,'), tNumber = T('But a number on a report'), tNeedSee = T('People needed to see it.');
const tOneAfternoon = T('So one afternoon,'), tReporterW = T('with a reporter watching,'), tEdge = T('he walked to the edge'), tRush = T('at rush hour.'), tFourDir = T('Cars rolling in'), tBikesWeave = T('Bikes weaving'), tBuses = T('Buses, vans,'), tScooterW = T('a man on a scooter'), tLadder = T('with a ladder');
const tTurned = T('He turned around so'), tBackFaced = T('his back faced the traffic.'), tClosedEyes = T('So he closed his eyes'), tStepped = T('and stepped backwards'), tFlowed = T('flowed around him'), tNoHorn2 = T('without a single horn.');
const tOneStep = T('One step.'), tAnother1 = T('Then another.'), tAnother2 = T('Then another.', tAnother1 + 0.1), tStoppedWriting = T('The reporter stopped writing.'), tTruckSlow = T('A truck slowed'), tFootSpare = T('with a foot to spare.'), tCycSwerved = T('A cyclist swerved,'), tSmiled = T('then smiled.');
const tNobodyShouted = T('Nobody shouted.'), tNobodyBraked = T('Nobody braked hard.'), tMadeRoom = T('They just saw a man'), tHallway = T('stranger in a hallway.'), tWalkedFountain = T('He walked all the way'), tOpenedEyes = T('opened his eyes,'), tTurnedAround = T('and turned around.', tWalkedFountain);
const tReally = T('This really happened.'), tHisName = T('His name was Hans Monderman,'), tNetherlands = T('in the Netherlands.'), tReallyDid = T('He really did tear out'), tWalkBack2 = T('really did walk backwards'), tSharedSpace = T('He called the idea shared space.');
const tEurope = T('Towns across Europe'), tBritain = T('then towns in Britain,'), tFurther = T('then towns further away.'), tNotEvery = T('Not every street'), tHighway = T('A highway still needs lanes.'), tMiddleTown = T('But in the middle of a town,'), tSafestThing = T('the safest thing you can do'), tFeelingSafety = T('take away the feeling of safety.');
const tGreenEnd = T('Because a green light'), tRoadYours = T('the road is yours.', tGreenEnd), tOnlyPeople = T('Only people can tell you'), tTheirs = T("it's theirs, too.");
const dOld = L0('d01'), dMom = L0('d02'), dGrump = L0('d03'), dMayor = L0('d04'), dHans1 = L0('d05'), dShop = L0('d06'), dNerv = L0('d07'), dSweat = L0('d08'), dHans2 = L0('d09'), dRep = L0('d10'), dHans3 = L0('d11');
window.MARKERS = { tRipped, tClosed0, tYouSee, tEverything, tRed, tWhite, tCrashing, tTownDid, tInstead, tWorkers, tMorning, tLostMind, tLetters, tMayorCalled, tHereMeant, tEverSeen, tPredicted, tYearLater, tOneAfternoon, tReally, tNotEvery, tGreenEnd, DUR };
// ================================================================ world-state timeline
const HOOK = { x: 15.03, z: -5.9 };   // just in front of / beside the east pole so both fists land on it                                  // where Hans rips the pole in the flash-forward
const hansFpos = t => { if (t < tLight0 + 0.6) return { x: HOOK.x, z: HOOK.z, walk: false }; if (t < tClosed0 - 0.2) { const u = ramp(t, tLight0 + 0.6, tClosed0 - 0.2); return { x: lerp(HOOK.x, 11.4, u), z: lerp(HOOK.z, -5.6, u), walk: true, ph: u * 14 }; } const u = ramp(t, tWalked0 - 0.1, tYouSee + 0.9); const step = u * 7; const uu = (Math.floor(step) + sm(cl((step % 1) * 1.6))) / 7; return { x: 11.4, z: lerp(-5.6, -2.95, uu), walk: u > 0 && u < 1, ph: -step * Math.PI, back: true }; };
const tWave0 = tClosed0 - 0.5, tSwapBefore = tEngineer + 0.3, tSwapModel = tEverything + 1.02;
const tNightIn = tWorkers - 0.75, tDawn = tMorning + 0.35, tReveal = tFlatSq - 0.05, tRevealEnd = tReveal + 1.7;
const hookAfter = t => false;
const afterVis = t => hookAfter(t) || t >= tReveal - 0.05;
const beforeVis = t => t < tSwapBefore ? true : t < tRevealEnd;
const night = t => ramp(t, tNightIn, tNightIn + 1.0) * (1 - ramp(t, tMorning - 0.1, tDawn + 0.9));
const sky = skyState.bind(null, [[0, 'golden', 1], [tNightIn + 0.9, 'night', 1.2], [tDawn + 1.0, 'dawn', 1.4], [tInPlace + 2.6, 'golden', 2.4], [tReally + 1.5, 'sunset', 5], [tNotEvery + 0.8, 'golden', 1.6], [tMiddleTown + 2, 'sunset', 3.5]]);
const moreK = t => ramp(t, tMoreLights - 0.25, tMoreLights + 0.35) * (1 - ramp(t, tInstead - 0.2, tInstead + 0.2));
const signsMoreK = t => ramp(t, tMoreSigns - 0.15, tMoreSigns + 0.45) * (1 - ramp(t, tInstead - 0.2, tInstead + 0.2));
const railK = t => ramp(t, tBigger + 0.25, tBigger + 0.9) * (1 - ramp(t, tInstead - 0.2, tInstead + 0.2));
const camK = t => ramp(t, tCamera + 0.05, tCamera + 0.35) * (1 - ramp(t, tInstead - 0.2, tInstead + 0.2));
// ================================================================ vehicles (pools) + drivers/riders
const CARCOLS = ['#e8102e', '#1a5ad8', '#ffc800', '#00a060', '#ff6a00', '#8a1fd0', '#00b8d8', '#ff3a8a', '#f4f0e8', '#2a2a3a', '#7ad000', '#d8102e', '#0a4ab0', '#ff9a00', '#00c090', '#b01a5a'];
const DRIVERS = ['driverA', 'driverB', 'driverC', 'driverD', 'driverE', 'lady', 'manA', 'girlA', 'tourist', 'photog', 'council1', 'council2', 'oldman', 'kidC', 'nervous', 'grumpy'];
const pool = { hatch: [], van: [], bus: [], truck: [], bike: [] }; let seed = 40;
for (let i = 0; i < 30; i++) { const c = new Car('hatch', CARCOLS[i % CARCOLS.length]); c.driver = new Char2(DRIVERS[i % DRIVERS.length], seed++); pool.hatch.push(c); }
for (let i = 0; i < 3; i++) { const c = new Car('van', ['#1a5ad8', '#ffffff', '#ff6a00'][i]); c.driver = new Char2(['manA', 'driverB', 'girlA'][i], seed++); pool.van.push(c); }
for (let i = 0; i < 2; i++) { const c = new Car('bus', ['#e8102e', '#ffc800'][i]); c.driver = new Char2('driverD', seed++); pool.bus.push(c); }
for (let i = 0; i < 2; i++) { const c = new Car('truck', ['#00a060', '#1a5ad8'][i]); c.driver = new Char2('trucker', seed++); pool.truck.push(c); }
const RIDERS = ['cyc1', 'cyc2', 'cyc3', 'kidB', 'girlA', 'manA', 'lady', 'cyc1', 'cyc2', 'stroller', 'oldman', 'cyc3'];
for (let i = 0; i < 12; i++) { const b = new Bike(['#ffd000', '#e8102e', '#1a5ad8', '#00a060', '#ff6a00', '#8a1fd0'][i % 6], { basket: i % 3 === 0 }); b.rider = new Char2(RIDERS[i], seed++); pool.bike.push(b); }
const scooter = new Scooter('#ff6a00'); scooter.rider = new Char2('scooter', seed++);
const WALKERS = []; const WLOOKS = ['lady', 'manA', 'girlA', 'tourist', 'oldman', 'shopper', 'council2', 'photog', 'driverC', 'kidC', 'mother', 'nervous', 'oldlady', 'grumpy'];
for (let i = 0; i < 22; i++) { const c = new Char2(WLOOKS[i % WLOOKS.length], seed++); c.isWalker = true; WALKERS.push(c); }
const allCards = []; const addCard = c => { scene.add(c.root); allCards.push(c); return c; };
for (const k in pool) for (const v of pool[k]) { if (v.driver) { v.body.add(v.driver.root); allCards.push(v.driver); } if (v.rider) { v.grp.add(v.rider.root); allCards.push(v.rider); } }
scooter.grp.add(scooter.rider.root); allCards.push(scooter.rider); WALKERS.forEach(addCard);
for (const v of [...pool.hatch, ...pool.van, ...pool.bus, ...pool.truck]) v.driver.act([{ t: 0, pose: 'steer', face: 'alert', look: [0.4, 0] }]);
for (const b of pool.bike) b.rider.act([{ t: 0, pose: 'pedal', face: 'smile', look: [0.3, 0] }]); scooter.rider.act([{ t: 0, pose: 'steer', face: 'grin' }]);
// ================================================================ HEROES (scripted, keyframed) — everyone else yields to them
const HERO = []; const hero = (veh, route, keys, t0, t1, o = {}) => { const h = { veh, route, sf: mono(keys), t0, t1, ...o }; HERO.push(h); return h; };
const sAtX = (route, cond) => { for (let i = 0; i < route.p.length; i++) if (cond(route.p[i])) return route.s[i]; return route.len / 2; };
// -- crash 0: "Brakes, a crunch" — a northbound car (S->N, x = +1.7) brakes too late and T-bones a westbound car (z = -1.7) at the centre
const rtCX = laneRoute('E', 'W'), rtCY = laneRoute('S', 'N'); const carCX = pool.hatch[25], carCY = pool.hatch[27]; const sCX = sAtX(rtCX, p => p.x < 1.7), sCY = sAtX(rtCY, p => p.z < 1.2);
hero(carCX, rtCX, [[tBrakes - 1.4, sCX - 12.5], [tCrunch, sCX], [tCrunch + 0.35, sCX + 1.1], [tCyclist + 4, sCX + 1.1]], tBrakes - 1.4, tCarRear - 0.2, { brake: t => ramp(t, tCrunch, tCrunch + 0.1) });
hero(carCY, rtCY, [[tBrakes - 1.4, sCY - 19.5], [tBrakes, sCY - 4.2], [tCrunch, sCY], [tCrunch + 0.25, sCY + 0.2], [tCyclist + 4, sCY + 0.2]], tBrakes - 1.4, tCarRear - 0.2, { brake: t => ramp(t, tBrakes - 0.05, tBrakes + 0.1) });
// -- crash 1: a truck turning right clips a cyclist going straight (BEFORE, N approach)
const truckA = pool.truck[0], rtTruck = laneRoute('N', 'W'), rtBikeC = laneRoute('N', 'S', 'bike'); const tHit1 = tTurningTruck + 0.15;
const sTruckHit = sAtX(rtTruck, p => p.x < -3.6) - 2.2, sBikeHit = sAtX(rtBikeC, p => p.z > rtTruck.at(sTruckHit + 2.2).z - 0.4) - 0.55;
hero(truckA, rtTruck, [[tCyclist - 1.6, sTruckHit - 13], [tHit1, sTruckHit], [tHit1 + 0.7, sTruckHit + 0.6], [tCarRear + 2, sTruckHit + 0.6]], tCyclist - 1.6, tCarRear - 0.2, { brake: t => ramp(t, tHit1, tHit1 + 0.25) });
const bikeC = pool.bike[0]; hero(bikeC, rtBikeC, [[tCyclist - 1.6, sBikeHit - 9.5], [tHit1, sBikeHit], [tHit1 + 0.5, sBikeHit + 0.7]], tCyclist - 1.6, tCarRear - 0.2, { fall: t => sm(ramp(t, tHit1 + 0.05, tHit1 + 0.55)) });
// -- crash 2: rear-end at a yellow light (W approach, eastbound)
const rtE1 = withStop(laneRoute('W', 'E')); const carYA = pool.hatch[2], carYB = pool.hatch[5]; const sStopE = rtE1.stopS - 2.4; const tBonk = tYellowLight + 0.45;
hero(carYA, rtE1, [[tCarRear - 1.2, sStopE - 16], [tCarRear + 0.6, sStopE - 1.0], [tYellowLight + 0.2, sStopE], [tBonk, sStopE], [tBonk + 0.3, sStopE + 0.55], [tPed + 4, sStopE + 0.55]], tCarRear - 1.2, tPed - 0.2, { brake: t => ramp(t, tCarRear + 0.2, tCarRear + 0.6) });
hero(carYB, rtE1, [[tCarRear - 1.2, sStopE - 30], [tYellowLight, sStopE - 9], [tBonk, sStopE - 4.25], [tBonk + 0.3, sStopE - 4.1], [tPed + 4, sStopE - 4.1]], tCarRear - 1.2, tPed - 0.2, { brake: t => ramp(t, tBonk - 0.1, tBonk) });
// -- crash 3: pedestrian steps out on the beep; a car racing the red stops (hard) at the zebra and bumps her
const rtRacer = withStop(laneRoute('S', 'N')); const racer = pool.hatch[0]; const sZebra = sAtX(rtRacer, p => p.z < 13.6) - 2.0; const tStopR = tMetDriver + 0.3;
hero(racer, rtRacer, [[tPed - 0.8, sZebra - 34], [tStopR - 0.5, sZebra - 4.5], [tStopR, sZebra], [tStopR + 2, sZebra]], tPed - 0.8, tTownDid + 1.5, { brake: t => ramp(t, tStopR - 0.55, tStopR - 0.3) });
const pedX = mono([[tBeep2 - 0.3, 8.6], [tStopR, 2.35], [tStopR + 3, 2.35]]);  // she walks west along the S zebra (z = 11.4)
// -- confusion: two cars nose to nose, both waving "you first"
const rtNA = ringRoute('N', 'S'), rtEA = ringRoute('E', 'W'); const carQ1 = pool.hatch[1], carQ2 = pool.hatch[3];
const sQ1 = sAtX(rtNA, p => p.z > -12.6), sQ2 = sAtX(rtEA, p => p.x < 4.2 && p.z < -5);
hero(carQ1, rtNA, [[tLostMind - 1.5, sQ1 - 22], [tNobodyKnew - 0.3, sQ1], [tLetters + 2, sQ1], [tLetters + 4, sQ1 + 20]], tLostMind - 1.5, tLetters + 4);
hero(carQ2, rtEA, [[tLostMind - 1.5, sQ2 - 20], [tNobodyKnew, sQ2], [tLetters + 2.6, sQ2], [tLetters + 4.6, sQ2 + 20]], tLostMind - 1.5, tLetters + 4.6);
// -- green light: the "comfortable" driver, then the kid on a bike
const rtG = ringRoute('N', 'S', 'car', RING, 150); const carG = pool.hatch[6]; const sXst = sAtX(rtG, p => p.z > LAY.XST - 6);
hero(carG, rtG, [[tThinkGreen - 1, sXst - 62], [tSpeedUp, sXst - 55], [tStopWatching + 0.5, sXst - 38], [tCircle, sXst - 22], [tFeelSafe, sXst - 12], [tEvenWhen - 0.1, sXst - 1.4], [tEvenWhen + 0.35, sXst], [tEverySign + 2, sXst]], tThinkGreen - 1, tEverSeen - 0.5, { brake: t => ramp(t, tEvenWhen - 0.2, tEvenWhen + 0.05) * (1 - ramp(t, tEverySign + 1, tEverySign + 2)) });
const rtKid = polyRoute([[30, LAY.XST + 1.2], [8, LAY.XST + 1.2], [0, LAY.XST + 0.6], [-10, LAY.XST], [-40, LAY.XST]]); const bikeKid = pool.bike[3];
const sKidX = sAtX(rtKid, p => p.x < -LN + 3.2); hero(bikeKid, rtKid, [[tKidBike - 1, sKidX - 30], [tEvenWhen - 0.2, sKidX - 4], [tEvenWhen + 0.5, sKidX + 1], [tEverySign + 1.5, sKidX + 10]], tKidBike - 1, tEverySign + 1.5, { lean: t => 0.25 * Math.sin(Math.PI * ramp(t, tEvenWhen - 0.3, tEvenWhen + 0.6)) });
// -- eye contact: a driver rolls up (W approach) and stops for the woman with a stroller
const rtEye = ringRoute('W', 'E'); const carEye = pool.hatch[11]; carEye.driver.L = carEye.driver.L; const sEye = sAtX(rtEye, p => p.x > -19.5);
hero(carEye, rtEye, [[tDriverRolls - 3, sEye - 28], [tStrollerW, sEye], [tNods + 3.2, sEye], [tNods + 6.5, sEye + 16], [tCyclistsDo + 6, sEye + 45]], tDriverRolls - 3, tCyclistsDo + 6, { brake: t => ramp(t, tStrollerW - 0.4, tStrollerW) * (1 - ramp(t, tNods + 3.2, tNods + 3.5)) });
const strollerP = walker([[-15.2, 7.4], [-15.4, 4.8], [-15.6, -3.8], [-15.0, -9.5]], tNods + 0.35, tNods + 7.2, true);
// -- red light with an empty road (XST, southbound, nobody coming)
const rtRL = polyRoute([[-LN, 40], [-LN, LAY.XST - CWv() - 1.0], [-LN, 140]]); function CWv() { return LAY.CW + 0.6; }
const carRL = pool.hatch[8]; hero(carRL, rtRL, [[tShorter - 0.8, 14.5], [tShorter + 0.2, 18.0], [tStillSwore + 0.6, 18.0]], tShorter - 0.8, tStillSwore + 0.6, { brake: () => 1 });
// -- the sweaty driver (crawling on the square, white knuckles)
const rtSweat = ringRoute('S', 'N'); const carSw = pool.hatch[13]; const sSw = sAtX(rtSweat, p => p.z < 13.6);
hero(carSw, rtSweat, [[dSweat - 2.5, sSw - 8], [dSweat, sSw - 2], [L1('d08') + 0.5, sSw], [tHeSaid + 1, sSw + 4]], dSweat - 2.5, tHeSaid + 1);
// -- the backwards walk: Hans's path, the truck with a foot to spare, the swerving cyclist, the scooter with the ladder
const HW = { a: [-20.6, 8.2], b: [-5.7, 2.3] }; const tWalkB0 = tStepped + 0.15, tWalkB1 = tWalkedFountain + 1.8;
const HWP = [[-20.6, 8.2], [-15.5, 1.8], [-9.5, 0.5], [-5.2, 2.0]]; const HWL = [0]; for (let i = 1; i < HWP.length; i++) HWL.push(HWL[i - 1] + Math.hypot(HWP[i][0] - HWP[i - 1][0], HWP[i][1] - HWP[i - 1][1]));   /* backwards INTO the flow: the W approach lane, then the ring, then the fountain */
const hwAt = uu => { const d = uu * HWL[HWL.length - 1]; let i = 1; while (i < HWL.length - 1 && HWL[i] < d) i++; const v = (d - HWL[i - 1]) / (HWL[i] - HWL[i - 1]); return [lerp(HWP[i - 1][0], HWP[i][0], v), lerp(HWP[i - 1][1], HWP[i][1], v)]; };
const hansBack = t => { const u = cl((t - tWalkB0) / (tWalkB1 - tWalkB0)); const step = u * 26; const k = Math.floor(step), f = step - k; const uu = (k + sm(cl(f * 1.6))) / 26; const q = hwAt(uu); return { x: q[0], z: q[1], phase: -step * Math.PI, moving: t > tWalkB0 && t < tWalkB1 }; };
const hansAt = t => (t >= tWalkB0 && t <= tWalkB1 + 0.5) ? hansBack(t) : null;
// "...and every car and every bike flowed around him": scripted passes timed to skim Hans as he backs through the W lane and the ring
const PASSES = []; const passHans = (veh, route, tPass, v, o = {}) => { PASSES.push([tPass, veh instanceof Bike ? 'swish' : 'passby']); const h = hansBack(tPass); let bs = 0, bd = 1e9; for (let i = 0; i < route.p.length; i++) { const d = Math.hypot(route.p[i].x - h.x, route.p[i].z - h.z); if (d < bd) { bd = d; bs = route.s[i]; } }
  console.log('passHans', tPass.toFixed(1), 'clearance', bd.toFixed(2)); return hero(veh, route, [[tPass - 5, bs - 5 * v], [tPass - 0.8, bs - 0.8 * v * 0.7], [tPass, bs], [tPass + 0.8, bs + 0.8 * v * 0.7], [tPass + 5, bs + 5 * v]], tPass - 5, tPass + 5, o); };
passHans(pool.bike[9], ringRoute('W', 'S', 'bike'), tWalkB0 + 3.9, 4.2, { lean: t => 0.12 * Math.sin(t * 2) });
passHans(pool.hatch[26], ringRoute('W', 'N'), tWalkB0 + 5.3, 4.5);
passHans(pool.hatch[28], ringRoute('N', 'W'), tWalkB0 + 7.2, 4.5);
passHans(pool.hatch[29], ringRoute('W', 'E'), tWalkB0 + 7.9, 3.0);
passHans(pool.bike[10], ringRoute('N', 'S', 'bike'), tWalkB0 + 16.3, 4.0);
passHans(pool.hatch[22], ringRoute('N', 'S'), tWalkB0 + 17.6, 3.6);
const tTruckPass = tFootSpare - 0.2; const hp = hansBack(tTruckPass); const rtTruckB = polyRoute([[-150, LN], [-40, LN], [-24, LN + 0.5], [hp.x - 6, hp.z - 2.05], [hp.x, hp.z - 1.85], [hp.x + 6, hp.z - 2.4], [-2.5, -RING + 0.2], [6, -RING + 1.2], [RING, -1], [18, -LN], [40, -LN], [150, -LN]]);
const truckB = pool.truck[1]; const sTB = sAtX(rtTruckB, p => p.x > hp.x - 0.1); hero(truckB, rtTruckB, [[tTruckSlow - 5, sTB - 40], [tTruckSlow, sTB - 7], [tTruckPass, sTB], [tTruckPass + 2.2, sTB + 4], [tTruckPass + 6, sTB + 28]], tTruckSlow - 5, tTruckPass + 7);
const hc = hansBack(tCycSwerved + 0.3); const rtCyc = polyRoute([[-LN - 2.5, -150], [-BL, -30], [hc.x + 0.6, hc.z - 7], [hc.x + 1.9, hc.z - 1.2], [hc.x + 1.8, hc.z + 1.5], [hc.x - 1.0, hc.z + 6], [-BL, 30], [-BL, 150]]);
const bikeSw = pool.bike[2]; const sCS = sAtX(rtCyc, p => p.z > hc.z - 0.2); hero(bikeSw, rtCyc, [[tCycSwerved - 4, sCS - 20], [tCycSwerved + 0.3, sCS], [tSmiled + 1, sCS + 6], [tSmiled + 6, sCS + 26]], tCycSwerved - 4, tSmiled + 6, { lean: t => -0.28 * Math.sin(Math.PI * ramp(t, tCycSwerved - 0.3, tCycSwerved + 1.0)) });
const rtSco = ringRoute('S', 'W'); hero(scooter, rtSco, [[tScooterW - 3.5, 105], [tLadder + 1.5, 150], [tTurned + 1, 175]], tScooterW - 3.5, tTurned + 1);
const busH = pool.bus[0], rtBus = ringRoute('E', 'S'); hero(busH, rtBus, [[tBuses - 4.5, 100], [tBuses + 2, 140], [tScooterW + 3, 175]], tBuses - 4.5, tScooterW + 3);
const vanH = pool.van[2], rtVan = ringRoute('N', 'E'); hero(vanH, rtVan, [[tBuses - 3, 105], [tBuses + 2.5, 140], [tScooterW + 4, 178]], tBuses - 3, tScooterW + 4);
// -- finale callback: the same driver waves the same woman across
const rtFin = ringRoute('W', 'E'); const carFin = carEye; hero(carFin, rtFin, [[tGreenEnd - 1.5, sEye - 26], [tOnlyPeople - 0.2, sEye], [DUR, sEye]], tGreenEnd - 1.5, DUR + 1, { brake: t => ramp(t, tOnlyPeople - 0.6, tOnlyPeople - 0.2) });
const strollerP2 = walker([[-15.2, 7.4], [-15.4, 4.8], [-15.6, -3.8]], tTheirs - 0.2, DUR + 6, true);
const rtHook1 = laneRoute('E', 'W'), rtHook2 = laneRoute('E', 'W'), rtHookB = laneRoute('E', 'W', 'bike'); const sH1 = sAtX(rtHook1, p => p.x < 11.4), sH2 = sH1, sHB = sAtX(rtHookB, p => p.x < 11.4);
hero(pool.hatch[14], rtHook1, [[tWalked0 - 2.0, sH1 - 22], [tWalked0 + 0.35, sH1], [tYouSee + 1.5, sH1 + 30]], tWalked0 - 2.0, tYouSee + 1.5);
hero(pool.van[1], rtHook2, [[tWalked0 - 0.6, sH2 - 26], [tBackwards0 + 0.35, sH2], [tYouSee + 1.5, sH2 + 22]], tWalked0 - 0.6, tYouSee + 1.5);
hero(pool.bike[6], rtHookB, [[tClosed0 - 0.6, sHB - 12], [tWalked0 + 0.7, sHB], [tYouSee + 1.5, sHB + 14]], tClosed0 - 0.6, tYouSee + 1.5, { lean: t => 0.14 * Math.sin(Math.PI * ramp(t, tWalked0 + 0.1, tWalked0 + 1.3)) });
const heroAt = (h, t) => { if (t < h.t0 || t > h.t1) return null; return h.sf(t); };
// ================================================================ background traffic (sim)
const sim = new Sim(FPS, DUR + 2); const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(1234);
const BEF = { NS: withStop(laneRoute('N', 'S')), SN: withStop(laneRoute('S', 'N')), EW: withStop(laneRoute('E', 'W')), WE: withStop(laneRoute('W', 'E')), NW: withStop(laneRoute('N', 'W')), SE: withStop(laneRoute('S', 'E')), EN: withStop(laneRoute('E', 'N')), WS: withStop(laneRoute('W', 'S')),
  bNS: withStop(laneRoute('N', 'S', 'bike')), bSN: withStop(laneRoute('S', 'N', 'bike')), bEW: withStop(laneRoute('E', 'W', 'bike')), bWE: withStop(laneRoute('W', 'E', 'bike')) };
const AFT = {}; for (const a of 'NESW') for (const b of 'NESW') if (a !== b) { AFT[a + b] = ringRoute(a, b); AFT['b' + a + b] = ringRoute(a, b, 'bike'); }
const spawnWindow = (t0, t1, mode, every, kinds) => { const routes = kinds.routes || (mode === 'before' ? ['NS', 'SN', 'EW', 'WE', 'NW', 'SE', 'EN', 'WS'] : Object.keys(AFT).filter(k => !k.startsWith('b'))); const broutes = mode === 'before' ? ['bNS', 'bSN', 'bEW', 'bWE'] : Object.keys(AFT).filter(k => k.startsWith('b'));
  const lastS = {}, qn = {}; let t = t0; while (t < t1) { const isBike = r() < (kinds.bike || 0); const key = isBike ? broutes[Math.floor(r() * broutes.length)] : routes[Math.floor(r() * routes.length)]; const route = mode === 'before' ? BEF[key] : AFT[key];
    const type = isBike ? 'bike' : (r() < 0.08 ? 'bus' : r() < 0.12 ? 'van' : 'hatch'); const v = isBike ? 4.2 + r() : mode === 'before' ? 9 + r() * 3 : 4.0 + r() * 1.2;
    sim.add({ route, t0: t, until: t1 + 4, kind: isBike ? 'bike' : 'car', type, v, vmax: mode === 'before' ? v : (isBike ? 6 : 9), vnear: mode === 'before' ? null : v, v0: v * 0.8, len: type === 'bus' ? 11.6 : type === 'van' ? 5 : isBike ? 1.8 : 3.9, w: type === 'bus' ? 2.6 : isBike ? 0.7 : 1.8, sig: mode === 'before', mode, s0: mode === 'before' ? 40 + r() * 25 : 20 + r() * 25 });
    { const a = sim.agents[sim.agents.length - 1]; if (t < 0) {   // already on the road when the film starts: pre-advance, queue at red, never overlap
        const org = (isBike ? key[1] : key[0]) + (isBike ? 'b' : 'c'); let s0 = a.s0 + v * (-t) * 0.9; const sg = { A: 'r', B: 'g' }; const red = route.stopS != null && sg[(org[0] === 'N' || org[0] === 'S') ? 'A' : 'B'] !== 'g';
        if (red) { qn[org] = (qn[org] || 0) + 1; }
        if (lastS[org] != null) s0 = Math.min(s0, lastS[org] - (isBike ? 3.2 : 7.5)); if (red) s0 = Math.min(s0, route.stopS - 1.5 - (isBike ? 0 : 0)); s0 = Math.max(a.s0, Math.min(s0, route.len - 12)); a.s0 = s0; a.v0 = red && s0 > route.stopS - 30 ? 0 : v; lastS[org] = s0; } }
    t += every * (0.6 + r() * 0.8); } };
// windows of background traffic (only where the camera sees the square or the roads)
spawnWindow(-14, tYouSee + 1.5, 'before', 0.5, { bike: 0.38 }); spawnWindow(-13, tYouSee + 1.5, 'before', 1.1, { bike: 0.15, routes: ['EW', 'WE', 'EN', 'WS'] });   // the green E-W flow the wide shot looks down
spawnWindow(tEverything - 6, tCrashing + 1, 'before', 1.3, { bike: 0.3 }); spawnWindow(tCrashing + 1, tNightIn - 6, 'before', 2.4, { bike: 0.3 });
spawnWindow(tFourRoads + 0.5, tHereMeant - 3, 'after', 2.2, { bike: 0.3 }); spawnWindow(tSinceNothing - 2, tNumber + 6, 'after', 1.9, { bike: 0.35 });
spawnWindow(tOneAfternoon, tReally + 6, 'after', 0.9, { bike: 0.45 }); spawnWindow(tReally + 6, DUR + 1, 'after', 1.9, { bike: 0.35 });
// background walkers (cards): sidewalks BEFORE, across the square AFTER
const WALK = []; const walkRoute = (pts) => polyRoute(pts);
const wBefore = [[[-9, -11.4], [9, -11.4]], [[9, 11.4], [-9, 11.4]], [[11.4, -9], [11.4, 9]], [[-11.4, 9], [-11.4, -9]], [[-7.2, -40], [-7.2, -16]], [[7.2, 16], [7.2, 40]]];
const wAfter = [[[-24, -18], [-9, -12], [10, -16], [24, -20]], [[22, 18], [6, 13], [-14, 12], [-24, 20]], [[-20, 24], [-13, 10], [-14, -8], [-20, -24]], [[18, -24], [13, -10], [12, 10], [17, 24]], [[-24, 2], [-12, -10], [0, -14], [24, -6]], [[24, 4], [12, 11], [-2, 13], [-24, 8]]];
const walkWin = (t0, t1, set, every) => { let t = t0; let k = 0; while (t < t1) { const pts = set[k++ % set.length]; const rev = r() < 0.5; const route = walkRoute(rev ? [...pts].reverse() : pts); sim.add({ route, t0: t, until: t1 + 2, kind: 'walk', v: 1.15 + r() * 0.3, vmax: 1.3, w: 0.6, len: 0.6, mode: 'walk' }); t += every * (0.5 + r()); } };
walkWin(-6, tYouSee + 1, [[[-9, -11.4], [7, -11.4]], [[9, 11.4], [-9, 11.4]], [[-11.4, 9], [-11.4, -9]], [[-7.2, -40], [-7.2, -16]], [[7.2, 16], [7.2, 40]]], 0.5); walkWin(tEverything - 4, tCrashing - 2, wBefore, 1.6); walkWin(tCrashing - 2, tTownDid + 2, [wBefore[5], [[16, -7.4], [40, -7.4]]], 1.6); walkWin(tTownDid + 2, tNightIn - 6, wBefore, 1.6); /* nobody on the S zebra while the near-miss plays there */ walkWin(tFourRoads, tHereMeant, wAfter, 1.8); walkWin(tSinceNothing - 2, tNumber + 6, wAfter, 1.2); walkWin(tOneAfternoon, DUR, wAfter, 1.7);
for (const h of HERO) sim.hero(t => { const s = heroAt(h, t); if (s == null) return null; const p = h.route.at(s); return { x: p.x, z: p.z, r: h.veh.T ? Math.min(3.5, h.veh.T.len * 0.45) : 1.0 }; }, 1.5);
sim.hero(t => { const h = hansAt(t); return h ? { x: h.x, z: h.z, r: 0.7 } : null; });   // small radius: traffic flows around him (skims past) instead of queueing
sim.hero(t => { if (t < tClosed0 || t > tYouSee + 1) return null; const p = hansFpos(t); return { x: p.x, z: p.z, r: 0.7 }; });
sim.hero(t => { if (t < tNods + 0.2 || t > tNods + 7.5) return null; const p = strollerP(t); return { x: p.x, z: p.z, r: 1.3 }; });
const sigScript = t => { if (t < tYouSee + 1) return { A: 'r', B: 'g', ped: 'r' }; if (t > tSameSound - 1.6 && t < tCyclist - 0.6) return { A: 'r', B: 'r', ped: 'r' }; if (t > tCarRear - 1.5 && t < tYellowLight + 1.2) return { A: 'r', B: t < tCarRear + 0.2 ? 'g' : 'y', ped: 'r' }; if (t > tPed - 1 && t < tTownDid) return { A: t < tBeep2 ? 'y' : 'r', B: 'r', ped: t > tBeep2 - 0.2 ? 'g' : 'r' }; return null; };
// ================================================================ CAST
const C = (look, sd) => addCard(new Char2(look, sd));
const hansF = C('hans', 301), hansO = C('hans', 302), hansN = C('hans', 303), hansM = C('hans', 304), hansS = C('hans', 305), hansW = C('hans', 306);
const mayor = C('mayor', 311), rep = C('reporter', 312), oldL = C('oldlady', 313), mom = C('mother', 314), kid1 = C('kidC', 315), kid2 = C('kidBall', 316), grump = C('grumpy', 317), dancerA = C('lady', 318), dancerB = C('manA', 319);
const coun = [C('council1', 321), C('council2', 322), C('council3', 323)], prot = [C('grumpy', 324), C('shopper', 325), C('oldman', 326)]; const prot2 = [C('lady', 327), C('nervous', 328), C('oldlady', 329)];
const work = [C('worker4', 331), C('worker5', 332), C('worker6', 333)]; const pedW = C('shopper', 334); const conf = [C('girlA', 335), C('tourist', 336), C('oldman', 337)];
const oldMan = C('oldman', 338), kidBall = C('kidBall', 339), cartMan = C('manA', 340), shopper = C('shopper', 341), nervousM = C('nervous', 342), strollerW = C('stroller', 343), bagLady = C('oldlady', 344), watchers = [C('girlA', 345), C('tourist', 346), C('council1', 347)];
carEye.body.remove(carEye.driver.root); allCards.splice(allCards.indexOf(carEye.driver), 1); carEye.driver = new Char2('driverE', 360); carEye.body.add(carEye.driver.root); allCards.push(carEye.driver);
carSw.body.remove(carSw.driver.root); allCards.splice(allCards.indexOf(carSw.driver), 1); carSw.driver = new Char2('sweaty', 361); carSw.body.add(carSw.driver.root); allCards.push(carSw.driver);
carG.body.remove(carG.driver.root); allCards.splice(allCards.indexOf(carG.driver), 1); carG.driver = new Char2('driverD', 362); carG.body.add(carG.driver.root); allCards.push(carG.driver);
bikeKid.grp.remove(bikeKid.rider.root); allCards.splice(allCards.indexOf(bikeKid.rider), 1); bikeKid.rider = new Char2('kidB', 363); bikeKid.grp.add(bikeKid.rider.root); allCards.push(bikeKid.rider);
const stroller = makeStroller('#8a1fd0'); const carts = []; for (let i = 0; i < 6; i++) carts.push(makeCart());
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xff2a2a, roughness: 0.3, clearcoat: 0.8 })); scene.add(ball); ball.castShadow = true;
// lip tracks (audio-driven)
oldL.lip(LIPS.d01); mom.lip(LIPS.d02); grump.lip(LIPS.d03); mayor.lip(LIPS.d04); hansM.lip(LIPS.d05); shopper.lip(LIPS.d06); nervousM.lip(LIPS.d07); carSw.driver.lip(LIPS.d08); hansS.lip(LIPS.d09); rep.lip(LIPS.d10); hansW.lip(LIPS.d11);
// ---- acting (every key on a word)
hansF.act([{ t: 0, pose: 'yank', face: 'angry', look: [-0.6, 0.3] }, { t: tRipped + 0.22, face: 'delighted', look: [-0.4, 0.5], dur: 0.12 }, { t: tLight0 + 0.28, pose: 'cheer', face: 'delighted', look: [-0.6, 0.6], dur: 0.1 }, { t: tLight0 + 0.95, pose: 'idle', face: 'wry', look: [0.3, 0], dur: 0.3 }, { t: tClosed0 - 0.2, pose: 'pockets', face: 'calm', look: [0, 0] }, { t: tClosed0 + 0.15, face: 'serene', dur: 0.35 }]);
hansO.act([{ t: 0, pose: 'lean', face: 'focused', look: [0, 0.8] }, { t: tEngineer - 0.4, look: [0.1, -0.1], face: 'wry', nod: 0.6 }, { t: tThatCrossing + 0.2, pose: 'pointDown', face: 'calm', look: [0, 0.8] }, { t: tEverything, pose: 'present', face: 'proud' },
  { t: tInstead - 0.4, pose: 'reachDown', face: 'sly', look: [0, 0.9] }, { t: tTookSigns, pose: 'pointDown', face: 'focused' }, { t: tTookLines, pose: 'reachDown', face: 'sly' }, { t: tCurbs, pose: 'deskPush', face: 'focused' }, { t: tOpenSq, pose: 'present', face: 'happy', look: [0, 0.6] }, { t: tShare, pose: 'two', face: 'wry', look: [0, -0.2] },
  { t: tEurope - 1.2, pose: 'point', face: 'proud', look: [0.9, -0.3] }, { t: tBritain, pose: 'circle', face: 'delighted' }, { t: tFurther, pose: 'armsWide', face: 'happy' }]);
hansN.act([{ t: 0, pose: 'report', face: 'calm', look: [0.5, 0] }, { t: tJack + 0.2, pose: 'lantern', face: 'wry', look: [-0.4, 0.2] }]);
mayor.act([{ t: 0, pose: 'steeple', face: 'nervous', look: [0.6, 0] }, { t: tCarefully, pose: 'steeple', face: 'polite', look: [0.7, 0], nod: 0.4 }, { t: dMayor + 0.3, face: 'nervous', tilt: -0.08 }, { t: tShrugged, face: 'blank' }, { t: dHans1 + 1.2, face: 'confused', pose: 'temples' }, { t: L1('d05') - 0.3, face: 'stunned', pose: 'freeze' }]);
hansM.act([{ t: 0, pose: 'pockets', face: 'calm', look: [-0.6, 0] }, { t: tShrugged + 0.05, pose: 'shrug', face: 'wry', look: [-0.3, -0.1], dur: 0.25 }, { t: dHans1, pose: 'explain', face: 'wry', look: [-0.7, 0] }, { t: dHans1 + 1.9, pose: 'point', face: 'calm' }, { t: L1('d05'), pose: 'pockets', face: 'wry', nod: 0.6 }]);
oldL.act([{ t: 0, pose: 'cane', face: 'frown', look: [0, 0] }, { t: dOld - 0.3, pose: 'letter', face: 'outraged', dur: 0.2 }, { t: L1('d01') + 0.2, pose: 'cane', face: 'frown' }]);
mom.act([{ t: 0, pose: 'hips', face: 'worried' }, { t: dMom - 0.25, pose: 'letter', face: 'outraged' }, { t: L1('d02') + 0.3, pose: 'hips', face: 'frown' }]);
grump.act([{ t: 0, pose: 'cross', face: 'stern' }, { t: dGrump - 0.25, pose: 'armsWide', face: 'outraged' }, { t: L1('d03') - 0.4, pose: 'letter', face: 'angry' }, { t: L1('d03') + 0.5, pose: 'cross', face: 'stern' }]);
dancerA.act([{ t: 0, pose: 'cheer', face: 'delighted' }]); dancerB.act([{ t: 0, pose: 'armsWide', face: 'laugh' }]); kid1.act([{ t: 0, pose: 'idle', face: 'eager' }]); kid2.act([{ t: 0, pose: 'wave', face: 'happy' }]);
coun.forEach((c, i) => c.act([{ t: 0, pose: ['fists', 'shakeFist', 'circle'][i], face: ['angry', 'outraged', 'stern'][i], look: [i - 1, 0] }, { t: tMaps, pose: ['point', 'draw', 'pointDown'][i], face: ['stern', 'focused', 'angry'][i] }, { t: tAskedMore, pose: 'cheer', face: 'outraged' }]));
const signTexts = ['MORE LIGHTS!', 'MORE SIGNS!', 'SAFETY FIRST!'], signTexts2 = ['TOO DANGEROUS!', 'BRING BACK LIGHTS!', 'CHAOS!'];
prot.forEach((c, i) => { c.signText = signTexts[i]; c.act([{ t: 0, pose: 'sign', face: 'outraged' }]); }); prot2.forEach((c, i) => { c.signText = signTexts2[i]; c.act([{ t: 0, pose: 'sign', face: ['outraged', 'nervous', 'angry'][i] }]); });
work.forEach((c, i) => c.act([{ t: 0, pose: 'jackhammer', face: ['focused', 'tense', 'focused'][i] }]));
pedW.act([{ t: 0, pose: 'bags', face: 'smile', look: [0.5, 0] }, { t: tMetDriver + 0.3, pose: 'handsUp', face: 'terrified', dur: 0.15 }, { t: tRacing + 0.5, pose: 'freeze', face: 'stunned' }]);
conf.forEach((c, i) => c.act([{ t: 0, pose: 'idle', face: 'neutral' }, { t: tLostMind + 0.3 * i, pose: ['shrug', 'temples', 'chin'][i], face: 'confused', shake: 1 }]));
oldMan.act([{ t: 0, pose: 'cane', face: 'neutral', look: [0.6, 0] }, { t: tOldMan + 0.5, face: 'worried', pose: 'wave' }]);
kidBall.act([{ t: 0, pose: 'idle', face: 'eager' }]); cartMan.act([{ t: 0, pose: 'push', face: 'focused' }, { t: tWaves, pose: 'waveThru', face: 'smile' }]);
strollerW.act([{ t: 0, pose: 'push', face: 'neutral', look: [-0.6, 0] }, { t: tRightOfWay + 1.2, face: 'confused' }, { t: tLooksHim, face: 'alert', look: [-0.9, 0.1] }, { t: tNods - 0.1, face: 'polite', nod: 1 }, { t: tNods + 0.6, face: 'smile', look: [0.3, 0] },
  { t: tOnlyPeople - 0.6, face: 'alert', look: [-0.9, 0.1] }, { t: tOnlyPeople + 0.5, face: 'polite', nod: 1 }, { t: tTheirs, face: 'happy', look: [0, 0] }]);
carEye.driver.act([{ t: 0, pose: 'steer', face: 'neutral', look: [0.6, 0] }, { t: tStrollerW - 0.2, face: 'alert', look: [0.9, 0] }, { t: tRightOfWay + 0.5, face: 'confused' }, { t: tLooksHer, face: 'alert', look: [1, 0.1] }, { t: tTwoFingers + 0.2, pose: 'steerTwo', face: 'polite' }, { t: tNods + 1.2, pose: 'steer', face: 'smile' },
  { t: tOnlyPeople - 0.8, face: 'alert', look: [1, 0.1] }, { t: tOnlyPeople, pose: 'steerTwo', face: 'polite' }, { t: tTheirs + 0.4, pose: 'steer', face: 'happy' }]);
bagLady.act([{ t: 0, pose: 'bags', face: 'neutral', look: [0.6, 0] }, { t: tOldLadies + 0.6, face: 'polite', nod: 1 }]);
carSw.driver.act([{ t: 0, pose: 'steer', face: 'terrified' }]);
shopper.act([{ t: 0, pose: 'bags', face: 'nervous' }, { t: dShop - 0.2, pose: 'armsWide', face: 'outraged' }, { t: L1('d06') + 0.2, pose: 'bags', face: 'frown' }]);
nervousM.act([{ t: 0, pose: 'idle', face: 'nervous' }, { t: dNerv - 0.2, pose: 'temples', face: 'nervous' }, { t: L1('d07') + 0.2, pose: 'idle', face: 'worried' }]);
hansS.act([{ t: 0, pose: 'pockets', face: 'calm', look: [0.5, 0] }, { t: tHeSaid, face: 'wry', nod: 0.5 }, { t: dHans2 + 0.1, pose: 'explain', face: 'wry' }, { t: dHans2 + 1.4, pose: 'two', face: 'calm' }, { t: dHans2 + 2.9, pose: 'point', face: 'wry' }, { t: L1('d09') + 0.2, pose: 'pockets', face: 'calm', nod: 0.5 }]);
hansW.act([{ t: 0, pose: 'pockets', face: 'calm', look: [0.4, 0] }, { t: tTurned, pose: 'pockets', face: 'calm', turn: 0 }, { t: tClosedEyes - 0.05, face: 'serene', dur: 0.4 }, { t: tOpenedEyes, face: 'calm', dur: 0.3 }, { t: tTurnedAround + 0.4, face: 'wry', look: [0.3, 0] },
  { t: dHans3, pose: 'pockets', face: 'wry', look: [0.6, 0] }, { t: dHans3 + 0.6, pose: 'explain', face: 'calm' }, { t: dHans3 + 2.6, pose: 'circle', face: 'wry' }, { t: L1('d11'), pose: 'pockets', face: 'happy', nod: 0.6 }]);
rep.act([{ t: 0, pose: 'write', face: 'eager', look: [-0.5, 0] }, { t: tStoppedWriting, pose: 'write', face: 'stunned', look: [-0.6, 0.1] }, { t: tNobodyShouted, face: 'amazed' }, { t: dRep - 0.4, pose: 'freeze', face: 'stunned' }, { t: L1('d10') + 0.1, pose: 'write', face: 'amazed' }, { t: L1('d11') + 0.3, face: 'delighted' }]);
watchers.forEach((c, i) => c.act([{ t: 0, pose: 'idle', face: 'alert', look: [0.5, 0] }, { t: tClosedEyes + 0.5 + i * 0.3, pose: ['temples', 'freeze', 'chin'][i], face: ['terrified', 'stunned', 'worried'][i] }, { t: tWalkedFountain + 1 + i * 0.3, pose: ['cheer', 'wave', 'present'][i], face: ['delighted', 'amazed', 'happy'][i] }]));
bikeC.rider.act([{ t: 0, pose: 'pedal', face: 'smile', look: [0.4, 0] }, { t: tHit1 - 0.05, pose: 'handsUp', face: 'terrified', dur: 0.12 }, { t: tHit1 + 0.9, pose: 'temples', face: 'blank' }]);
truckA.driver.act([{ t: 0, pose: 'steer', face: 'neutral', look: [-0.8, 0] }, { t: tHit1 + 0.1, face: 'shock', pose: 'handsUp' }]);
carYA.driver.act([{ t: 0, pose: 'steer', face: 'alert' }, { t: tBonk, face: 'shock', pose: 'handsUp' }, { t: tBonk + 0.8, face: 'angry', pose: 'shakeFist' }]); carYB.driver.act([{ t: 0, pose: 'steer', face: 'glazed' }, { t: tBonk - 0.05, face: 'shock', pose: 'handsUp' }, { t: tBonk + 0.8, face: 'sheepish', pose: 'shrug' }]);
racer.driver.act([{ t: 0, pose: 'steer', face: 'glazed', look: [0, 0] }, { t: tMetDriver, face: 'terrified', pose: 'grip' }, { t: tRacing + 0.3, face: 'sheepish', pose: 'shrug' }]);
carQ1.driver.act([{ t: 0, pose: 'steer', face: 'alert' }, { t: tNobodyKnew + 0.3, pose: 'waveThru', face: 'polite' }, { t: tFirst, pose: 'shrug', face: 'confused' }]); carQ2.driver.act([{ t: 0, pose: 'steer', face: 'alert' }, { t: tNobodyKnew + 0.6, pose: 'waveThru', face: 'polite' }, { t: tFirst + 0.2, pose: 'shrug', face: 'confused' }]);
carG.driver.act([{ t: 0, pose: 'steer', face: 'smile', look: [0, -0.4] }, { t: tSpeedUp, face: 'glazed', look: [0, -0.6] }, { t: tFeelSafe, face: 'smug', look: [0, -0.6] }, { t: tEvenWhen - 0.15, face: 'terrified', pose: 'grip', look: [0.8, 0], dur: 0.12 }, { t: tEverySign + 1, face: 'shock', pose: 'temples' }]);
bikeKid.rider.act([{ t: 0, pose: 'pedal', face: 'happy', look: [0.6, 0] }, { t: tEvenWhen - 0.1, face: 'terrified', pose: 'handsUp', dur: 0.12 }, { t: tEvenWhen + 0.9, pose: 'pedal', face: 'scared' }]);
bikeSw.rider.act([{ t: 0, pose: 'pedal', face: 'alert', look: [-0.5, 0] }, { t: tCycSwerved, face: 'shock', dur: 0.15 }, { t: tSmiled - 0.1, pose: 'pedalWave', face: 'delighted', look: [-0.9, 0] }]);
truckB.driver.act([{ t: 0, pose: 'steer', face: 'alert', look: [-0.8, 0] }, { t: tTruckSlow + 0.4, face: 'focused', look: [-1, 0.1] }, { t: tFootSpare + 0.6, pose: 'waveThru', face: 'smile' }]);
carRL.driver.act([{ t: 0, pose: 'steer', face: 'blank', look: [0, -0.5] }, { t: tEmptyRoad, face: 'frown', look: [0.8, 0], shake: 1 }]);
// ================================================================ moving frames for the camera
const heroMat = (h, t) => { const s = h.sf(Math.min(h.t1, Math.max(h.t0, t))); const wb = h.veh.T ? h.veh.T.wb : 1.1; const f = h.route.at(s + wb / 2), r = h.route.at(s - wb / 2); const fwd = f.clone().sub(r).normalize(); const right = new THREE.Vector3().crossVectors(fwd, V(0, 1, 0)).normalize(); const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const m = new THREE.Matrix4().makeBasis(fwd, up, right); m.setPosition(f.clone().add(r).multiplyScalar(0.5)); return m; };
const hG = HERO.find(h => h.veh === carG), hEye = HERO.find(h => h.veh === carEye && h.t0 < tCyclistsDo), hSco = HERO.find(h => h.veh === scooter), hFin = HERO.filter(h => h.veh === carEye)[1];
MODEL.grp.updateWorldMatrix(true, false); const MODELM = MODEL.grp.matrixWorld.clone();
FRAMES.model = () => MODELM; FRAMES.carG = t => heroMat(hG, t); FRAMES.carEye = t => heroMat(hEye, t); FRAMES.sco = t => heroMat(hSco, t);
FRAMES.hans = t => { const h = hansBack(Math.max(tWalkB0, Math.min(tWalkB1, t))); return new THREE.Matrix4().makeTranslation(h.x, 0, h.z); };
// ================================================================ CAMERA (keys on words)
const WIN = { x: LAY.P, y: 5.4, z: -(LAY.P + LAY.RC) / 2 };          // Hans's office window (in the square's east facade)
const HALL = { x: -(LAY.P + LAY.RC) / 2, z: -LAY.P };                   // town hall facade centre
const XS = LAY.XST;
// -- hook: the rip, the brick wave, the backwards walk
K(0, [16.6, 2.4, -5.62], [15.0, 2.3, -5.7], 30); K(tRipped + 0.3, [18.0, 2.2, -4.8], [14.5, 2.0, -5.8], 38); K(tLight0 + 0.35, [20.5, 2.7, -3.0], [14.8, 2.6, -6.4], 42);
K(tBusiest + 0.25, [29, 9.5, -0.8], [3, 0, -2.5], 50); K(tBusiest + 0.95, [28, 10.5, 1.6], [3, 0, -1.5], 50);
K(tClosed0 - 0.05, [11.0, 1.78, -7.9], [11.4, 1.68, -5.6], 32); K(tClosed0 + 0.5, [11.1, 1.76, -7.7], [11.4, 1.68, -5.6], 28);
K(tWalked0 + 0.4, [10.6, 1.25, -9.4], [11.4, 1.45, -4.6], 40); K(tBackwards0 + 0.5, [10.4, 1.3, -10.0], [11.4, 1.45, -3.4], 44);
K(tYouSee + 0.2, [14.0, 4.5, -10.5], [20, 3.5, -15], 46);
// -- into Hans's office through the window
K(tEngineer - 0.45, [WIN.x - 4.6, 6.0, WIN.z + 0.4], [WIN.x + 3, 5.2, WIN.z], 46); K(tEngineer - 0.05, [WIN.x - 1.8, 5.5, WIN.z + 0.1], [WIN.x + 4, 5.0, WIN.z], 48); K(tEngineer + 0.3, [WIN.x + 1.6, 5.45, WIN.z], [WIN.x + 5.4, 5.0, WIN.z + 0.3], 50);
K(tThatCrossing + 0.1, [WIN.x + 2.4, 5.7, WIN.z + 0.4], [WIN.x + 4.6, 5.05, WIN.z + 0.1], 48);
// -- over the model, then the dive into it (model frame: coordinates are the real crossing's, x1/64)
K(tLights1, [-40, 52, 44], [0, 0, -2], 42, { fr: 'model' }); K(tSigns1 + 0.2, [-30, 40, 30], [0, 0, -2], 42, { fr: 'model' }); K(tPainted + 0.3, [-16, 28, 18], [0, 0, -1], 44, { fr: 'model' });
K(tEverything + 0.45, [-6, 17, 7], [0, 0, -1], 46, { fr: 'model' }); K(tSwapModel, [-2.6, 11.2, 3.2], [0, 0, -1.2], 48, { fr: 'model' });
K(tSwapModel + 0.001, [-2.6, 11.2, 3.2], [0, 0, -1.2], 48); K(tRed - 0.4, [-1.8, 6.6, -6], [-2.4, 4.6, -16], 46);
// -- the tour: lights, arrows, signs, lines, railing, beep box
K(tRed + 0.3, [-2.7, 5.5, -20.6], [-2.7, 5.15, -16.4], 38); K(tGreen + 0.4, [-2.2, 5.3, -19.9], [-2.7, 5.0, -16.4], 34); K(tArrowsL + 0.4, [-0.6, 4.0, -24], [-1.7, 0.2, -18], 44); K(tArrowsR + 0.6, [-4.8, 2.9, -23.8], [-6.4, 2.6, -18.6], 42);
K(tSlow + 0.2, [-6.0, 2.9, -22.2], [-6.4, 2.7, -18.5], 38); K(tYield + 0.2, [-7.0, 2.9, -22.5], [-7.3, 2.9, -18.7], 38); K(tWatch + 0.3, [-8.0, 3.2, -22.3], [-8.2, 3.25, -19.3], 34); K(tWhite - 0.3, [-7.6, 3.1, -21.6], [-8.2, 3.2, -19.3], 30);
K(tWhite + 0.5, [-0.5, 0.75, -27], [0, 0.0, -17], 50); K(tYellowL + 0.4, [0.0, 0.7, -21], [0, 0.0, -12], 52); K(tZebra + 0.5, [0.6, 0.85, -15.5], [0.6, 0.0, -7], 52);
K(tRailing + 0.4, [4.0, 1.6, -8.2], [6.8, 1.0, -13], 44); K(tWander + 0.4, [3.6, 1.7, -2.0], [5.6, 0.9, 6], 46);
K(tBox + 0.6, [7.6, 1.5, 17.0], [5.9, 1.3, 14.8], 34); K(tBeeped + 0.4, [7.2, 1.45, 16.2], [5.9, 1.3, 14.8], 30); K(tSafeX + 0.6, [6.8, 1.9, 17.8], [4.5, 1.0, 12], 40);
// -- crashes
K(tCrashing + 0.8, [16, 10, 22], [0, 0, 0], 44); K(tSameSound + 0.4, [12, 7, 15], [-1, 0, -2], 44); K(tBrakes + 0.1, [10.6, 2.0, 6.4], [1.4, 0.7, -0.6], 42); K(tCrunch + 0.4, [10.0, 1.9, 6.3], [1.8, 0.6, -0.6], 40); K(tSilence + 0.6, [10.0, 2.1, 6.0], [6.4, 0.1, 2.4], 38); K(tSilence + 1.05, [6.0, 3.4, 7.6], [-3.0, 1.2, -5.0], 42);
K(tCyclist - 0.2, [-9.4, 2.8, -13.2], [-4.0, 0.9, -7.0], 44); K(tTurningTruck + 0.7, [-9.0, 2.6, -12.5], [-3.8, 0.7, -5.4], 42);
K(tCarRear + 0.3, [-20.5, 2.8, 8.0], [-21.0, 0.8, 1.8], 48); K(tYellowLight + 0.9, [-20.0, 2.5, 7.8], [-20.6, 0.8, 1.8], 46);
K(tPed + 0.5, [9.4, 2.0, 18.6], [3.0, 1.0, 11.8], 42); K(tMetDriver + 0.4, [8.6, 1.7, 12.6], [2.2, 0.9, 12.6], 42); K(tRacing + 0.6, [8.3, 1.8, 12.2], [2.0, 0.9, 12.4], 44);
// -- town hall: meetings, maps, "more!"
K(tTownDid + 0.6, [-2, 8, 6], [HALL.x + 4.6, 3, HALL.z], 44); K(tMeetings - 0.55, [HALL.x + 4.6, 2.2, HALL.z + 4.4], [HALL.x + 4.6, 2.0, HALL.z - 3], 46); K(tMeetings - 0.15, [HALL.x + 4.6, 2.05, HALL.z - 1.6], [HALL.x + 3.0, 1.7, HALL.z - 6], 50);
K(tMeetings + 0.55, [HALL.x + 4.0, 2.3, HALL.z - 3.4], [HALL.x, 1.5, HALL.z - 6.2], 50); K(tMaps + 0.4, [HALL.x + 2.0, 2.4, HALL.z - 7.4], [HALL.x - 1.0, 2.5, HALL.z - 12.7], 48); K(tAskedMore + 0.4, [HALL.x + 0.4, 2.2, HALL.z - 6.2], [HALL.x - 5.8, 2.2, HALL.z - 10.2], 50);
K(tExpected - 0.1, [HALL.x + 3.6, 2.2, HALL.z - 3.0], [HALL.x + 4.6, 2.1, HALL.z + 4], 50); K(tExpected + 0.35, [HALL.x + 4.6, 2.1, HALL.z - 0.8], [HALL.x + 4.8, 2.4, HALL.z + 6], 50); K(tExpected + 0.8, [HALL.x + 4.6, 2.6, HALL.z + 3.6], [-3, 3.2, -15], 46);
K(tMoreLights + 0.5, [2.0, 5.2, -27.5], [-2.8, 3.4, -15.5], 44); K(tMoreSigns + 0.4, [4.6, 4.8, -28.0], [-4.5, 2.4, -18], 46); K(tBigger + 0.6, [8.4, 3.8, -25.2], [5.6, 1.6, -15], 44); K(tCamera + 0.5, [9.0, 5.6, -22.4], [-1.0, 4.4, -15.0], 40);
// -- "Instead": back into Hans's office, edit the model
K(tInstead + 0.35, [WIN.x - 5.4, 6.0, WIN.z - 0.6], [WIN.x + 3, 5.3, WIN.z], 46); K(tInstead + 0.75, [WIN.x - 1.6, 5.5, WIN.z - 0.1], [WIN.x + 4, 5.0, WIN.z], 48); K(tInstead + 1.1, [WIN.x + 1.8, 5.5, WIN.z], [WIN.x + 4.4, 5.0, WIN.z], 50);
K(tTookLights + 0.4, [-44, 50, 34], [0, 6, 0], 40, { fr: 'model' }); K(tTookSigns + 0.3, [-36, 34, 30], [-4, 2, -6], 40, { fr: 'model' }); K(tTookLines + 0.3, [-24, 30, 20], [0, 0, 0], 42, { fr: 'model' }); K(tCurbs + 0.5, [-14, 22, 22], [6, 0, 6], 42, { fr: 'model' });
K(tOpenSq + 0.8, [-34, 40, 36], [0, 0, 0], 42, { fr: 'model' }); K(tShare + 0.3, [-58, 48, 30], [10, 8, 0], 44, { fr: 'model' });
K(tWorkers - 0.55, [WIN.x + 2.4, 5.55, WIN.z + 0.3], [WIN.x - 4, 5.2, WIN.z], 50); K(tWorkers - 0.15, [WIN.x - 1.0, 5.5, WIN.z], [WIN.x - 6, 4.6, WIN.z + 1], 50);
// -- night works, dawn, the brick square appears
K(tWorkers + 0.6, [WIN.x - 9, 5.5, WIN.z + 4], [0, 1.0, -4], 46); K(tJack + 0.3, [10.5, 3.2, -10.5], [2, 1.0, -6], 44); K(tMorning + 0.2, [8.0, 2.4, -2.0], [-2.0, 1.0, 4.0], 46); K(tGone + 0.6, [12, 8, 12], [0, 0.5, 0], 46);
K(tFlatSq + 0.5, [14, 10, 17], [0, 0, 0], 46); K(tFountainW + 0.3, [7.5, 3.6, 9.4], [0, 1.6, 0], 46); K(tNothing + 0.5, [10, 2.0, 12], [0, 1.2, 0], 50);
K(tNoLanes + 0.3, [14, 0.8, 3.5], [24, 0.2, 1.5], 50); K(tNoStripes + 0.4, [11.8, 0.9, -3.2], [10.6, 0.1, -12], 50); K(tNoBox + 0.6, [7.8, 1.6, 18.4], [5.85, 1.0, 14.8], 44);
K(tJustBig + 0.6, [12, 10, 24], [0, 0, 0], 46); K(tFourRoads + 0.8, [20, 26, 30], [0, 0, 0], 48); K(tNobodyTold + 1.2, [18, 30, 28], [0, 0, -2], 48);
// -- confusion, standoff, the letters
K(tLostMind + 0.8, [-10, 6, -6], [-18, 1.4, -18], 46); K(tNobodyKnew + 0.2, [9.6, 3.2, -12.2], [3.2, 1.0, -4.6], 52); K(tFirst + 0.4, [8.8, 3.0, -11.2], [2.6, 1.0, -4.0], 48);
K(tLetters + 0.6, [-6, 6, -10], [HALL.x, 6.5, HALL.z], 46); K(tSackful + 0.6, [-13, 3.4, -15], [HALL.x - 2, 1.6, HALL.z + 3.6], 46);
K(dOld - 0.3, [-19.4, 1.5, -19.4], [-20.0, 1.3, -22.4], 38); K(L1('d01') - 0.2, [-19.0, 1.5, -19.2], [-19.6, 1.3, -22.4], 36); K(dMom - 0.15, [-17.1, 1.55, -19.0], [-17.5, 1.3, -22.0], 38);
K(dGrump + 0.2, [-14.2, 1.7, -19.0], [-14.9, 1.5, -22.4], 40); K(L1('d03') + 0.2, [-14.6, 2.1, -16.8], [-12.4, 1.4, -21.6], 48);
// -- the mayor's office
K(tCarefully - 0.6, [HALL.x, 6.3, HALL.z + 5.0], [HALL.x, 6.0, HALL.z - 2], 46); K(tCarefully - 0.1, [HALL.x, 6.15, HALL.z + 1.4], [HALL.x, 5.9, HALL.z - 4], 48); K(tCarefully + 0.35, [HALL.x + 1.9, 6.1, HALL.z - 1.8], [HALL.x, 5.6, HALL.z - 6.8], 50);
K(dMayor + 0.2, [HALL.x + 2.0, 6.05, HALL.z - 3.0], [HALL.x, 5.75, HALL.z - 6.9], 40); K(L1('d04') - 0.2, [HALL.x + 1.4, 6.0, HALL.z - 4.0], [HALL.x, 5.8, HALL.z - 6.9], 34);
K(tShrugged + 0.1, [HALL.x - 0.4, 6.2, HALL.z - 5.0], [HALL.x + 0.9, 5.8, HALL.z - 3.4], 44); K(dHans1 + 0.3, [HALL.x - 1.4, 6.15, HALL.z - 5.8], [HALL.x + 0.85, 5.75, HALL.z - 3.5], 40); K(L1('d05') - 0.2, [HALL.x - 1.2, 6.1, HALL.z - 5.4], [HALL.x + 0.85, 5.8, HALL.z - 3.5], 34);
// -- green light street
K(tHereMeant - 0.05, [HALL.x - 0.2, 6.05, HALL.z - 2.0], [HALL.x, 6.1, HALL.z + 6], 50); K(tHereMeant + 0.35, [HALL.x, 6.3, HALL.z + 2.4], [HALL.x + 4, 5.5, HALL.z + 20], 50);
K(tThinkGreen + 0.35, [-6, 18, 12], [-2.6, 4, XS - 6], 46); K(tTellsYou + 0.2, [-3.2, 6.2, XS - 13], [-2.6, 5.1, XS - 7.2], 40);
K(tSpeedUp + 0.3, [0.4, 1.25, -1.6], [-0.1, 1.15, -0.34], 46, { fr: 'carG' }); K(tStopWatching + 0.6, [0.2, 1.3, -1.5], [-0.1, 1.15, -0.34], 44, { fr: 'carG' });
K(tOldMan + 0.5, [1.4, 1.5, -2.6], [-6.0, 1.3, XS - 4.5], 44, { fr: 'carG', gfr: null }); K(tKidBike + 0.4, [1.6, 1.5, -2.2], [12, 1.2, XS + 1.2], 44, { fr: 'carG', gfr: null });
K(tCircle + 0.2, [-0.42, 1.3, -0.55], [-2.7, 4.6, XS - 7.25], 32, { fr: 'carG', gfr: null }); K(tFeelSafe - 0.1, [-0.4, 1.29, -0.5], [-2.7, 4.6, XS - 7.25], 26, { fr: 'carG', gfr: null });
K(tFeelSafe + 0.6, [2.8, 1.35, -0.2], [-0.05, 1.2, -0.34], 40, { fr: 'carG' }); K(tEvenWhen - 0.3, [3.0, 1.4, -0.1], [-0.05, 1.2, -0.34], 40, { fr: 'carG' });
K(tEvenWhen + 0.5, [3.2, 3.0, XS + 6.5], [-1.0, 1.0, XS - 1.0], 44); K(tEverySign + 0.6, [3.4, 6.5, XS - 4], [-4, 2.4, XS - 6], 46); K(tThinking + 0.4, [0.2, 2.6, XS - 0.8], [-1.7, 1.55, XS - 4.0], 44); K(tLessThinking + 0.6, [0.0, 2.7, XS - 1.4], [-1.7, 1.55, XS - 4.0], 38); K((tLessThinking + tEverSeen) / 2 + 0.65, [2.0, 9.8, XS + 0.5], [22, 0.8, 80], 48);
// -- supermarket parking lot
K(tEverSeen + 0.7, [10, 9, XS + 6], [44, 0, 98], 48); K(tNoLightsLot + 0.4, [24, 5.5, 84], [46, 0.6, 106], 50); K(tKidBall + 0.4, [27.5, 2.9, 88.5], [33.5, 0.6, 99], 46); K(tCarts + 0.5, [43, 3.4, 114], [46.5, 0.8, 126.4], 46);
K(tReversing + 0.5, [58, 2.6, 92], [62, 0.8, 104], 46); K(tCrawls + 0.4, [60, 3.2, 112], [44, 0.8, 104], 48); K(tWatches + 0.4, [52, 2.0, 108], [46, 1.2, 104], 44); K(tWaves + 0.5, [40, 2.2, 112], [34, 1.2, 106], 46);
K(tNobodyNeeds + 0.6, [30, 7, 120], [46, 0, 100], 48); K(tLotTells + 0.6, [24, 14, 118], [44, 0, 98], 48); K(tTurnedLot + 1.0, [14, 32, 70], [0, 0, 10], 50); K(tSinceNothing + 1.0, [-2, 22, 38], [-6, 0, 6], 48);
K(tSlowedDown + 0.4, [-6, 9, 20], [-12, 1, 6], 46); K(tEyeEye + 0.6, [-11.0, 3.0, 14.6], [-16, 1.2, 4.0], 44);
// -- the eye contact
K(tPredicted + 0.6, [-12.6, 2.0, 11.4], [-15.2, 1.3, 7.4], 40); K(tEyeContact + 0.2, [-14.3, 1.5, 9.2], [-15.2, 1.45, 7.45], 26); K(tDriverRolls + 0.2, [-12.2, 1.9, 11.6], [-19, 1.1, 2.6], 46);
K(tStrollerW + 0.4, [-12.6, 1.8, 10.6], [-18.0, 1.1, 2.4], 42); K(tRightOfWay + 0.4, [-14.4, 1.5, 5.0], [-18.6, 1.2, 2.0], 40); K(tNeither + 0.2, [-14.8, 1.5, 4.4], [-15.2, 1.4, 7.4], 40);
K(tLooksHer - 0.1, [0.4, 1.25, 1.75], [-0.05, 1.18, -0.34], 36, { fr: 'carEye' }); K(tLooksHim - 0.05, [0.25, 1.25, 1.7], [-0.05, 1.18, -0.34], 34, { fr: 'carEye' });
K(tLooksHim + 0.25, [-15.8, 1.5, 4.8], [-15.2, 1.45, 7.4], 34); K(tTwoFingers - 0.35, [-15.9, 1.5, 4.6], [-15.2, 1.45, 7.4], 30);
K(tTwoFingers + 0.05, [1.2, 1.45, 0.9], [0.0, 1.2, -0.34], 44, { fr: 'carEye' }); K(tNods - 0.1, [1.3, 1.5, 1.0], [0.0, 1.2, -0.34], 42, { fr: 'carEye' });
K(tNods + 0.4, [-11.6, 2.2, 9.6], [-16, 1.0, 2.0], 46); K(tThreeSec + 0.4, [-11.2, 2.4, 6.0], [-16, 1.0, 1.0], 46); K(tAgreeing + 0.6, [-10.4, 3.4, 9.0], [-16, 1.0, 1.0], 46);
K(tCyclistsDo + 0.6, [-2, 3, 16], [6, 1, 8], 48); K(tTruckDo + 0.6, [10, 3.6, 12], [12, 1.5, 0], 48); K(tOldLadies + 0.8, [14, 2.6, -6], [18, 1.2, -16], 44); K(tConversation + 0.4, [10, 8, 8], [0, 0, 0], 46); K(tConversation + 3.0, [6, 30, 34], [0, 0, 0], 46);
// -- the numbers, the red light with an empty road, the complaints
K(tYearLater + 0.6, [0, 8, 26], [0, 4, -10], 46); K(tThirdMore + 0.4, [-5.6, 3.6, -5.6], [-6, 3.4, -13], 44); K(tHalfCrashes + 0.3, [5.6, 3.6, -5.6], [6, 3.4, -13], 44); K(tMoreTraffic + 0.3, [-4.0, 3.8, -6.4], [-6, 3.5, -13], 44); K(tFewer + 0.2, [4.0, 3.8, -6.4], [6, 3.5, -13], 44);
K(tShorter + 0.6, [-2.5, 17, 30], [-1.7, 1, 56], 46); K(tRedLight2 + 0.4, [-4.8, 2.4, XS - 13.5], [-1.7, 1.2, XS - 6.8], 42); K(tEmptyRoad + 0.6, [-3.6, 2.3, XS - 12.6], [-1.7, 1.0, XS + 4], 44);
K(tStillSwore - 0.25, [-4.5, 8.0, 47.5], [12, 2.5, 44], 48); K(tStillSwore + 0.8, [-2, 14, 40], [-4, 1.5, 22], 48); K(tStrangest + 0.3, [-4.0, 2.6, 16.8], [-4.0, 1.8, 22.0], 46); K(tHated + 0.4, [-5.4, 2.1, 18.0], [-5.6, 1.6, 22.0], 44);
K(dShop - 0.2, [-8.6, 1.5, 19.0], [-9.0, 1.35, 21.6], 38); K(dNerv - 0.15, [-5.4, 1.55, 18.3], [-5.8, 1.45, 22.2], 40); K(dNerv + 0.95, [-6.6, 1.9, 17.4], [-4.8, 1.4, 21.8], 40);
K(dSweat - 0.1, [1.0, 2.3, 9.6], [1.3, 1.35, 13.2], 40); K(L1('d08') - 0.3, [1.1, 2.2, 10.0], [1.25, 1.35, 13.2], 34);   // in front of his windscreen: his sweaty face + hands on the wheel
K(tHeSaid + 0.2, [0.4, 1.8, 19.8], [-2.4, 1.6, 16.6], 44); K(dHans2 + 0.6, [-0.5, 1.75, 19.4], [-2.4, 1.6, 16.6], 38); K(L1('d09') - 0.2, [-0.9, 1.7, 19.0], [-2.4, 1.6, 16.6], 32);
K(tFeltDanger + 0.6, [6, 9, 20], [0, 3, 0], 46); K(tOldFelt + 0.6, [-6, 9, 20], [0, 3, 0], 46); K(tNumber + 0.6, [-10, 6, 18], [-16, 2.0, 21], 46); K((tNumber + tNeedSee) / 2 + 0.6, [-18.5, 7.0, 13.5], [-29, 1.6, 7.5], 46); K(tNeedSee + 0.6, [-27, 4.0, 4.0], [-31, 1.4, 6.8], 46);
// -- the backwards walk
K(tOneAfternoon + 0.6, [-27.5, 2.2, 2.2], [-32, 1.4, 6.8], 46); K(tEdge + 0.6, [-29.5, 2.1, 2.8], [-23, 1.4, 7.4], 44); K((tEdge + tRush) / 2 + 0.6, [-24.6, 2.6, 6.0], [-21, 1.4, 7.5], 44); K(tRush + 0.6, [-22.5, 3.4, 13.0], [-19, 1.4, 7.5], 44);
K(tFourDir + 0.8, [-8, 24, 30], [0, 0, 0], 48); K(tBikesWeave + 0.4, [9, 3.4, 14], [2, 1.0, 0], 48); K(tBuses + 0.3, [12, 3.0, -2], [0, 1.5, -8], 48);
K(tScooterW + 0.2, [0.6, 1.9, 3.4], [0, 1.4, 0], 44, { fr: 'sco' }); K(tLadder + 0.6, [0.2, 2.1, 3.6], [0.4, 1.8, 0], 46, { fr: 'sco' });
K((tLadder + tTurned) / 2 + 0.45, [-12, 3.2, 6.5], [-20.6, 1.6, 8.2], 44); K(tTurned + 0.3, [-25.2, 1.8, 11.6], [-20.6, 1.6, 8.2], 40); K(tBackFaced + 0.3, [-24.0, 1.75, 10.9], [-20.6, 1.6, 8.2], 34);
K(tClosedEyes + 0.3, [-22.4, 1.65, 9.2], [-20.6, 1.62, 8.2], 26); K(tStepped + 0.4, [-23.2, 1.75, 10.0], [-20.4, 1.55, 8.1], 34);
K(tFlowed + 0.5, [-4.6, 3.2, 3.2], [0.5, 1.2, -0.6], 46, { fr: 'hans' }); K(tNoHorn2 + 0.4, [-5.0, 3.4, 3.4], [0.5, 1.2, -0.6], 48, { fr: 'hans' });
K(tOneStep, [-2.3, 0.5, 0.9], [0.0, 0.35, 0.0], 42, { fr: 'hans' }); K(tAnother2 + 0.4, [-2.2, 0.55, 1.1], [0.0, 0.35, 0.0], 42, { fr: 'hans' });
K(tStoppedWriting + 0.3, [-20.2, 1.75, 12.8], [-23.0, 1.5, 10.8], 40); K(tStoppedWriting + 1.2, [-20.6, 1.7, 12.6], [-23.0, 1.5, 10.8], 36);
K(tTruckSlow + 0.3, [-4.6, 1.0, 2.2], [0.4, 1.4, -0.9], 46, { fr: 'hans' }); K(tFootSpare + 0.5, [-4.2, 0.9, 2.4], [0.8, 1.6, -0.9], 46, { fr: 'hans' });
K(tCycSwerved + 0.1, [-3.2, 1.4, 3.0], [0.6, 1.1, -0.6], 44, { fr: 'hans' }); K(tSmiled + 0.5, [-3.0, 1.5, 3.2], [1.2, 1.2, 0.6], 44, { fr: 'hans' });
K(tNobodyShouted + 0.3, [-6.5, 3.0, 5.5], [0.5, 1.2, 0], 46, { fr: 'hans' }); K(tMadeRoom + 0.6, [-3, 15, 9], [1, 0, 0], 48, { fr: 'hans' }); K(tHallway + 0.6, [-1, 18, 7], [0.5, 0, -0.5], 48, { fr: 'hans' });
K(tWalkedFountain + 0.6, [-10.4, 1.8, 6.0], [-5.3, 1.5, 2.1], 44); K(tOpenedEyes + 0.3, [-8.2, 1.7, 3.6], [-5.25, 1.62, 2.05], 32); K(tTurnedAround + 0.2, [-5.8, 1.7, 5.6], [-5.25, 1.6, 2.05], 36); K(tTurnedAround + 0.9, [-2.6, 1.75, 4.2], [-5.25, 1.6, 2.05], 38);
K(dRep - 0.3, [-3.0, 1.8, 1.9], [-6.6, 1.35, 1.0], 38); K(L1('d10') + 0.1, [-3.1, 1.8, 2.0], [-6.6, 1.35, 1.0], 36); K(dHans3 + 0.25, [-6.6, 1.75, 5.0], [-5.25, 1.6, 2.05], 40); K(dHans3 + 0.6, [-8.6, 2.3, 5.2], [-5.45, 1.5, 1.85], 30); K(L1('d11') - 0.2, [-8.4, 2.3, 5.0], [-5.45, 1.5, 1.85], 27);
// -- epilogue: the name, shared space, Europe, the highway, home
K(tReally + 0.6, [-9.6, 3.0, 8.6], [-6.0, 1.6, 2.6], 40); K(tHisName + 0.6, [-4, 8, 16], [-4, 5, 0], 46); K(tNetherlands + 0.6, [0, 11, 20], [-2, 5, 0], 46);
K(tReallyDid + 1.4, [8, 20, 28], [0, 2, 0], 46); K(tWalkBack2 + 1.4, [14, 26, 24], [0, 3, 0], 46); K(tSharedSpace + 0.6, [10, 22, 18], [0, 8, 0], 46);
K(tEurope - 0.6, [WIN.x - 5.0, 6.2, WIN.z - 0.4], [WIN.x + 3, 5.5, WIN.z], 46); K(tEurope - 0.2, [WIN.x - 1.6, 5.5, WIN.z], [WIN.x + 4, 5.6, WIN.z + 0.4], 48); K(tEurope + 0.25, [WIN.x + 2.0, 5.6, WIN.z + 0.4], [WIN.x + 9.4, 5.9, WIN.z + 0.6], 46);
K(tBritain + 0.2, [WIN.x + 5.4, 5.85, WIN.z + 0.6], [WIN.x + 9.4, 5.75, WIN.z + 0.8], 40); K(tFurther + 0.4, [WIN.x + 5.0, 5.9, WIN.z + 0.4], [WIN.x + 9.4, 5.8, WIN.z + 0.6], 44);
K(tNotEvery + 0.3, [WIN.x + 1.2, 5.6, WIN.z], [WIN.x - 4, 5.6, WIN.z], 48); K(tNotEvery + 0.7, [WIN.x - 2.4, 6.0, WIN.z], [WIN.x - 10, 4, WIN.z + 6], 48);
K(tHighway - 0.2, [30, 60, 110], [20, 4, 232], 46); K(tHighway + 0.9, [40, 14, 212], [10, 3.5, 232], 46); K(tMiddleTown + 0.4, [24, 12, 214], [0, 3, 232], 48);
K(tMiddleTown + 2.2, [0.5, 26, 175], [-1.7, 4, 90], 48); K(tSafestThing + 0.4, [0.5, 10.5, 110], [-2, 4, 64], 46); K(tGreenEnd - 0.85, [0.0, 10.8, 66], [-2.7, 5.15, XS - 7.25], 44); K(tGreenEnd + 0.1, [-0.6, 6.0, 48], [-2.7, 5.15, XS - 7.25], 40);
K(tRoadYours + 0.1, [-3.4, 5.6, 54.0], [-2.7, 5.15, XS - 7.25], 30); K(tOnlyPeople - 0.6, [-1.5, 6.5, 30], [-15, 1.5, 6], 46); K(tOnlyPeople + 0.6, [-12.2, 2.0, 11.0], [-17.4, 1.2, 3.2], 44);
K(tTheirs + 0.6, [-11.4, 2.4, 11.8], [-16.4, 1.2, 3.4], 44); K(DUR - 0.8, [-4, 20, 30], [-8, 2, 0], 50); K(DUR + 1, [0, 26, 34], [-6, 4, 0], 50);
KEYS.sort((a, b) => a.t - b.t);
KEYS.sort((a, b) => a.t - b.t);
// ================================================================ background traffic run (after the camera keys, so cars can avoid the camera)
// the camera is an obstacle too: background traffic never drives through a low camera (it was producing frames from inside cars)
const SIMKEYS = await (await fetch('/audio/camkeys_sim.json')).json();   // camera path the traffic was simulated against (frozen with the main render): later camera polish never changes the traffic
sim.hero(t => { const c = camAt(t, SIMKEYS); if (!c || c.p.y > 3.4) return null; return { x: c.p.x, z: c.p.z, r: 0.9, noBike: c.p.y > 2.05 }; }, 0.9, { vehOnly: true });
// camera-foreground veto: background vehicles that would cross these zones in these windows are dropped (they block key beats)
const VETO = [{ t0: 34.4, t1: 36.2, x0: 3.6, x1: 12.5, z0: -0.4, z1: 4.6 }];
const vetoHit = a => { if (a.kind === 'walk') return false; for (const v of VETO) for (let f = Math.floor(v.t0 * FPS); f <= Math.ceil(v.t1 * FPS); f++) { const s = a.S[f]; if (s == null || s < 0) continue; const p = a.route.at(s); if (p.x > v.x0 && p.x < v.x1 && p.z > v.z0 && p.z < v.z1) return true; } return false; };
sim.run(t => t > tNightIn ? null : signals(t, sigScript));
// assign pooled vehicles to sim agents (interval scheduling per type, heroes reserve their vehicles)
const reserved = new Map(); for (const h of HERO) { if (!reserved.has(h.veh)) reserved.set(h.veh, []); reserved.get(h.veh).push([h.t0 - 0.5, h.t1 + 0.5]); }
const busyUntil = new Map(); const freeAt = (v, a, b) => { const rs = reserved.get(v) || []; if (rs.some(([x, y]) => a < y && b > x)) return false; return (busyUntil.get(v) ?? -99) < a; };
for (const a of sim.agents) { if (a.kind === 'walk') continue; let f0 = -1, f1 = -1; for (let i = 0; i < a.S.length; i++) if (a.S[i] >= 0) { if (f0 < 0) f0 = i; f1 = i; } if (f0 < 0) continue; const t0 = f0 / FPS, t1 = f1 / FPS; a.tA = t0; a.tB = t1;
  const list = a.kind === 'bike' ? pool.bike : pool[a.type] || pool.hatch; const v = list.find(v => freeAt(v, t0 - 0.2, t1 + 0.2)); if (v) { a.veh = v; busyUntil.set(v, t1 + 0.3); } }
// drop agents that got no vehicle (they would be invisible obstacles), re-run, re-assign
for (let pass = 0; pass < 4; pass++) { if (pass > 0 && !sim.agents.some(a => a.kind !== 'walk' && a.veh && vetoHit(a))) break; const keep = sim.agents.filter(a => a.kind === 'walk' || (a.veh && !vetoHit(a))); keep.forEach((a, i) => { a.id = i; a.veh = null; }); sim.agents = keep; sim.run(t => t > tNightIn ? null : signals(t, sigScript)); busyUntil.clear();
  for (const a of sim.agents) { if (a.kind === 'walk') continue; let f0 = -1, f1 = -1; for (let i = 0; i < a.S.length; i++) if (a.S[i] >= 0) { if (f0 < 0) f0 = i; f1 = i; } if (f0 < 0) continue; const t0 = f0 / FPS, t1 = f1 / FPS; a.tA = t0; a.tB = t1; const list = a.kind === 'bike' ? pool.bike : pool[a.type] || pool.hatch; const v = list.find(v => freeAt(v, t0 - 0.2, t1 + 0.2)); if (v) { a.veh = v; busyUntil.set(v, t1 + 0.3); } } }
const walkAgents = sim.agents.filter(a => a.kind === 'walk'); const wBusy = new Map();
for (const a of walkAgents) { let f0 = -1, f1 = -1; for (let i = 0; i < a.S.length; i++) if (a.S[i] >= 0) { if (f0 < 0) f0 = i; f1 = i; } if (f0 < 0) continue; a.tA = f0 / FPS; a.tB = f1 / FPS; const c = WALKERS.find(c => (wBusy.get(c) ?? -99) < a.tA - 0.2); if (c) { a.card = c; wBusy.set(c, a.tB + 0.3); } }
window.simStats = () => ({ agents: sim.agents.length, assigned: sim.agents.filter(a => a.veh || a.card).length });
// ================================================================ extra set pieces
import { sign as mkSign, lightPole as mkPole } from '/web/props.js';
// "more!" — extra stacked heads, extra signs, the camera
const moreHeads = []; for (const p of POLES.slice(0, 4)) { for (let k = 0; k < 3; k++) { const h = new THREE.Group(); const hb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.7, 0.42), new THREE.MeshStandardMaterial({ color: 0x16161c, roughness: 0.4 })); h.add(hb);
    [['#ff1a10', 0.52], ['#ffb000', 0], ['#20ff60', -0.52]].forEach(([c, y], j) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(j === (k % 3) ? 2.2 : 0.25), toneMapped: false })); l.position.set(0, y, 0.215); h.add(l); });
    h.position.set(0, 3.2 + 1.85 * (k + 1), 0.3); h.userData.k = k; h.traverse(m => { if (m.isMesh) m.userData.outlineParameters = { visible: false }; }); p.add(h); moreHeads.push(h); } }
const extraSigns = []; [['30', -9.4, -17.2], ['yield', -10.6, -16.4], ['keepR', -11.6, -17.6], ['slow', 9.6, -16.8], ['watch', 10.6, -17.6], ['noentry', 12, -16.2], ['ped', -9.6, 16.4], ['bike', 10.4, 16.8], ['30', 11.8, 17.6], ['yield', -12, 17.4], ['watch', -16.6, -9.4], ['slow', 16.6, 9.6], ['keepL', 16.8, -10.4], ['noentry', -16.6, 10.6]].forEach(([k, x, z], i) => { const s = mkSign(k, x, z, Math.atan2(-x, -z) + Math.PI, 2.2 + (i % 4) * 0.4, 0.95); s.userData.extra = true; extraSigns.push(s); });
const XSIGNS = []; [['30', -6.4, XS - 7.6], ['slow', -7.4, XS - 7.2], ['watch', -8.4, XS - 7.9], ['yield', 6.2, XS + 7.2], ['keepR', 7.2, XS + 7.6], ['ped', -6.6, XS + 6.6], ['noentry', 6.4, XS - 7.0], ['bike', 8.2, XS - 6.4]].forEach(([k, x, z], i) => { const s = mkSign(k, x, z, z < XS ? Math.PI : 0, 2.5 + (i % 3) * 0.35, 0.9, GRP.town); XSIGNS.push(s); });
// the hubcap of "a long silence"
const hubcap = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 28), new THREE.MeshStandardMaterial({ color: 0xb8bec8, metalness: 0.85, roughness: 0.38 })); scene.add(hubcap); hubcap.castShadow = true;
// chart boards for "a year later"
const chartTex = (kind) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 768; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.kind = kind; t.userData.c = c; return t; };
const boards = ['cars', 'crash'].map((k, i) => { const t = chartTex(k); const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.9), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, color: 0xb8b4ac })); m.position.y = 3.6; g.add(m); const back = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.2, 0.12), new THREE.MeshStandardMaterial({ color: 0x1a1a24, roughness: 0.5 })); back.position.set(0, 3.6, -0.08); g.add(back);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.8, 10), new THREE.MeshStandardMaterial({ color: 0x2a2c38 })); leg.position.set(s * 2.2, 0.9, -0.1); g.add(leg); } g.position.set(i ? 6 : -6, 0.16, -13); g.traverse(o => { if (o.isMesh) o.userData.outlineParameters = { visible: false }; }); scene.add(g); g.userData.tex = t; g.userData.last = ''; return g; });
function drawBoard(b, prog, pulse) { const t = b.userData.tex, c = t.userData.c, g = c.getContext('2d'); const key = t.userData.kind + (prog * 20 | 0) + (pulse * 5 | 0); if (key === b.userData.last) return; b.userData.last = key;
  const cars = t.userData.kind === 'cars'; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 1024, 768); g.fillStyle = cars ? '#00a060' : '#e8102e'; g.fillRect(0, 0, 1024, 150); g.fillStyle = '#fff'; g.font = '900 96px Nunito'; g.textAlign = 'center'; g.fillText(cars ? 'CARS  +⅓' : 'CRASHES  −½', 512, 112);
  g.font = '900 54px Nunito'; g.fillStyle = '#1a1220'; g.textAlign = 'left'; g.fillText('BEFORE', 40, 300); g.fillText('AFTER', 40, 560);
  const icon = (x, y, crash) => { g.save(); g.translate(x, y); if (crash) { g.fillStyle = '#e8102e'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 26 : 56; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = '#ffd000'; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); }
    else { g.fillStyle = '#1a5ad8'; g.beginPath(); g.roundRect(-46, -20, 92, 34, 12); g.fill(); g.beginPath(); g.roundRect(-26, -42, 52, 28, 10); g.fill(); g.fillStyle = '#1a1220'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 26, 16, 12, 0, 7); g.fill(); } } g.restore(); };
  const nB = cars ? 6 : 8, nA = cars ? 6 + Math.round(2 * prog) : 8 - Math.round(4 * prog); for (let i = 0; i < nB; i++) icon(300 + i * 92, 280, !cars); for (let i = 0; i < nA; i++) icon(300 + i * 92, 540, !cars);
  if (pulse > 0) { g.strokeStyle = cars ? '#00a060' : '#e8102e'; g.lineWidth = 16 * pulse; g.strokeRect(8, 8, 1008, 752); } t.needsUpdate = true; }
// labels (big 3D words)
const labName = label('HANS MONDERMAN', '#ffe14a', '#ff8a00'), labRole = label('TRAFFIC ENGINEER · NETHERLANDS', '#ffffff', '#cfe6ff'), labShared = label('SHARED SPACE', '#7aff8a', '#00b050');
const labFD = label('FELT DANGEROUS', '#ff8a7a', '#e8102e'), labSafe = label('= SAFE', '#9aff9a', '#00a050'), labFS = label('FELT SAFE', '#9aff9a', '#00a050'), labDang = label('= DANGEROUS', '#ff8a7a', '#e8102e');
// ghost markings for "No lanes. No stripes." (flash and fade over the new brick)
const ghost = new THREE.Mesh(MARK.mesh.geometry, new THREE.MeshBasicMaterial({ map: MARK.tex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false })); ghost.position.y = 0.175; ghost.userData.outlineParameters = { visible: false }; scene.add(ghost);
// parking lot: parked cars, crawling cars, the kid's ball, the cart train
const LOT = LAY.LOT; const parked = []; const slotX = k => LOT.x0 + 4 + k * 2.8 + 1.4; const rowsZ = [[LOT.z0 + 12.5, 1], [LOT.z0 + 36.5, -1], [LOT.z0 + 46.5, 1], [LOT.z0 + 60.5, -1]];
const parkedSpec = [[0, 1], [0, 2], [0, 4], [0, 7], [0, 9], [0, 12], [0, 15], [0, 18], [0, 22], [1, 0], [1, 3], [1, 6], [1, 10], [1, 13], [1, 17], [1, 20], [1, 24], [2, 2], [2, 5], [2, 8], [2, 11], [2, 16], [2, 19], [3, 1], [3, 4], [3, 9], [3, 14], [3, 21]];
const lineRoute = (a, b) => polyRoute([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b]);
parkedSpec.forEach(([row, k], i) => { const c = new Car('hatch', CARCOLS[(i * 5) % CARCOLS.length]); const [z, d] = rowsZ[row]; const x = slotX(k); c.place(lineRoute([x, z - d * 3], [x, z + d * 3]), 3); c.grp.visible = false; parked.push(c); });
const revCar = parked[13]; const revRoute = lineRoute([slotX(13), rowsZ[1][0] + 3.0], [slotX(13) + 1.2, LOT.z0 + 22]); revCar.revRoute = revRoute;
const lotCar1 = pool.hatch[9], lotCar2 = pool.hatch[10], lotCar3 = pool.hatch[12]; const aisle1 = polyRoute([[LOT.x0 - 6, LOT.z0 + 24], [LOT.x1 + 4, LOT.z0 + 24]]), aisle2 = polyRoute([[LOT.x1 + 4, LOT.z0 + 53], [LOT.x0 - 6, LOT.z0 + 53]]);
const hL1 = hero(lotCar1, aisle1, [[tEverSeen - 0.5, 4], [tKidBall, 20], [tKidBall + 0.5, 21.5], [tCarts, 21.5], [tCrawls, 26], [tLotTells + 1, 44], [tTurnedLot + 4, 70]], tEverSeen - 0.5, tTurnedLot + 4, { brake: t => ramp(t, tKidBall, tKidBall + 0.3) * (1 - ramp(t, tCarts, tCarts + 0.3)) });
const hL2 = hero(lotCar2, aisle1, [[tEverSeen - 0.5, 60], [tReversing, 54], [tReversing + 0.6, 52.8], [tWaves + 0.4, 52.8], [tLotTells + 1, 70], [tTurnedLot + 4, 90]], tEverSeen - 0.5, tTurnedLot + 4, { brake: t => ramp(t, tReversing, tReversing + 0.5) * (1 - ramp(t, tWaves + 0.4, tWaves + 0.7)) });
const hL3 = hero(lotCar3, aisle2, [[tEverSeen - 0.5, 6], [tCrawls, 22], [tLotTells + 1, 40], [tTurnedLot + 4, 60]], tEverSeen - 0.5, tTurnedLot + 4);
lotCar2.driver.act([{ t: 0, pose: 'steer', face: 'alert' }, { t: tWaves, pose: 'waveThru', face: 'polite' }]); lotCar1.driver.act([{ t: 0, pose: 'steer', face: 'alert' }, { t: tKidBall + 0.2, face: 'shock', pose: 'grip' }, { t: tWatches, face: 'alert', pose: 'steer' }]);
revCar.driver = new Char2('lady', 380); revCar.body.add(revCar.driver.root); allCards.push(revCar.driver); revCar.driver.act([{ t: 0, pose: 'steer', face: 'glazed', look: [0, -0.8] }, { t: tReversing + 1.4, face: 'sheepish', pose: 'waveThru', look: [0.6, 0] }]);
const ballP = t => { const u = ramp(t, tKidBall - 0.3, tKidBall + 1.6); return V(lerp(slotX(5) + 1.4, slotX(6) + 0.2, u), 0.16 + Math.abs(Math.sin(u * 9)) * 0.35 * (1 - u), lerp(rowsZ[1][0] - 1.5, LOT.z0 + 18, u)); };
const kidP = t => { const u = ramp(t, tKidBall - 0.1, tKidBall + 1.9); return { x: lerp(slotX(5) + 0.6, slotX(6), u), z: lerp(rowsZ[1][0] - 0.2, LOT.z0 + 19.5, u), phase: u * 22 }; };
const cartP = t => { const u = ramp(t, tCarts - 1.2, tWaves + 2); return { x: lerp(LOT.x0 + 28, LOT.x0 + 54, u), z: LOT.z0 + 54.4 }; };   // in the open aisle in front of the store (was inside the building)
// highway traffic (simple, fast)
const hwyCars = []; for (let i = 0; i < 12; i++) { const c = new Car(i % 5 === 0 ? 'van' : 'hatch', CARCOLS[(i * 3 + 1) % CARCOLS.length]); hwyCars.push(c); }
const hwyRoutes = [-6.2, -2.9, 2.9, 6.2].map((dz, i) => polyRoute(i < 2 ? [[400, LAY.HWY + dz], [-400, LAY.HWY + dz]] : [[-400, LAY.HWY + dz], [400, LAY.HWY + dz]]));
// particles
const dust = new Puffs(300), sparks = new Puffs(300, { additive: true }), paper = new Puffs(260), splash = new Puffs(10);
// ================================================================ events for the sound design
ev(tRipped + 0.12, 'rip'); ev(tLight0 + 1.62, 'clang'); ev(tLight0 + 0.5, 'whoosh'); for (const [tp, k] of PASSES) ev(tp - 0.7, k); ev(tClosed0 - 0.45, 'whoosh'); ev(tEngineer - 0.1, 'whoosh'); ev(tSwapModel, 'dive'); ev(tBeeped, 'beep'); ev(tBeeped + 0.55, 'beep'); ev(tSafeX - 0.2, 'beep');
ev(tBrakes, 'screech'); ev(tCrunch, 'crunch'); ev(tSilence + 0.2, 'hubcap'); ev(tHit1, 'clang'); ev(tBonk, 'bonk'); ev(tStopR - 0.55, 'screech'); ev(tStopR, 'thud'); ev(tMeetings - 0.2, 'whoosh'); ev(tMeetings + 0.3, 'murmur');
ev(tMoreLights, 'pop'); ev(tMoreSigns, 'pops'); ev(tBigger + 0.3, 'stretch'); ev(tCamera + 0.1, 'whirr'); ev(tInstead + 0.6, 'whoosh'); ev(tTookLights, 'zip'); ev(tTookSigns, 'flick'); ev(tTookLines, 'erase'); ev(tCurbs, 'thunk'); ev(tOpenSq + 0.4, 'sparkle');
ev(tWorkers - 0.2, 'whoosh'); ev(tWorkers + 0.5, 'jackhammer'); ev(tMorning, 'timelapse'); ev(tReveal, 'bricks'); ev(tFountainW, 'fountain'); ev(tNobodyKnew + 0.4, 'hmm'); ev(tLetters, 'paper'); ev(tSackful, 'thud'); ev(tCarefully - 0.4, 'whoosh');
ev(tHereMeant + 0.2, 'whoosh'); ev(tThinkGreen + 0.4, 'ding'); ev(tEvenWhen - 0.15, 'screech'); ev(tEverySign + 0.3, 'pops'); ev(tEverSeen + 0.2, 'whoosh'); ev(tKidBall, 'boing'); ev(tCarts, 'rattle'); ev(tReversing, 'reverse'); ev(tTurnedLot + 0.2, 'whoosh');
ev(tThreeSec, 'tick'); ev(tYearLater + 0.4, 'pop'); ev(tShorter + 0.4, 'whoosh'); ev(tStillSwore + 0.6, 'whoosh'); ev(tFourDir + 0.4, 'whoosh'); ev(tScooterW, 'scooter'); ev(tClosedEyes, 'hush'); ev(tTruckSlow, 'truck'); ev(tCycSwerved, 'bell'); ev(tHisName + 0.3, 'title'); ev(tSharedSpace + 0.3, 'title');
ev(tEurope - 0.4, 'whoosh'); ev(tEurope + 0.6, 'pins'); ev(tBritain + 0.2, 'pins'); ev(tFurther + 0.2, 'pins'); ev(tNotEvery + 0.5, 'whoosh'); ev(tHighway - 0.2, 'highway'); ev(tMiddleTown + 0.5, 'whoosh'); ev(tGreenEnd + 0.3, 'ding');
// pops
pop({ t: tRipped + 0.15, text: 'RRRIP!', pos: V(14.6, 2.9, -5.2), size: 0.7 }); pop({ t: tBeeped, text: 'BEEP!', pos: V(5.85, 1.75, 14.9), size: 0.28, life: 0.5 }); pop({ t: tBeeped + 0.55, text: 'BEEP!', pos: V(5.6, 1.9, 14.9), size: 0.28, life: 0.5 });
pop({ t: tBrakes, text: 'SCREEECH!', pos: V(2.4, 2.1, 5.0), size: 0.8, fill: '#ffffff', fill2: '#ffd000' }); pop({ t: tCrunch, text: 'CRUNCH!', pos: V(1.6, 1.9, -0.8), size: 0.9, fill: '#ff8a5a', fill2: '#e8102e' });
pop({ t: tHit1 + 0.02, text: 'CLANG!', pos: () => V(-4.6, 1.8, -8.4), size: 0.8 }); pop({ t: tBonk, text: 'BONK!', pos: V(-19, 1.6, 1.7), size: 0.8 }); pop({ t: tStopR - 0.5, text: 'SCREEECH!', pos: V(2.2, 1.8, 13), size: 0.8, fill: '#ffffff', fill2: '#ffd000' });
pop({ t: tMeetings + 0.2, text: 'BLAH BLAH!', pos: V(-17.6, 2.6, -32.6), size: 0.42, life: 1.2, depth: 1 }); pop({ t: tAskedMore + 0.1, text: 'MORE!', pos: V(-23, 2.8, -35.6), size: 0.5, life: 1.0, depth: 1 });
pop({ t: tJack + 0.1, text: 'RAT-TAT-TAT!', pos: V(-4, 2.2, -8), size: 0.8, life: 1.3 }); pop({ t: tNobodyKnew + 0.4, text: '?', pos: V(-1.8, 2.6, -12.8), size: 0.8, life: 1.6 }); pop({ t: tNobodyKnew + 0.7, text: '?', pos: V(3.6, 2.6, -7.8), size: 0.8, life: 1.6 });
pop({ t: tEvenWhen - 0.15, text: 'SCREEECH!', pos: V(-1.7, 1.8, XS - 3), size: 0.8, fill: '#ffffff', fill2: '#ffd000' }); pop({ t: tKidBall + 0.3, text: 'BOING!', pos: () => ballP(tKidBall + 0.3).add(V(0, 0.8, 0)), size: 0.5 });
['SLOW!', 'STOP!', 'YIELD!', 'GO!', 'WAIT!', 'LEFT!', 'LOOK!', 'NO!'].forEach((w, i) => pop({ t: tEverySign + 0.2 + i * 0.32, text: w, pos: XSIGNS[i].position.clone().add(V(0, XSIGNS[i].children[1].position.y + 0.9, 0)), size: 0.45, life: 1.6 }));
pop({ t: tThinking + 0.2, text: 'AUTOPILOT', pos: V(-1.7, 2.4, XS - 4), size: 0.4, life: 1.6, fill: '#9adcff', fill2: '#1a5ad8' }); pop({ t: tLessThinking + 0.1, text: 'zzz', pos: V(-1.6, 2.2, XS - 3.8), size: 0.4, life: 1.6 });
pop({ t: tThreeSec + 0.05, text: '3 SECONDS', pos: V(-16.4, 2.8, 3.2), size: 0.5, life: 1.3, fill: '#ffffff', fill2: '#9adcff' }); pop({ t: tNoHorn + 0.05, text: 'NO HORN', pos: V(-18.5, 2.4, 1.6), size: 0.4, life: 0.8 });
// ================================================================ placement helpers
const PLACED = new Set();
const floorY = (x, z, t) => { if (afterVis(t) && Math.abs(x) < 26.4 && Math.abs(z) < 26.4) return 0.162;
  const inRoadNS = Math.abs(x) < 5.1, inRoadEW = Math.abs(z) < 5.1; if (Math.abs(x) < 26 && Math.abs(z) < 26) { if (inRoadNS || inRoadEW) return 0.008; return 0.15 * (1 - cornerSink(t)); }
  if ((inRoadNS && Math.abs(z) >= 26) || (inRoadEW && Math.abs(x) >= 26)) return 0.008; if (z > LAY.LOT.z0 - 1 && z < LAY.LOT.z1 + 1 && x > LAY.LOT.x0 && x < LAY.LOT.x1) return 0.012; return 0.15; };
let cornerSinkV = 0; const cornerSink = () => cornerSinkV;
const camNear = (p, R = 70) => camera.position.distanceTo(p) < R;
const _w = new THREE.Vector3(); const visibleCard = (c) => { c.root.getWorldPosition(_w); if (camera.position.distanceTo(_w) > 75) return false; const d = _w.clone().sub(camera.position); const f = new THREE.Vector3(); camera.getWorldDirection(f); return d.dot(f) > -2; };
function put(ch, x, y, z, t, o = {}) { PLACED.add(ch); if (ch.root.parent !== scene) { ch.root.parent?.remove(ch.root); scene.add(ch.root); } ch.root.visible = true; ch.root.position.set(x, y, z); ch.root.updateMatrixWorld(true); ch.place(x, y, z, t, { ...o, noDraw: o.noDraw ?? !visibleCard(ch) }); }
function putIn(ch, veh, t, o = {}) { if (!ch || !veh.grp.visible) return; PLACED.add(ch); if (ch.root.parent !== veh.body) { ch.root.parent?.remove(ch.root); veh.body.add(ch.root); } ch.root.visible = true; const sx = veh.T.seat; ch.root.position.set(sx[0], sx[1] - 0.242 * ch.L.h, sx[2]); veh.grp.updateMatrixWorld(true); ch.place(sx[0], sx[1] - 0.242 * ch.L.h, sx[2], t, { clipBelow: 0.62, shadow: false, ...o, noDraw: !visibleCard(ch) }); }
function putOnBike(ch, b, t, o = {}) { if (!ch || !b.grp.visible) return; PLACED.add(ch); if (ch.root.parent !== b.grp) { ch.root.parent?.remove(ch.root); b.grp.add(ch.root); } ch.root.visible = true; ch.root.position.set(-0.08, 0.92 - 0.27 * ch.L.h, 0); b.grp.updateMatrixWorld(true); ch.place(-0.08, 0.92 - 0.27 * ch.L.h, 0, t, { pedal: b.phase, shadow: false, ...o, noDraw: !visibleCard(ch) }); }
// ================================================================ per-frame: cast
const walkTo = (pts, t0, t1) => walker(pts, t0, t1, true);
const wHansIn = walkTo([[-36, 6.6], [-26, 6.8], [-20.6, 8.2]], tOneAfternoon - 0.5, tRush + 1.0), wRepIn = walkTo([[-38, 7.4], [-27, 7.6], [-23.0, 10.8]], tOneAfternoon - 0.3, tRush + 1.6), wRepRun = walkTo([[-23.0, 10.8], [-10.5, 5.6], [-6.6, 1.0]], tWalkedFountain + 1.4, dRep - 0.25);
function placeCast(t) { PLACED.clear(); const fy = (x, z) => floorY(x, z, t);
  // Hans x6
  if (t < tSwapBefore) { const p = hansFpos(t); put(hansF, p.x, fy(p.x, p.z), p.z, t, { walk: p.walk ? p.ph : null, jolt: tRipped + 0.04 }); }
  if ((t > tYouSee - 0.5 && t < tSwapModel + 0.6) || (t > tInstead - 0.5 && t < tWorkers + 0.3)) put(hansO, 32.1, 4.0, WIN.z + 0.45, t, { tint: [0.9, 0.86, 0.8] });
  if (t > tEurope - 1.5 && t < tNotEvery + 1.2) put(hansO, 34.2, 4.0, WIN.z + 2.0, t, { tint: [0.9, 0.86, 0.8] });
  if (t > tNightIn && t < tMorning + 0.6) put(hansN, -9.5, fy(-9.5, -9.5), -9.5, t, { tint: [0.75, 0.78, 0.95] });
  if (t > tMayorCalled && t < tHereMeant + 1) { const cM = camAt(t).p, hx = HALL.x + 0.85, hz = HALL.z - 3.5; put(hansM, hx, 4.45, hz, t, { tint: [0.92, 0.88, 0.82], back: ((cM.x - hx) * (HALL.x - hx) + (cM.z - hz) * (HALL.z - 6.9 - hz)) < 0 }); }
  if (t > tStillSwore && t < tNeedSee + 1) { const cS = camAt(t).p; put(hansS, -2.4, 0.162, 16.6, t, { back: ((cS.x + 2.4) * (-4.0 + 2.4) + (cS.z - 16.6) * (22.3 - 16.6)) < 0 }); }   /* listening to the protesters: from behind, we see his back */
  if (t > tOneAfternoon - 1) { let p, walk = null, back = false; if (t < tRush + 1.0) { const w = wHansIn(t); p = w; walk = w.moving ? w.phase : null; back = true; } else if (t < tWalkB0) { p = { x: -20.6, z: 8.2 }; back = t < tTurned + 0.35; }
    else if (t <= tWalkB1) { const h = hansBack(t); p = h; walk = h.moving ? h.phase : null; } else { p = { x: HWP[HWP.length - 1][0], z: HWP[HWP.length - 1][1] }; const cpH = camAt(t).p, rpH = wRepRun(t); back = ((cpH.x - p.x) * (rpH.x - p.x) + (cpH.z - p.z) * (rpH.z - p.z)) < 0; } put(hansW, p.x, 0.162, p.z, t, { walk, back }); }
  // mayor's office, council chamber, letter writers
  if (t > tMayorCalled && t < tHereMeant + 1) put(mayor, HALL.x, 4.45, HALL.z - 6.9, t, { tint: [0.92, 0.88, 0.82] });
  if (t > tTownDid && t < tExpected + 1.5) { const cp = [[-19.6, -31.0], [-15.0, -31.2], [-17.25, -34.6]]; coun.forEach((c, i) => put(c, cp[i][0], 0.25, cp[i][1], t, { tint: [0.92, 0.88, 0.82], hop: i === 2 ? tAskedMore : null })); const pp = [[-23.4, -35.6], [-22.0, -37.0], [-24.4, -33.8]]; prot.forEach((c, i) => put(c, pp[i][0], 0.25, pp[i][1], t, { tint: [0.92, 0.88, 0.82] })); }
  if (t > tLetters - 0.5 && t < tCarefully + 0.5) { put(oldL, -20.0, 0.162, -22.4, t); put(mom, -17.5, 0.162, -22.0, t, { jolt: dMom }); put(kid1, -18.5, 0.162, -21.5, t); put(kid2, -16.4, 0.162, -21.7, t, { hop: dMom + 0.4 }); put(grump, -14.9, 0.162, -22.4, t, { jolt: dGrump });
    const dz = Math.sin(t * 5) * 0.4; put(dancerA, -11.6 + dz, 0.162, -19.0, t, { hop: Math.floor(t * 1.6) / 1.6 }); put(dancerB, -10.4 - dz, 0.162, -19.4, t, { hop: Math.floor(t * 1.6) / 1.6 + 0.3 }); }
  // crash-3 pedestrian, confused townspeople, workers
  if (t > tPed - 1 && t < tTownDid + 1) { const x = pedX(t); put(pedW, x, 0.01, 11.4, t, { walk: t < tStopR ? t * 6 : null, jolt: tStopR }); }
  if (t > tLostMind - 1 && t < tLetters + 0.5) { const cp = [[-20.4, -14.0], [-22.6, -10.6], [-19.0, -17.0]]; conf.forEach((c, i) => put(c, cp[i][0], 0.162, cp[i][1], t)); }
  if (t > tNightIn && t < tMorning + 0.6) { const wp = [[-4.2, -9.6], [5.6, 8.8], [10.6, -3.2]]; work.forEach((c, i) => put(c, wp[i][0], fy(wp[i][0], wp[i][1]), wp[i][1], t, { tint: [0.8, 0.82, 0.98] })); }
  // green light street
  if (t > tThinkGreen - 1 && t < tEverSeen + 1) put(oldMan, -6.4, 0.12, XS - 4.8, t);
  // parking lot
  if (t > tEverSeen - 1 && t < tTurnedLot + 3) { const k = kidP(t); put(kidBall, k.x, 0.012, k.z, t, { walk: t > tKidBall - 0.1 && t < tKidBall + 1.9 ? k.phase : null, run: 1 }); const c = cartP(t); put(cartMan, c.x - 0.9, 0.012, c.z, t, { walk: t > tCarts - 1.2 && t < tWaves + 2 ? t * 7 : null }); }
  // eye contact + finale callback
  if (t > tStrollerW - 4 && t < tCyclistsDo + 2) { const p = t < tNods + 0.35 ? { x: -15.2, z: 7.4 } : strollerP(t); put(strollerW, p.x - 0.75, 0.162, p.z + 0.25, t, { walk: p.moving ? p.phase : null }); stroller.visible = true; stroller.position.set(p.x + 0.15, 0.162, p.z - 0.5); stroller.rotation.y = Math.PI / 2; }
  else if (t > tOnlyPeople - 5) { const p = t < tTheirs - 0.2 ? { x: -15.2, z: 7.4 } : strollerP2(t); put(strollerW, p.x - 0.75, 0.162, p.z + 0.25, t, { walk: p.moving ? p.phase : null }); stroller.visible = true; stroller.position.set(p.x + 0.15, 0.162, p.z - 0.5); stroller.rotation.y = Math.PI / 2; }
  else stroller.visible = false;
  if (t > tOldLadies - 2 && t < tConversation + 2) put(bagLady, 17.8, 0.162, -16.4, t);
  // complaints
  if (t > tStillSwore - 0.5 && t < tNeedSee + 0.6) { const pp = [[-3.6, 22.4], [-0.8, 23.0], [2.0, 22.4]]; prot2.forEach((c, i) => put(c, pp[i][0], 0.162, pp[i][1], t)); put(shopper, -9.0, 0.162, 21.6, t, { jolt: dShop }); put(nervousM, -5.8, 0.162, 22.2, t, { jolt: dNerv }); }
  // the walk: reporter + watchers
  if (t > tOneAfternoon - 1) { let p, walk = null; if (t < tRush + 1.6) { const w = wRepIn(t); p = w; walk = w.moving ? w.phase : null; } else if (t < tWalkedFountain + 1.4) p = { x: -23.0, z: 10.8 }; else { const w = wRepRun(t); p = w; walk = w.moving ? w.phase * 1.4 : null; } const cpR = camAt(t).p, hpR = hansBack(Math.min(Math.max(t, tWalkB0), tWalkB1)); const backR = t > tRush + 1.6 && ((cpR.x - p.x) * (hpR.x - p.x) + (cpR.z - p.z) * (hpR.z - p.z)) < 0;   /* camera behind her while she faces Hans: draw her from the back */
    put(rep, p.x, 0.162, p.z, t, { walk, run: walk != null && t > tWalkedFountain ? 1 : 0, back: backR });
    if (t < tReally + 2) { const wp = [[-24.4, 2.6], [-25.2, 0.6], [-23.6, -1.4]]; watchers.forEach((c, i) => put(c, wp[i][0], 0.162, wp[i][1], t, { hop: t > tWalkedFountain + 1 ? tWalkedFountain + 1 + i * 0.3 : null })); } }
  // walkers from the sim
  const CWP = camAt(t).p;
  for (const a of walkAgents) { if (!a.card || t < a.tA || t > a.tB) continue; const s = sim.at(a, t); if (s == null) continue; const p = a.route.at(s); if (PLACED.has(a.card)) continue; put(a.card, p.x, fy(p.x, p.z), p.z, t, { walk: s / 1.25 * Math.PI * 2 });
    /* a passer-by right at the lens becomes a huge cut-off face: fade them out inside ~3 m */ const dW = Math.hypot(p.x - CWP.x, p.z - CWP.z), kW = cl((dW - 1.9) / 1.2), M = a.card.mat; if (kW < 1) { M.opacity = kW; M.alphaTest = 0.02; a.card.root.visible = kW > 0.03; } else if (M.opacity !== 1) { M.opacity = 1; M.alphaTest = 0.5; } }
  // drivers + riders (vehicles placed in setState)
  for (const v of [...pool.hatch, ...pool.van, ...pool.bus, ...pool.truck]) if (v.grp.visible) putIn(v.driver, v, t, v.drvO || {});
  if (t > 114.3 && t < 117.6) carG.driver.root.visible = false;   // his own POV ('a little circle of colored glass'): the camera sits at his eyes
  if (revCar.grp.visible) putIn(revCar.driver, revCar, t); for (const b of pool.bike) if (b.grp.visible) putOnBike(b.rider, b, t);
  if (scooter.grp.visible) { PLACED.add(scooter.rider); scooter.rider.root.visible = true; scooter.rider.place(-0.3, 0.92 - 0.27 * scooter.rider.L.h, 0, t, { sit: 1, shadow: false, noDraw: !visibleCard(scooter.rider) }); }
  for (const c of allCards) if (!PLACED.has(c)) c.root.visible = false; }
// ================================================================ per-frame: world
const _m = new THREE.Matrix4(); let lastPinsT = -1;
function setState(t) {
  const st = window.SKYOVR ? skyState([[0, window.SKYOVR, 1]], t) : sky(t); applySky(st, t); Char2.sunAz = Math.atan2(st.sun.x, st.sun.z) + Math.PI; Char2.sunLen = 0.7;
  const nk = night(t); setVehLights(nk); grade.uniforms.sat.value = st.sat; grade.uniforms.cool.value = st.cool; grade.uniforms.warm.value = ramp(t, tOneAfternoon, tOneAfternoon + 3) * 0.12 * (1 - ramp(t, tNotEvery, tNotEvery + 1.5)) + ramp(t, tMiddleTown + 1, tMiddleTown + 4) * 0.16;
  grade.uniforms.boil.value.set((Math.floor(t * 8) * 0.37) % 1, (Math.floor(t * 8) * 0.61) % 1); grade.uniforms.time.value = t;
  MATS.glass.emissiveIntensity = 1.5 * nk + 0.25 * ramp(t, tMiddleTown + 3, tMiddleTown + 6);
  // ---- which world is showing
  const aft = afterVis(t), bef = beforeVis(t); GRP.after.visible = aft; GRP.before.visible = bef; GRP.night.visible = nk > 0.02 && t < tMorning + 1.2; for (const s of (NIGHT.flood || [])) s.intensity = 40 * nk;
  AFTER.uC.value.set(0, 0); AFTER.uR.value = t < tReveal ? -1 : 0.5 + 75 * sm(ramp(t, tReveal, tRevealEnd));
  const waveR = AFTER.uR.value, wc = AFTER.uC.value; const inWave = (p) => false;
  // BEFORE furniture state: hook (rip + wave), the "more!" imagination, night removal
  const removed = t > tNightIn - 0.1 && t < tSwapBefore + 999 && t > tSwapBefore; cornerSinkV = removed ? ramp(t, tWorkers, tMorning) : 0;
  POLES.forEach((p, i) => { if (!p.parent || p.parent !== GRP.before) return; const ry0 = (p.userData.ry0 ??= p.rotation.y); p.visible = !removed && !inWave(p.position); if (i === 2 && t < tSwapBefore) { const u = ramp(t, tRipped, tRipped + 0.3), v = ramp(t, tLight0 + 0.35, tLight0 + 1.6);
      p.position.set(p.userData.home.x - 40 * v, p.userData.home.y + 0.45 * sm(u) * (1 - v) + 9 * Math.sin(v * Math.PI), p.userData.home.z - 16 * v); p.rotation.set(-v * 6.5, ry0 + v * 2.0, v * 3.4); p.visible = v < 0.98; } else { p.position.copy(p.userData.home); p.rotation.set(0, ry0, 0); } });
  SIGNS.forEach(s => { if (s.parent !== GRP.before) return; const ex = s.userData.extra; const k = ex ? signsMoreK(t) : 1; s.visible = !removed && !inWave(s.position) && k > 0.01; if (ex) { const i = extraSigns.indexOf(s); const kk = cl(k * 1.6 - i * 0.04); s.scale.setScalar(Math.max(0.001, sm(kk))); } });
  RAILS.forEach(r => { r.visible = !removed && !inWave(r.position); r.scale.y = 1 + 2.2 * sm(railK(t)); });
  moreHeads.forEach((h, i) => { const k = cl(moreK(t) * 1.8 - h.userData.k * 0.25 - (i % 4) * 0.05); h.visible = k > 0.01; h.scale.setScalar(Math.max(0.001, sm(k))); });
  if (FURN.camera) { const k = camK(t); FURN.camera.visible = k > 0.01; FURN.camera.scale.setScalar(3.0 * Math.max(0.001, sm(k))); FURN.camera.rotation.y = 0.6 * Math.sin(t * 1.6); }
  BEFORE.corners.forEach(c => { c.position.y = -0.15 * cornerSinkV; c.visible = true; });
  MARK.u.uWipe.value = t > tNightIn ? 0.35 + 0.65 * ramp(t, tWorkers, tMorning + 0.6) : 0;
  // traffic light phases
  const sig = signals(t, t2 => { if (t2 > tRed - 0.3 && t2 < tArrowsL) return { A: t2 < tGreen - 0.12 ? 'r' : 'g', B: 'r', ped: 'r' }; if (t2 > tBox && t2 < tSafeX + 1.5) return { A: 'r', B: 'r', ped: 'g' }; return sigScript(t2); });
  const LI = 1.25 + 1.5 * nk; const lampSet = (L, s) => { L.r.emissiveIntensity = s === 'r' ? LI : 0.05; L.y.emissiveIntensity = s === 'y' ? LI : 0.05; L.g.emissiveIntensity = s === 'g' ? LI : 0.05; };
  lampSet(LAMPS.A, sig.A); lampSet(LAMPS.B, sig.B); LAMPS.arrow.emissiveIntensity = (t > tArrowsL && t < tArrowsR + 1.2) ? (Math.sin(t * 9) > 0 ? LI * 1.15 : 0.05) : sig.A === 'g' ? LI : 0.05;
  LAMPS.pedG.emissiveIntensity = sig.ped === 'g' ? LI : 0.05; LAMPS.pedR.emissiveIntensity = sig.ped === 'g' ? 0.05 : LI; LAMPS.beep.emissiveIntensity = sig.ped === 'g' ? (Math.sin(t * 18) > 0 ? 2.4 : 0.2) : 0.3;
  lampSet(LAMPS.X, t > tShorter - 1 && t < tStillSwore + 1 ? 'r' : 'g');
  // model edits ("Instead...")
  const mEdit = t > tInstead - 1 && t < tWorkers + 1; MODEL.poles.forEach((q, i) => { const u = mEdit ? ramp(t, tTookLights + i * 0.06, tTookLights + 0.45 + i * 0.06) : 0; q.position.y = (q.userData.y0 ??= q.position.y) + u * 40; q.visible = u < 0.98; });
  MODEL.signs.forEach((q, i) => { const u = mEdit ? ramp(t, tTookSigns + i * 0.04, tTookSigns + 0.5 + i * 0.04) : 0; q.userData.x0 ??= q.position.x; q.position.x = q.userData.x0 + u * 30 * Math.sign(q.userData.x0 || 1); q.rotation.z = u * 8; q.visible = u < 0.98; });
  MODEL.marks.material.opacity = mEdit ? 1 - ramp(t, tTookLines, tTookLines + 0.7) : 1; { const u = mEdit ? sm(ramp(t, tOpenSq - 0.15, tOpenSq + 0.65)) : 0; MODEL.square.visible = u > 0.01; MODEL.square.scale.set(Math.max(0.001, u), 1, Math.max(0.001, u)); } MODEL.corners.forEach(c => c.scale.y = mEdit ? Math.max(0.02, 1 - ramp(t, tCurbs, tCurbs + 0.6)) : 1);
  MODEL.figs.forEach((f, i) => { const u = mEdit ? ramp(t, tOpenSq + i * 0.12, tOpenSq + 0.35 + i * 0.12) : 0; f.visible = u > 0.01; f.scale.setScalar(Math.max(0.001, sm(u) * (1 + 0.3 * Math.sin(u * Math.PI)))); });
  setPins(t > tEurope - 1 ? (t < tEurope ? 0 : t < tBritain ? 0.25 + 0.25 * ramp(t, tEurope, tBritain) : t < tFurther ? 0.5 + 0.25 * ramp(t, tBritain, tFurther) : 0.75 + 0.3 * ramp(t, tFurther, tFurther + 1)) : 0);
  // fountain, clock, flag, mills, clouds
  FOUNT.grp.scale.set(1, t > tSwapBefore && t < tFountainW + 0.6 ? Math.max(0.001, sm(ramp(t, tFountainW - 0.2, tFountainW + 0.5))) : 1, 1);
  const jetOn = ramp(t, tFountainW + 0.2, tFountainW + 1.2); updateFountain(t, jetOn);
  for (const [hh, mm] of SPECIAL.clock) { const hr = 9.5 + t / 40 + 20 * ramp(t, tNightIn, tDawn + 1); hh.rotation.z = -hr / 12 * Math.PI * 2; mm.rotation.z = -hr * Math.PI * 2; }
  { const pa = SPECIAL.flag.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setZ(i, Math.sin(x * 2.6 - t * 6) * 0.18 * x / 2.4); } pa.needsUpdate = true; }
  MILLS.forEach((m, i) => m.rotation.z = t * 0.7 + i); CLOUDS.rotation.y = t * 0.0009;
  // ---- vehicles
  for (const k in pool) for (const v of pool[k]) v.hide(); scooter.hide(); for (const c of parked) c.hide(); for (const c of hwyCars) c.hide();
  for (const h of HERO) { const s = heroAt(h, t); if (s == null || h.veh.grp.visible) continue; if (h.veh instanceof Bike) { const fall = h.fall ? h.fall(t) : 0; h.veh.place(h.route, s, { lean: (h.lean ? h.lean(t) : 0) + fall * 1.35 }); } else if (h.veh === scooter) scooter.place(h.route, s); else h.veh.place(h.route, s, { brake: h.brake ? h.brake(t) : 0 }); }
  const CAMP = camAt(t).p;
  for (const a of sim.agents) { if (!a.veh || t < a.tA - 0.05 || t > a.tB + 0.05 || a.veh.grp.visible) continue; const s = sim.at(a, t); if (s == null) continue; a.veh.place(a.route, s, { brake: a.Vv[Math.min(sim.N - 1, Math.floor(t * FPS))] < 1 ? 0.6 : 0 }); const P = a.route.at(s), cp = CAMP; const hl = (a.len || 4) * 0.5 + 0.5, hw = (a.w || 1.8) * 0.5 + 0.5; const dx = cp.x - P.x, dz = cp.z - P.z, tg = a.route.tan(s); const al = Math.abs(dx * tg.x + dz * tg.z), la = Math.abs(dx * tg.z - dz * tg.x); if (al < hl && la < hw && cp.y < 3.4) a.veh.grp.visible = false; }
  const inLot = t > tEverSeen - 1 && t < tTurnedLot + 4; if (inLot) { parked.forEach((c, i) => { if (c === revCar) { const u = sm(ramp(t, tReversing, tReversing + 1.6)); c.place(revCar.revRoute, 3 + u * (revCar.revRoute.len - 5.5), { brake: t > tReversing + 1.6 ? 1 : 0 }); c.brakeL.visible = t > tReversing - 0.2 && t < tReversing + 1.8; } else { const [row, k] = parkedSpec[i]; const [z, d] = rowsZ[row]; c.place(lineRoute([slotX(k), z - d * 3], [slotX(k), z + d * 3]), 3); } }); }
  if (t > tHighway - 1.5 && t < tMiddleTown + 3) hwyCars.forEach((c, i) => { const R = hwyRoutes[i % 4]; c.place(R, ((i * 61 + t * (28 + (i % 4) * 3)) % 700) + 20); });
  ball.visible = inLot; if (inLot) ball.position.copy(ballP(t)); carts.forEach((c, i) => { c.visible = inLot; if (inLot) { const p = cartP(t); c.position.set(p.x + 0.9 + i * 0.62, 0.012, p.z); c.rotation.y = Math.PI; } });
  hubcap.visible = t > tCrunch && t < tCarRear - 0.2; if (hubcap.visible) { const u = ramp(t, tCrunch, tSilence + 1.6); const wob = Math.max(0, 1 - u) ; hubcap.position.set(lerp(2.9, 6.6, sm(u)), 0.22 * (1 - sm(ramp(u, 0.7, 1))) + 0.03 + 0.25 * Math.sin(Math.PI * ramp(u, 0, 0.18)), lerp(0.1, 2.2, sm(u))); { const tilt = Math.PI / 2 * (1 - sm(ramp(u, 0.7, 1))) + 0.15 * Math.sin(t * 30) * wob * ramp(u, 0.7, 1); const Q = THREE.Quaternion, Y = V(0, 1, 0), X = V(1, 0, 0); hubcap.quaternion.setFromAxisAngle(Y, 2.63).multiply(new Q().setFromAxisAngle(X, tilt)).multiply(new Q().setFromAxisAngle(Y, -u * 18)); } }
  boards.forEach((b, i) => { const k = ramp(t, tYearLater + 0.2, tYearLater + 0.8) * (1 - ramp(t, tStillSwore - 0.2, tStillSwore + 0.4)); b.visible = k > 0.01; b.scale.setScalar(Math.max(0.001, sm(k))); if (b.visible) drawBoard(b, i ? ramp(t, tHalfCrashes, tHalfCrashes + 1) : ramp(t, tThirdMore, tThirdMore + 1), i ? (t > tFewer && t < tFewer + 0.8 ? 1 : 0) : (t > tMoreTraffic && t < tMoreTraffic + 0.8 ? 1 : 0)); });
  ghost.material.opacity = 0.55 * (Math.max(Math.sin(Math.PI * ramp(t, tNoLanes - 0.1, tNoLanes + 0.7)), Math.sin(Math.PI * ramp(t, tNoStripes - 0.1, tNoStripes + 0.7)))) * (Math.sin(t * 22) > -0.3 ? 1 : 0.4); ghost.visible = ghost.material.opacity > 0.01;
  // ---- camera, cast, labels, particles
  const flash = Math.max(t > tSwapModel - 0.08 && t < tSwapModel + 0.35 ? 0.55 * (1 - Math.abs(t - tSwapModel - 0.05) / 0.3) : 0, 0);
  const shake = (t > tJack && t < tMorning ? 0.012 : 0) + (t > tCrunch && t < tCrunch + 0.3 ? 0.03 : 0) + (t > tStopR - 0.1 && t < tStopR + 0.3 ? 0.025 : 0) + (t > tBonk && t < tBonk + 0.25 ? 0.03 : 0) + (t > tEvenWhen - 0.1 && t < tEvenWhen + 0.3 ? 0.02 : 0);
  const c = applyCam(camera, t, shake); if (window.DBGCAM) { const d = window.DBGCAM; camera.position.set(...d.p); camera.fov = d.f || 40; camera.lookAt(...d.g); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); }
  placeCast(t);
  const lab = (L, a, b, p, size) => { const u = ramp(t, a, a + 0.3) * (1 - ramp(t, b - 0.3, b)); if (u > 0) L.show(p, size * (0.6 + 0.4 * sm(u)), u); else L.visible = false; };
  lab(labName, tHisName + 0.1, tReallyDid + 0.6, V(-4, 6.4, 0), 1.3); lab(labRole, tHisName + 0.9, tReallyDid + 0.6, V(-4, 5.0, 0), 0.55); lab(labShared, tSharedSpace + 0.2, tEurope - 0.4, V(0, 9.5, 0), 3.2);
  lab(labFD, tFeltDanger, tOldFelt - 0.1, V(-2, 6.4, 0), 1.0); lab(labSafe, tFeltDanger + 1.2, tOldFelt - 0.1, V(-2, 5.0, 0), 1.0); lab(labFS, tOldFelt, tNumber, V(2, 6.4, 0), 1.0); lab(labDang, tOldFelt + 1.2, tNumber, V(2, 5.0, 0), 1.0);
  for (const p of [dust, sparks, paper]) p.begin();
  if (t > tRipped - 0.1 && t < tRipped + 2) emit(dust, t, { rate: 60, life: 1.3, src: ts => ts > tRipped && ts < tRipped + 0.25 ? V(14.6, 0.2, -5.7) : null, vel: [0, 1.6, 0], grow: [0.25, 1.4], alpha: 0.8, color: [0.62, 0.5, 0.38], jitter: 2.2, seed: 2 });
  if (t > tNightIn && t < tMorning + 0.5) { for (const [i, [x, z]] of [[-4.2, -9.6], [5.6, 8.8], [10.6, -3.2]].entries()) { emit(dust, t, { rate: 14, life: 1.6, src: ts => ts > tNightIn && ts < tMorning ? V(x + 0.3, 0.2, z) : null, vel: [0, 0.8, 0], grow: [0.2, 1.3], alpha: 0.6, color: [0.6, 0.58, 0.6], jitter: 0.8, seed: 10 + i }); emit(sparks, t, { rate: 30, life: 0.4, src: ts => ts > tNightIn && ts < tMorning ? V(x + 0.3, 0.12, z) : null, vel: [0, 2.2, 0], grow: [0.05, 0.02], alpha: 1, color: [1, 0.8, 0.4], jitter: 2.6, wind: [0, -9, 0], seed: 20 + i }); } }
  if (t > tLetters - 0.3 && t < dOld + 1) emit(paper, t, { rate: 90, life: 2.4, src: ts => ts > tLetters && ts < tSackful + 0.8 ? V(-17.25 + Math.sin(ts * 31) * 14, 4 + Math.abs(Math.sin(ts * 17)) * 7, 2 + Math.cos(ts * 23) * 6) : null, vel: [0, 1.0, -1.5], grow: [0.5, 0.5], alpha: 1, color: [1, 0.99, 0.95], jitter: 1.2, wind: [0, 0.1, -3.4], seed: 31 });
  for (const p of [dust, sparks, paper]) p.end(); updatePops(t);
  // DOF + shadows follow the look target
  const tgt = c.g; const fd = camera.position.distanceTo(tgt); const nearSwap = 1 - 0.85 * Math.sin(Math.PI * ramp(t, tSwapModel - 0.5, tSwapModel + 0.45));
  dof.uniforms.focus.value = fd; dof.uniforms.aper.value = fd < 40 ? 22 / Math.max(0.35, fd) * (fd < 12 ? 1 : 0.6) * 0.8 * nearSwap * (fd < 1.2 ? 0.35 : 1) : 0;
  const span = cl(fd * 0.9, 42, 170); sun.target.position.copy(tgt); sun.position.copy(tgt).addScaledVector(st.sun, 320); Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span }); sun.shadow.camera.updateProjectionMatrix();
  grade.uniforms.flash.value = flash;
  if (!window._ink) { window._ink = 1; inkSetup(scene); }
}
// ================================================================ debug / QA
window.camBlock = (f0 = 0, f1 = window.TOTAL, step = 3) => { const rc = new THREE.Raycaster(); const o = []; const roots = [GRP.town, GRP.before, GRP.after].filter(Boolean); for (let f = f0; f < f1; f += step) { const t = f / FPS; setState(t); scene.updateMatrixWorld(true); const c = camAt(t); const P = c.p.clone(), G = c.g.clone(); const msg = [];
  rc.set(P, V(0, 1, 0)); rc.far = 60; const up = rc.intersectObjects(roots, true).filter(h => h.object.visible && h.face)[0]; if (up && up.face.normal.clone().transformDirection(up.object.matrixWorld).y > 0.2) msg.push('INSIDE ' + (up.object.name || up.object.parent?.name || up.object.type));
  const d = G.clone().sub(P); const L = d.length(); rc.set(P, d.normalize()); rc.far = L - 0.6; const hs = rc.intersectObjects(roots, true).filter(h => h.object.visible && !h.object.isInstancedMesh && h.object.material && !h.object.material.transparent); if (hs.length) msg.push('OCC ' + hs[0].distance.toFixed(1) + '/' + L.toFixed(1) + ' ' + (hs[0].object.name || hs[0].object.parent?.name || '') + ' @' + hs[0].point.toArray().map(v => v.toFixed(1)).join(','));
  if (msg.length) o.push([+t.toFixed(2), P.toArray().map(v => +v.toFixed(1)), msg.join(' | ')]); } return o; };
window.pick = (t, pts) => { window.renderFrame(Math.round(t * FPS)); scene.updateMatrixWorld(true); camera.updateProjectionMatrix(); const rc = new THREE.Raycaster(); return pts.map(([nx, ny]) => { rc.setFromCamera(new THREE.Vector2(nx, ny), camera); const vis = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; }; const h = rc.intersectObjects(scene.children, true).filter(h => vis(h.object))[0]; if (!h) return 'sky'; let o = h.object, path = []; while (o && path.length < 4) { path.push((o.name || o.type) + (o.isInstancedMesh ? '[inst]' : '')); o = o.parent; } const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; return { p: h.point.toArray().map(v => +v.toFixed(2)), path: path.join('<'), mat: m && (m.type + ' ' + (m.color ? '#' + m.color.getHexString() : '') + ' r' + m.roughness + ' m' + m.metalness + (m.map ? ' map' : '') + (m.emissive ? ' e#' + m.emissive.getHexString() + 'x' + m.emissiveIntensity : '')) }; }); };
window.findGlow = (t) => { setState(t); scene.updateMatrixWorld(true); const o = []; const wp = new THREE.Vector3(); scene.traverse(m => { if (!m.isMesh && !m.isSprite && !m.isPoints) return; let v = true, q = m; while (q) { if (!q.visible) { v = false; break; } q = q.parent; } if (!v) return; const mt = Array.isArray(m.material) ? m.material[0] : m.material; if (!mt) return; const em = mt.emissive ? Math.max(mt.emissive.r, mt.emissive.g, mt.emissive.b) * (mt.emissiveIntensity ?? 1) : 0; const hot = (mt.metalness ?? 0) > 0.6 || em > 0.25 || mt.toneMapped === false || mt.blending === THREE.AdditiveBlending || m.isSprite || m.isPoints; if (!hot) return; m.getWorldPosition(wp); if (Math.abs(wp.x) > 40 || Math.abs(wp.z) > 40) return; o.push([(m.name || m.type) + '<' + (m.parent?.name || m.parent?.type), mt.type, wp.toArray().map(v => +v.toFixed(1)), 'met' + mt.metalness, 'em' + em.toFixed(2), mt.toneMapped === false ? 'noTM' : '', m.isInstancedMesh ? 'inst' + m.count : '']); }); return o; };
window.poseTest = (names, look = 'hans') => { const out = document.createElement('canvas'); out.width = 600 * names.length; out.height = 1500; const g = out.getContext('2d'); g.fillStyle = '#8aa'; g.fillRect(0, 0, out.width, out.height);
  names.forEach((n, i) => { const c = new Char2(look, 301); c.act([{ t: 0, pose: n, face: 'determined', look: [-0.6, 0] }]); c.place(0, 0, 0, 1.0, {}); g.fillStyle = '#556'; g.fillRect(i * 600 + 85 * 1.5 - 54, 0, 108, 1500); g.drawImage(c.cv, i * 600, 0); g.fillStyle = '#000'; g.font = '40px sans-serif'; g.fillText(n, i * 600 + 20, 60); }); return out.toDataURL('image/jpeg', 0.8); };
window.vehCount = (t) => { setState(t); const o = { vis: 0, near: 0, list: [] }; const wp = new THREE.Vector3(); for (const v of [...pool.hatch, ...pool.van, ...pool.bus, ...pool.truck, ...pool.bike]) { const g = v.root || v.grp || v.group || v.obj; if (!g || !g.visible) continue; g.getWorldPosition(wp); o.vis++; if (Math.hypot(wp.x, wp.z) < 45) { o.near++; o.list.push(wp.toArray().map(x => +x.toFixed(0)).join(',')); } } o.agents = sim.agents.length; o.act = sim.agents.filter(a => sim.at(a, t) != null).length; o.assigned = sim.agents.filter(a => a.veh).length; return o; };
window.findTransp = (t, box = [5, 26, -1, 2.5, 5, 26]) => { setState(t); scene.updateMatrixWorld(true); const o = []; const bb = new THREE.Box3(); const q = new THREE.Box3(new THREE.Vector3(box[0], box[2], box[4]), new THREE.Vector3(box[1], box[3], box[5])); scene.traverse(m => { if (!m.isMesh) return; let v = true, x = m; while (x) { if (!x.visible) { v = false; break; } x = x.parent; } if (!v) return; const mt = Array.isArray(m.material) ? m.material[0] : m.material; if (!mt || !(mt.transparent || mt.opacity < 1 || mt.blending !== THREE.NormalBlending)) return; bb.setFromObject(m); if (!bb.intersectsBox(q)) return; o.push([(m.name || m.type) + '<' + (m.parent?.name || m.parent?.type) + '<' + (m.parent?.parent?.name || m.parent?.parent?.type), mt.type, '#' + (mt.color ? mt.color.getHexString() : ''), 'op' + mt.opacity, bb.min.toArray().map(v => +v.toFixed(1)).join(','), bb.max.toArray().map(v => +v.toFixed(1)).join(','), m.renderOrder, mt.map ? 'map' : '']); }); return o; };
window.stackAt = (t, x, z) => { setState(t); scene.updateMatrixWorld(true); const rc = new THREE.Raycaster(new THREE.Vector3(x, 30, z), new THREE.Vector3(0, -1, 0)); const vis = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; }; return rc.intersectObjects(scene.children, true).filter(h => vis(h.object) && h.point.y < 1).map(h => { const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; return [+h.point.y.toFixed(4), m.type, m.color ? '#' + m.color.getHexString() : '', m.map ? (m.map.image ? (m.map.image.width + 'x' + m.map.image.height + (m.map.image.tagName || '')) : 'map?') : 'nomap', 'rep' + (m.map ? m.map.repeat.x.toFixed(3) : ''), m.uuid.slice(0, 6), m === window.__dbg.MATS.pave ? 'PAVE' : m === window.__dbg.MATS.plaza ? 'PLAZA' : m === window.__dbg.MATS.curb ? 'CURB' : '', h.uv ? h.uv.toArray().map(v => +v.toFixed(2)).join(',') : 'nouv', h.object.parent?.parent === window.__dbg.GRP.before ? 'before' : '']; }); };
window.simJam = () => { const o = []; for (let sec = 0; sec < DUR; sec++) { const f = sec * FPS; let n = 0, tot = 0; for (const a of sim.agents) { if (a.kind === 'walk' || !a.veh) continue; const s = a.S[f]; if (s == null || s < 0) continue; const p = a.route.at(s); if (Math.hypot(p.x, p.z) > 30) continue; tot++; if (a.Vv[f] < 0.2) n++; } if (n >= 5) o.push([sec, n, tot]); } return o; };
window.whoAt = (t, nx, ny) => { window.renderFrame(Math.round(t * FPS)); const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(nx, ny), camera); const vis = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; }; const hs = rc.intersectObjects(allCards.map(c => c.root), true).filter(h => vis(h.object)); if (!hs.length) return null; const c = allCards.find(c => { let q = hs[0].object; while (q) { if (q === c.root) return true; q = q.parent; } return false; }); return { look: c && c.kind, d: +hs[0].distance.toFixed(2), walkerBg: walkAgents.some(a => a.card === c) }; };
window.jamAt = (t) => { const f = Math.round(t * FPS); const ag = []; for (const a of sim.agents) { const s = a.S[f]; if (s == null || s < 0) continue; const p = a.route.at(s), d = a.route.tan(s); if (Math.hypot(p.x, p.z) > 32) continue; ag.push([a.id, a.kind, +p.x.toFixed(1), +p.z.toFixed(1), +d.x.toFixed(2), +d.z.toFixed(2), +a.Vv[f].toFixed(2), a.route.arcS0 != null ? (s < a.route.arcS0 - 0.5 ? 'appr' : s <= a.route.arcS1 ? 'ring' : 'dep') : '-']); } const hz = sim.heroes.map((h, i) => { const q = h.fn(t); return q ? [i, +q.x.toFixed(1), +q.z.toFixed(1), +(q.r ?? h.r).toFixed(1), h.vehOnly ? 'cam' : ''] : null; }).filter(Boolean); return { ag, hz }; };
window.jamWhy = (t) => { const f = Math.round(t * FPS); const byId = new Map(sim.agents.map(a => [a.id, a])); const o = []; for (const a of sim.agents) { const s = a.S[f]; if (s == null || s < 0 || a.Vv[f] > 0.2) continue; const p = a.route.at(s); if (Math.hypot(p.x, p.z) > 32) continue; const chain = [a.id]; let c = a; for (let k = 0; k < 12; k++) { const w = c.BL[f]; if (w < 0) { chain.push(w === -2 ? 'HERO' : w === -3 ? 'GIVEWAY' : 'free/sig'); break; } chain.push(w); c = byId.get(w); if (!c) break; if (chain.indexOf(w) < chain.length - 1) { chain.push('CYCLE'); break; } } o.push([a.kind, +p.x.toFixed(1), +p.z.toFixed(1), chain.join('>')]); } return o; };
window.cardPNG = (c) => { const ch = new Char2(c.look, c.seed || 301, c.scale || 7.5); ch.act([{ t: 0, pose: c.pose || 'idle', face: c.face || 'happy', look: c.dir || [0, 0] }]); ch.place(0, 0, 0, c.t || 1.0, { back: !!c.back, walk: c.walk ?? null }); return ch.cv.toDataURL('image/png'); };   /* thumbnail cut-outs (transparent) */
window.occScan = (f0 = 0, f1 = window.TOTAL, step = 3, near = 1.6) => { const rc = new THREE.Raycaster(); rc.far = 3.5; const cardRoots = new Set(allCards.map(c => c.root)); const vehRoots = new Set([...pool.hatch, ...pool.van, ...pool.bus, ...pool.truck, ...pool.bike].map(v => v.grp)); const o = []; const vis = q => { while (q) { if (!q.visible) return false; q = q.parent; } return true; };
  const cls = q => { while (q) { if (cardRoots.has(q)) return 'card'; if (vehRoots.has(q)) return 'veh'; q = q.parent; } return 'static'; };
  const targets = [GRP.town, GRP.before, GRP.after, GRP.night, ...Object.values(ROOMS || {}).filter(x => x && x.isObject3D)];
  for (let f = f0; f < f1; f += step) { const t = f / FPS; setState(t); applyCam(camera, t); camera.updateMatrixWorld(true); let nS = 0, nT = 0, nC = 0, n = 0, dmin = 99;
    for (let ix = 0; ix < 7; ix++) for (let iy = 0; iy < 5; iy++) { n++; rc.setFromCamera(new THREE.Vector2(-0.9 + ix * 0.3, -0.8 + iy * 0.4), camera); const hs = rc.intersectObjects(targets, true); const h = hs.find(h => vis(h.object) && !(h.object.material && h.object.material.transparent && h.object.material.opacity < 0.6)); if (!h) continue; dmin = Math.min(dmin, h.distance);
      if (h.distance < near) { if (h.object.isInstancedMesh) nT++; else nS++; } }
    if ((nS + nT) / n >= 0.2) o.push([+t.toFixed(2), Math.round(100 * (nS + nT) / n), nT, +dmin.toFixed(2)]); } return o; };
window.occScan2 = (f0 = 0, f1 = window.TOTAL, step = 3, near = 1.6, thr = 0.18) => { const L = 5; const tW = 96, tH = 54;
  if (!window.__occ) { for (const g of [GRP.town, GRP.before, GRP.after, GRP.night, ...Object.values(ROOMS || {}).filter(x => x && x.isObject3D)]) g.traverse(o => o.layers.enable(L));
    const rt = new THREE.WebGLRenderTarget(tW, tH, { depthBuffer: true }); const mat = new THREE.ShaderMaterial({ toneMapped: false, side: THREE.DoubleSide, vertexShader: `varying float vD; void main(){ vec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n vec4 mv = modelViewMatrix * p; vD = -mv.z; gl_Position = projectionMatrix * mv; }`, fragmentShader: `varying float vD; void main(){ gl_FragColor = vec4(clamp(vD / 8.0, 0.0, 1.0), 0.0, 0.0, 1.0); }` });
    window.__occ = { rt, mat, buf: new Uint8Array(tW * tH * 4) }; }
  const { rt, mat, buf } = window.__occ; const o = []; const lim = Math.round(near / 8 * 255);
  for (let f = f0; f < f1; f += step) { const t = f / FPS; setState(t); applyCam(camera, t); const ml = camera.layers.mask; camera.layers.set(L); const ov = scene.overrideMaterial, bg = scene.background; scene.overrideMaterial = mat; renderer.setRenderTarget(rt); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, tW, tH, buf); renderer.setRenderTarget(null); scene.overrideMaterial = ov; camera.layers.mask = ml;
    let nN = 0, nTot = tW * tH, mn = 255; for (let i = 0; i < nTot; i++) { const v = buf[i * 4]; if (v < lim) nN++; if (v < mn) mn = v; } const fr = nN / nTot; if (fr >= thr) o.push([+t.toFixed(2), Math.round(fr * 100), +(mn / 255 * 8).toFixed(2)]); }
  return o; };
window.rerenderList = () => { const out = []; const pc = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 6000); const tRun0 = tWalkedFountain + 1.3;
  for (let f = 0; f < window.TOTAL; f++) { const t = f / FPS; const c1 = camAt(t), c0 = camAt(t, SIMKEYS); let why = '';
    if (c1.p.distanceTo(c0.p) > 0.004 || c1.g.distanceTo(c0.g) > 0.004 || Math.abs(c1.f - c0.f) > 0.01) why += 'C';
    for (const a of walkAgents) { if (!a.card || t < a.tA || t > a.tB) continue; const s = sim.at(a, t); if (s == null) continue; const p = a.route.at(s); if (Math.hypot(p.x - c1.p.x, p.z - c1.p.z) < 3.1 && why.includes('C')) { why += 'W'; break; } }
    if (t >= tRun0) { const r = wRepRun(Math.min(t, dRep)); pc.fov = c1.f; pc.position.copy(c1.p); pc.lookAt(c1.g); pc.updateProjectionMatrix(); pc.updateMatrixWorld(true); for (const y of [0.3, 1.0, 1.7]) { const v = new THREE.Vector3(r.x, y, r.z).project(pc); const d = pc.position.distanceTo(new THREE.Vector3(r.x, y, r.z)); if (v.z < 1 && Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.15 && d < 70) { why += 'R'; break; } } }
    if (why) out.push([f, why]); } return out; };
window.hansAtT = (t) => { const h = hansBack(t); return [+h.x.toFixed(2), +h.z.toFixed(2)]; };
window.camPath = () => { const o = []; for (let f = 0; f < window.TOTAL; f += 3) { const c = camAt(f / FPS); o.push([+(f / FPS).toFixed(2), +c.p.x.toFixed(2), +c.p.y.toFixed(2), +c.p.z.toFixed(2), +c.g.x.toFixed(2), +c.g.y.toFixed(2), +c.g.z.toFixed(2)]); } return o; };
window.keyTimes = () => KEYS.map(k => +k.t.toFixed(2)); window.events = () => EV;
window.cardClear = () => { const o = []; for (let f = 0; f < window.TOTAL; f += 3) { const t = f / FPS; setState(t); for (const c of allCards) { if (!c.root.visible) continue; c.root.getWorldPosition(_w); _w.y += c.L.h * 0.6; const d = camera.position.distanceTo(_w); if (d < 0.7) o.push([+t.toFixed(2), c.kind, +d.toFixed(2)]); } } return o; };
window.vehClear = () => { const o = []; const inv = new THREE.Matrix4(); for (let f = 0; f < window.TOTAL; f += 3) { const t = f / FPS; setState(t); for (const v of [...pool.hatch, ...pool.van, ...pool.bus, ...pool.truck, ...parked, ...hwyCars]) { if (!v.grp.visible) continue; inv.copy(v.grp.matrix).invert(); const p = camera.position.clone().applyMatrix4(inv); const L = v.T.len / 2 + 0.25, Hh = 3.4, Wd = 1.3; if (Math.abs(p.x) < L && p.y > -0.2 && p.y < Hh && Math.abs(p.z) < Wd && !(f > 0 && KEYS.some(k => k.fr && FRAMES[k.fr] && Math.abs(k.t - t) < 1.2))) o.push([+t.toFixed(2), v.type, p.toArray().map(x => +x.toFixed(2))]); } } return o; };
window.vehNear = (t, r = 6) => { setState(t); const c = camAt(t).p; const o = []; const wp = new THREE.Vector3(); for (const k of ['hatch', 'van', 'bus', 'truck', 'bike']) pool[k].forEach((v, i) => { if (!v.grp.visible) return; v.grp.getWorldPosition(wp); const d = Math.hypot(wp.x - c.x, wp.z - c.z); if (d < r) o.push([k + i, +wp.x.toFixed(2), +wp.z.toFixed(2), +d.toFixed(2), HERO.some(h => h.veh === v && t >= h.t0 && t <= h.t1) ? 'hero' : 'sim']); }); return { cam: c.toArray().map(v => +v.toFixed(2)), o }; };
window.dbgState = (t) => { setState(t); return { cam: camera.position.toArray().map(v => +v.toFixed(2)), sim: window.simStats() }; };
// ================================================================ captions + frame
const outC = document.createElement('canvas'); outC.width = W; outC.height = H; const o2 = outC.getContext('2d');
const CHUNKS = (() => { const out = []; let cur = []; const flush = () => { if (cur.length) { out.push({ text: cur.map(w => w[0]).join(' '), t0: cur[0][1], t1: cur[cur.length - 1][2] }); cur = []; } };
  WORDS.forEach((w, i) => { if (cur.length && cur[0][3] !== w[3]) flush(); cur.push(w); const nx = WORDS[i + 1]; const gap = nx ? nx[1] - w[2] : 9; if (/[.,!?]$/.test(w[0]) || cur.length >= 3 || gap > 0.25 || (nx && nx[3] !== w[3])) flush(); }); flush();
  out.forEach((c, i) => { c.end = Math.min(i + 1 < out.length ? out[i + 1].t0 - 0.07 : c.t1 + 0.6, c.t1 + 0.6); }); return out; })();
function caption(t) { const c = CHUNKS.find(c => t >= c.t0 - 0.07 && t < c.end); if (!c) return; const y = H * 0.855;
  o2.save(); o2.font = '800 66px Nunito'; o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.lineJoin = 'round'; o2.shadowColor = 'rgba(0,0,0,0.45)'; o2.shadowBlur = 10; o2.shadowOffsetY = 4; o2.lineWidth = 10; o2.strokeStyle = '#111'; o2.strokeText(c.text, W / 2, y);
  o2.shadowColor = 'transparent'; o2.fillStyle = '#ffffff'; o2.fillText(c.text, W / 2, y); o2.restore(); }
// ---- thumbnail staging (preview.js only): window.THUMB = { hide: [...], cards: [...], pole: {...}, cars: [...] } -- JSON, applied after setState
const THUMBCARDS = {}; let thumbRubble = null; const lin = h => new THREE.Color(h);
function applyThumb(T, t) { const named = { hansF, hansW, hansO, hansM, hansS, hansN, rep, mayor }; for (const k in THUMBCARDS) THUMBCARDS[k].root.visible = false; if (thumbRubble) thumbRubble.visible = false;
  for (const n of T.hide || []) if (named[n]) named[n].root.visible = false; if (T.hideRails) RAILS.forEach(r => r.visible = false); if (T.lamp) { const L = LAMPS[T.lamp.set || 'B']; for (const k of ['r', 'y', 'g']) L[k].emissiveIntensity = k === T.lamp.state ? (T.lamp.i || 2.2) : 0.05; }
  if (T.pole) { const p = POLES[T.pole.i ?? 2], h = p.userData.home; const ry0 = p.userData.ry0 ?? p.rotation.y; p.visible = true; p.position.set(h.x + (T.pole.dx || 0), h.y + (T.pole.lift || 0), h.z + (T.pole.dz || 0));
    const ax = new THREE.Vector3(...(T.pole.axis || [0, 0, -1])).normalize(); p.quaternion.setFromAxisAngle(V(0, 1, 0), ry0).premultiply(new THREE.Quaternion().setFromAxisAngle(ax, T.pole.tilt || 0));
    if (T.pole.rubble) { if (!thumbRubble) { thumbRubble = new THREE.Group(); const rm = new THREE.MeshStandardMaterial({ color: lin('#3c3a44'), roughness: 0.9, flatShading: true }), pm = new THREE.MeshStandardMaterial({ color: lin('#8a7a6c'), roughness: 0.9, flatShading: true }); const rr = (q => () => (q = (q * 16807) % 2147483647) / 2147483647)(77);
        for (let i = 0; i < 22; i++) { const a = rr() * 6.283, d = 0.25 + rr() * 0.75, sz = 0.07 + rr() * 0.17; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), i % 3 ? rm : pm); m.position.set(Math.cos(a) * d, 0.04 + sz * 0.5 + (d < 0.45 ? rr() * 0.25 : 0), Math.sin(a) * d); m.rotation.set(rr() * 3, rr() * 3, rr() * 3); m.castShadow = true; thumbRubble.add(m); }
        const hole = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x14121a })); hole.position.y = 0.17; thumbRubble.add(hole); scene.add(thumbRubble); }
      thumbRubble.visible = true; thumbRubble.position.set(h.x, 0.0, h.z); } }
  if (T.pile) { POLES.forEach(p => { p.visible = false; }); T.pile.forEach(([i, x, y, z, rx, ry, rz]) => { const p = POLES[i]; if (!p) return; p.visible = true; p.position.set(x, y, z); p.rotation.set(rx, ry, rz); }); }
  if (T.hideSigns) SIGNS.forEach(sg => sg.visible = false);
  if (T.lamps) for (const [set, st] of Object.entries(T.lamps)) { const L = LAMPS[set]; for (const k of ['r', 'y', 'g']) L[k].emissiveIntensity = k === st ? 2.4 : 0.05; }
  for (const c of T.cards || []) { let ch = THUMBCARDS[c.id]; if (!ch) { ch = THUMBCARDS[c.id] = new Char2(c.look, c.seed || 401); scene.add(ch.root); } ch.act([{ t: 0, pose: c.pose || 'idle', face: c.face || 'happy', look: c.dir || [0, 0] }]); ch.root.visible = true; ch.root.position.set(c.x, c.y ?? 0.162, c.z); ch.root.updateMatrixWorld(true); ch.place(c.x, c.y ?? 0.162, c.z, t, { rollZ: c.roll || 0, back: !!c.back, walk: c.walk ?? null, scale: c.scale || 1 }); }
  for (const c of T.cars || []) { const car = (pool[c.type || 'hatch'] || pool.hatch)[c.idx]; const h = c.heading, L = 8; const route = polyRoute([[c.x - Math.cos(h) * L, c.z - Math.sin(h) * L], [c.x + Math.cos(h) * L, c.z + Math.sin(h) * L]]); car.grp.visible = true; car.place(route, route.len / 2, { brake: c.brake || 0 });
    if (car.driver) { if (c.face) car.driver.act([{ t: 0, pose: c.pose || 'grip', face: c.face, look: c.dir || [0, 0] }]); putIn(car.driver, car, t, car.drvO || {}); } } }
window.renderFrame = function (f) { const t = f / FPS; setState(t); if (window.THUMB) applyThumb(window.THUMB, t); composer.render(); o2.drawImage(renderer.domElement, 0, 0);
  const vg = o2.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.0); vg.addColorStop(0, 'rgba(20,10,30,0)'); vg.addColorStop(1, 'rgba(20,10,30,0.2)'); o2.fillStyle = vg; o2.fillRect(0, 0, W, H);
  if (!window.NOCAP) caption(t); return outC.toDataURL(window.PNG ? 'image/png' : 'image/jpeg', 0.93); };
window.READY = true;
import("/web/cam.js").then(m => { window.__keys = m.KEYS; });
window.glLost = () => renderer.getContext().isContextLost();
window.__dbg = { MARK, GRP, AFTER, BEFORE, ghost, scene, MATS, sun, hemi, renderer, dof, bloom, grade, composer };
