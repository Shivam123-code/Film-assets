// Cut-out character RIG + frame-driven animation library (deterministic: everything is a pure function of the frame).
// Hierarchy:  root(yaw to camera, flip, squash) > hips(ground-solved) > legs(thigh>shin>foot)
//                                               > torso(lean/tilt) > body, arms(upper>fore>hand>prop), neck>head>face/hat
// Limbs use an ink layer + fill layer per segment (all inks below all fills) so joints read as one continuous stroke.
import * as THREE from 'three';
import { faceMaterial } from './faceLight.js'; // FACE-AGENT
import { CART_K, SHAPES, SK, LOOKS, FACE, EXPR, limbTex, handTex, footTex, bodyTex, headTex, hatTex, eyesTex, browsTex, mouthTex, accTex, basketTex, sweatTex, setInkFlip, beardTex } from './charparts.js'; // LINE-AGENT: setInkFlip
/** pick the action for a local frame from a list of [startFrame, act, expr]; cross-fades over `fade` frames */
export function seq(lf, list, fade = 6) {
    let i = 0;
    while (i + 1 < list.length && list[i + 1][0] <= lf)
        i++;
    const [a, act, expr] = list[i], prev = i > 0 ? list[i - 1] : null;
    return { act, expr, lf: lf - a, from: prev ? { act: prev[1], expr: prev[2] } : undefined, k: prev ? cl((lf - a) / fade) : 1 };
}
// ---------- math ----------
const TAU = Math.PI * 2;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const backOut = (t) => { t = cl(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a, b, t) => a + (b - a) * t;
const pos = (x) => Math.max(0, x);
/** 2-bone IK in the limb's "+x side" frame. Returns [upper rotation, elbow rotation]; bend +1 = elbow on the CCW side */
function ik(tx, ty, sx, sy, L1, L2, bend) {
    const dx = tx - sx, dy = ty - sy, d = cl(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3);
    const base = Math.atan2(dx, -dy);
    const A = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const B = Math.acos(cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
    return [base + bend * A, -bend * (Math.PI - B)];
}
const NUM = ['x', 'y', 'sq', 'lean', 'tilt', 'tsy', 'sh', 'hd', 'hy', 'turn', 'look', 'lookY', 'brow', 'hat', 'stL', 'stR', 'sweat', 'swing'];
const base = () => ({ x: 0, y: 0, sq: 1, lean: 0, tilt: 0, tsy: 1, sh: 0, hd: 0, hy: 0, turn: 0, look: 0, lookY: 0, brow: 0, hat: 0,
    aL: [0.08, 0.06, 0], aR: [0.08, 0.06, 0], lL: [0.03, 0, 0, 0], lR: [0.03, 0, 0, 0], stL: 1, stR: 1, hL: 'fist', hR: 'fist', expr: 'neutral', vis: 'M', blink: false, sweat: 0, swing: 0 });
function blend(a, b, k) {
    const o = { ...(k < 0.5 ? a : b) };
    for (const n of NUM)
        o[n] = lerp(a[n], b[n], k);
    const la = (x, y) => x.map((v, i) => lerp(v, y[i], k));
    o.aL = la(a.aL, b.aL);
    o.aR = la(a.aR, b.aR);
    o.lL = la(a.lL, b.lL);
    o.lR = la(a.lR, b.lR);
    return o;
}
const blinkAt = (f, s) => {
    const per = 78 + Math.floor(hash(s * 3.1) * 64), ph = (f + Math.floor(hash(s + 9) * per)) % per, cyc = Math.floor((f + Math.floor(hash(s + 9) * per)) / per);
    return ph < 3 || (hash(cyc * 1.7 + s) > 0.65 && ph >= 6 && ph < 8);
};
// hands-to-target helpers (front view, torso frame relative to hips)
const armIK = (tx, ty, bend, side = 'front') => {
    const sx = side === 'side' ? 0.02 : SK.SX;
    const [a, b] = ik(tx, ty, sx, SK.SY, SK.UA, SK.FA, bend);
    return [a, b, 0];
};
const HIP_HAND = armIK(0.2, 0.03, 1);
const REST = [0.1, 0.12, 0]; // HANDS: the free arm hangs loose (RC: one hand talks, the other rests - no hands-on-hips while talking)
function legSide(ph, amp, knee = 0.9) {
    const th = amp * Math.sin(ph), sw = pos(Math.cos(ph));
    return [th, -(0.05 + knee * sw * sw), -0.45 * pos(-Math.sin(ph)) * pos(Math.cos(ph) + 0.2), 0];
}
const legFront = (ph, lift = 0.3) => [0.035, 0, 0, lift * Math.pow(pos(Math.cos(ph)), 2)];
function idle(c) {
    const p = base(), t = c.t, s = c.s;
    const br = Math.sin((TAU * t) / 3.3 + s), ws = Math.sin((TAU * t) / 6.4 + s * 2.3);
    p.tsy = 1 + 0.014 * br;
    p.sh = 0.005 * br;
    p.hy = 0.004 * br;
    p.x = 0.018 * ws;
    p.tilt = -0.032 * ws;
    p.hd = 0.03 * Math.sin((TAU * t) / 4.7 + s * 1.7) + 0.02 * ws;
    const la = Math.sin((TAU * t) / 3.3 + s - 0.7); // arms follow the breath with a lag
    p.aL = [0.09 + 0.02 * la, 0.08 + 0.02 * la, 0];
    p.aR = [0.09 + 0.02 * la, 0.08 + 0.02 * la, 0];
    p.lL = [0.045, 0, 0, 0.08 * pos(ws)];
    p.lR = [0.045, 0, 0, 0.08 * pos(-ws)];
    if (c.view === 'side') {
        p.lL = [0.06, -0.06, 0, 0];
        p.lR = [-0.05 + 0.02 * ws, -0.04, 0, 0];
        p.aL = [-0.08, 0.15, 0];
        p.aR = [0.06 + 0.02 * la, 0.18, 0];
    }
    const g = Math.floor((c.f + s * 40) / 70);
    p.look = (hash(g + s) - 0.5) * 0.8 * (hash(g * 3 + s) > 0.5 ? 1 : 0); // occasional glances
    p.blink = blinkAt(c.f, s);
    return p;
}
function walk(c, amp = 1, pace = c.pace) {
    const p = idle(c), ph = TAU * pace * c.t + c.s * 2;
    p.look = 0;
    if (c.view === 'side') {
        p.lR = legSide(ph, 0.44 * amp);
        p.lL = legSide(ph + Math.PI, 0.44 * amp);
        p.aR = [-0.55 * amp * Math.sin(ph - 0.3), 0.18 + 0.45 * pos(-Math.sin(ph - 0.7)), 0];
        p.aL = [0.55 * amp * Math.sin(ph - 0.3), 0.18 + 0.45 * pos(Math.sin(ph - 0.7)), 0];
        p.lean = 0.06 * amp;
        p.hd = -0.035 * Math.sin(2 * ph - 0.9);
    }
    else {
        p.lR = legFront(ph, 0.3 * amp);
        p.lL = legFront(ph + Math.PI, 0.3 * amp);
        p.x = 0.018 * Math.sin(ph);
        p.tilt = -0.035 * Math.sin(ph);
        p.aR = [0.12 + 0.07 * Math.sin(ph - 0.3), 0.22 + 0.18 * Math.sin(ph + 0.2), 0];
        p.aL = [0.12 - 0.07 * Math.sin(ph - 0.3), 0.22 - 0.18 * Math.sin(ph + 0.2), 0];
        p.hd = 0.045 * Math.sin(ph - 0.6);
    }
    p.y = 0.014 * amp * pos(Math.cos(2 * ph)); // spring at the passing position
    p.hat = 0.012 * Math.sin(2 * ph - 1.5); // hat lags the head bob (follow-through)
    p.hy = -0.006 * Math.cos(2 * ph - 0.8);
    p.tsy = 1 + 0.018 * Math.cos(2 * ph + 0.4);
    return p;
}
const ACTS = {
    idle,
    walk: (c) => walk(c),
    pull: (c) => { const p = walk(c); if (c.view !== 'side') {
        p.aR = [0.42, -0.08, 0];
        p.hR = 'fist';
    }
    else
        p.aL = [-0.7, 0.1, 0]; return p; },
    talk: (c) => {
        const p = idle(c), B = 16, q = c.f + c.s * 7, bi = Math.floor(q / B), bt = (q % B) / B;
        const G = [[0.3, 1.1], [0.5, 1.45], [0.22, 0.75], [0.4, 0.95], [0.6, 1.6], [0.35, 1.3]];
        const g0 = G[Math.floor(hash(bi - 1 + c.s) * G.length)], g1 = G[Math.floor(hash(bi + c.s) * G.length)], e = backOut(bt * 2.4);
        p.aR = [lerp(g0[0], g1[0], e), lerp(g0[1], g1[1], e), 0.25];
        p.hR = 'open';
        const h2 = sm((0.45 - Math.sin(q * 0.035)) / 0.3);
        p.aL = blendArm(REST, [0.22, 0.6, 0.15], h2);
        p.hL = h2 > 0.5 ? 'open' : 'fist'; // v12: the free hand eases in/out slowly (was a hard on/off switch)
        p.lean = 0;
        p.tilt += 0.02 * Math.sin(q * 0.09) - 0.03 * (p.aR[0] - 0.4);
        p.hd += 0.04 * (p.aR[0] - 0.4);
        return p;
    },
    push: (c) => {
        const p = walk(c, 0.9), hy = (1.05 / c.scale) - (SK.T + SK.S + SK.FH); // FACES: handle height relative to the (shorter) hip
        if (c.view === 'side') {
            p.aR = armIK(0.36, hy, -1, 'side');
            p.aL = armIK(0.34, hy + 0.01, -1, 'side');
            p.lean = 0.13;
        }
        else if (c.view === 'front') {
            p.aR = armIK(0.13, 0.27, 1);
            p.aL = armIK(0.13, 0.27, 1);
            p.tilt *= 0.5;
        }
        else {
            p.aR = armIK(0.16, 0.3, 1);
            p.aL = armIK(0.16, 0.3, 1);
        }
        p.hd *= 0.6;
        p.hR = p.hL = 'fist';
        return p;
    },
    point: (c) => {
        const p = idle(c), e = backOut(c.lf / 9), jab = 0.07 * Math.pow(pos(Math.sin(c.f * 0.26 + c.s)), 6);
        p.aR = c.pointUp ? [2.75 * e + jab, 0.05, 0] : [1.52 * e + jab, 0.04 + 0.1 * (1 - e), 0];
        p.hR = 'point';
        p.aL = REST;
        p.turn = 0.25 * e;
        p.look = 0.8 * e;
        p.tilt -= 0.03 * e;
        p.brow = 0.008;
        return p;
    },
    cross: (c) => {
        const p = idle(c), e = sm(c.lf / 8);
        p.aR = blendArm(p.aR, armIK(-0.11, 0.24, 1), e);
        p.aL = blendArm(p.aL, armIK(-0.08, 0.21, 1), e);
        p.hd = 0.07 + 0.02 * Math.sin(c.t * 2);
        p.tilt = 0.025;
        p.lR = [0.06, 0, 0, 0.07 * Math.pow(pos(Math.sin(c.f * 0.55)), 2)]; // impatient foot tap
        return p;
    },
    flex: (c) => {
        const p = idle(c), e = backOut(c.lf / 8), pumpL = Math.pow(pos(Math.sin(c.f * 0.2)), 2), pumpR = Math.pow(pos(Math.sin(c.f * 0.2 + Math.PI)), 2);
        p.aL = blendArm(p.aL, [1.4 + 0.08 * pumpL, 1.9 - 0.25 * pumpL, 0], e);
        p.aR = blendArm(p.aR, [1.4 + 0.08 * pumpR, 1.9 - 0.25 * pumpR, 0], e);
        p.tilt = 0.04 * (pumpL - pumpR);
        p.tsy = 1.03 + 0.015 * (pumpL + pumpR);
        p.hd = -0.05 * (pumpL - pumpR);
        p.lL = [0.12, 0, 0, 0];
        p.lR = [0.12, 0, 0, 0];
        p.y = 0.008 * (pumpL + pumpR);
        return p;
    },
    shrug: (c) => {
        const p = idle(c), u = (c.lf % 40) / 40, k = sm(u / 0.2) * (1 - sm((u - 0.7) / 0.25));
        p.sh = 0.045 * k;
        p.hy = -0.03 * k;
        p.hd = 0.13 * k;
        p.brow = 0.02 * k;
        p.aL = [0.18 + 0.2 * k, 0.3 + 1.15 * k, 0.3];
        p.aR = [0.18 + 0.2 * k, 0.3 + 1.15 * k, 0.3];
        p.hL = p.hR = 'open';
        return p;
    },
    slump: (c) => {
        const p = idle(c), sigh = Math.pow(pos(Math.sin((TAU * c.t) / 2.8 + c.s)), 4);
        p.tsy = 0.96 + 0.025 * sigh;
        p.sh = -0.025 + 0.02 * sigh;
        p.hy = -0.03;
        p.lookY = -0.025;
        p.hd = 0.05;
        p.aL = [0.02, 0.03, 0];
        p.aR = [0.02, 0.03, 0];
        p.stL = p.stR = 1.05;
        p.lL = [0.04, 0, 0, 0.05];
        p.lR = [0.04, 0, 0, 0.05];
        p.tilt = 0.02 * Math.sin(c.t);
        return p;
    },
    bounce: (c) => {
        const p = idle(c), P = 17, u = ((c.f + c.s * 5) % P) / P, air = u < 0.72 ? Math.sin((Math.PI * u) / 0.72) : 0, land = u >= 0.72 ? Math.sin((Math.PI * (u - 0.72)) / 0.28) : 0;
        p.y = 0.13 * air;
        p.sq = 1 + 0.07 * air - 0.12 * land;
        const arm = 2.35 + 0.25 * Math.sin(TAU * u - 0.8); // arms lag the body (overlap)
        p.aL = [arm, 0.25 + 0.2 * land, 0];
        p.aR = [arm, 0.25 + 0.2 * land, 0];
        p.hL = p.hR = 'open';
        p.lL = [0.06, 0, 0, 0.18 * air];
        p.lR = [0.06, 0, 0, 0.18 * air];
        p.hat = 0.025 * land;
        p.brow = 0.012;
        return p;
    },
    cheer: (c) => {
        const p = idle(c), w = Math.sin(c.f * 0.4 + c.s), e = backOut(c.lf / 8);
        p.aL = blendArm(p.aL, [2.5 + 0.12 * w, 0.3, 0], e);
        p.aR = blendArm(p.aR, [2.5 - 0.12 * w, 0.3, 0], e);
        p.hL = p.hR = 'open';
        p.y = 0.02 * pos(Math.sin(c.f * 0.4));
        p.hd = 0.05 * w;
        return p;
    },
    tired: (c) => {
        const p = idle(c), pant = Math.sin((TAU * c.t) / 1.05 + c.s);
        p.tsy = 0.98 + 0.026 * pant;
        p.sh = 0.012 * pant - 0.02;
        p.hy = -0.02 + 0.008 * pant;
        p.aR = [0.0, 0.0, 0];
        p.stR = 1.16;
        p.aL = [0.05, 0.04, 0];
        p.stL = 1.04;
        p.tilt = -0.1 + 0.01 * Math.sin(c.t * 1.7);
        p.hd = 0.13;
        p.lookY = -0.012;
        p.x = -0.02 + 0.008 * Math.sin((TAU * c.t) / 1.6);
        p.lL = [0.06, 0, 0, 0.06];
        p.lR = [0.02, 0, 0, 0.02];
        p.sweat = 1;
        p.swing = 0.04 * Math.sin((TAU * c.t) / 1.6 + 1);
        if (c.view === 'side') {
            p.lean = 0.12;
            p.tilt = 0;
            p.hd = -0.1;
            p.aR = [-0.04, 0, 0];
            p.lL = [0.05, -0.12, 0, 0];
            p.lR = [-0.05, -0.12, 0, 0];
        }
        return p;
    },
    tiredWalk: (c) => {
        const pace = c.pace * 0.62, p = walk(c, 0.72, pace), ph = TAU * pace * c.t + c.s * 2;
        p.tsy = 0.98 + 0.02 * Math.cos(2 * ph);
        p.sweat = 1;
        p.stR = 1.16;
        p.lookY = -0.015;
        if (c.view === 'side') {
            p.lean = 0.17;
            p.hd = -0.12 - 0.03 * Math.sin(2 * ph);
            p.aR = [-0.12 + 0.05 * Math.sin(ph), 0.02, 0];
            p.aL = [0.3 * Math.sin(ph - 0.3), 0.15, 0];
        }
        else {
            p.tilt = -0.09 + 0.03 * Math.sin(ph);
            p.hd = 0.12;
            p.aR = [0.0, 0.0, 0];
        }
        p.swing = 0.12 * Math.sin(ph - 0.8); // basket swings behind the step
        p.y *= 0.4;
        return p;
    },
    wink: (c) => {
        const p = idle(c), e = backOut(c.lf / 7);
        p.aR = blendArm(p.aR, [0.8, 1.55, 0], e);
        p.hR = e > 0.4 ? 'thumb' : 'fist';
        p.aL = REST;
        p.hd = 0.11 * sm(c.lf / 6) + 0.02 * Math.sin(c.t * 2);
        p.turn = 0.12;
        p.look = 0.25;
        p.tilt = 0.03;
        p.y = 0.03 * Math.sin(Math.PI * cl(c.lf / 7)) * (c.lf < 7 ? 1 : 0);
        return p;
    },
    lookSide: (c) => { const p = idle(c), d = c.dir; p.turn = 0.4 * d; p.look = 0.9 * d; p.hd = -0.05 * d + 0.02 * Math.sin(c.t * 1.3); return p; },
    think: (c) => {
        const p = idle(c), e = sm(c.lf / 8);
        p.aR = blendArm(p.aR, armIK(0.04, SK.NECK + SK.HC - SK.RY * 0.92, 1), e);
        p.aL = blendArm(p.aL, armIK(-0.13, 0.17, 1), e);
        p.hd = 0.09 + 0.025 * Math.sin(c.f * 0.15);
        p.look = 0.7;
        p.lookY = 0.012;
        p.turn = 0.12;
        return p;
    },
    present: (c) => {
        const p = idle(c), e = backOut(c.lf / 9), w = Math.sin(c.f * 0.18 + c.s);
        p.aR = blendArm(p.aR, [0.72 + 0.1 * w, 0.85 - 0.15 * w, 0.3], e);
        p.aL = blendArm(p.aL, [0.22, 0.3, 0.1], e);
        p.hL = p.hR = 'open'; // HANDS: one hand offers, the other hangs
        p.tsy = 1.02;
        p.hd = 0.06 * w;
        p.y = 0.04 * Math.sin(Math.PI * cl(c.lf / 9)) * (c.lf < 9 ? 1 : 0);
        return p;
    },
    proud: (c) => {
        const p = idle(c), b = pos(Math.sin((TAU * c.t) / 1.3 + c.s));
        p.aL = HIP_HAND;
        p.aR = [0.3, 0.75, 0.15];
        p.tsy = 1.03 + 0.01 * b;
        p.y = 0.012 * b;
        p.hd = 0.06;
        p.lL = [0.09, 0, 0, 0];
        p.lR = [0.09, 0, 0, 0];
        return p;
    },
    eureka: (c) => {
        const p = idle(c), e = backOut(c.lf / 7);
        p.aR = blendArm(p.aR, [2.95, 0.05, 0], e);
        p.hR = 'point';
        p.aL = REST;
        p.y = 0.09 * Math.sin(Math.PI * cl(c.lf / 9)) * (c.lf < 9 ? 1 : 0);
        p.sq = 1 + 0.06 * Math.sin(Math.PI * cl(c.lf / 9));
        p.lookY = 0.015;
        p.look = 0.4;
        p.brow = 0.015;
        p.hat = 0.03 * Math.sin(Math.PI * cl((c.lf - 4) / 8));
        return p;
    },
    type: (c) => {
        const p = idle(c), j = 0.008 * Math.sin(c.t * 1.6 + c.s), k = 0.006 * Math.sin(c.t * 1.1 + 2); // v12: slow hand drift (the old 6 Hz writing jitter read as a shaking arm)
        p.aR = armIK(0.06 + j, 0.03 + 0.5 * k, 1);
        p.aL = armIK(0.07, 0.01, 1);
        p.hR = p.hL = 'fist';
        p.hd = 0.08;
        p.lookY = -0.01;
        return p;
    }, // HANDS: hands low on the lap/desk edge, elbows close; the right one writes
    phone: (c) => { const p = idle(c); p.aR = armIK(0.12, 0.33, 1); p.hR = 'fist'; p.hd = 0.1; p.lookY = -0.012; return p; }, // phone held at chest, head down
    wave: (c) => { const p = idle(c), e = backOut(c.lf / 8); p.aR = blendArm(p.aR, [2.3, 0.35 + 0.4 * Math.sin(c.f * 0.55), 0], e); p.hR = 'open'; p.hd = 0.05; return p; },
    // ---- NO SIGNS acts ----
    stand: (c) => { const p = idle(c); p.look *= 0.3; return p; },
    /** walking with both hands clasped behind the back (arms drawn behind the body sack) */
    backwalk: (c) => {
        const p = walk(c, 0.75, c.pace * 0.8);
        if (c.view === 'side') {
            p.aR = armIK(-0.13, 0.07, 1, 'side');
            p.aL = armIK(-0.12, 0.08, 1, 'side');
        }
        else {
            p.aR = armIK(0.03, 0.13, 1);
            p.aL = armIK(0.03, 0.13, 1);
        } // front/back: elbows out at the sides, hands meet behind the small of the back
        p.tsy = 1.02;
        p.hd *= 0.6;
        p.hR = p.hL = 'fist';
        return p;
    },
    /** both fists on the two sticks of a banner (sticks at +-0.3 m, hands at ear height; the set draws the banner above the head), pumping */
    placard: (c) => {
        const p = idle(c), e = backOut(c.lf / 8), pump = 0.045 * Math.pow(pos(Math.sin(c.f * 0.32 + c.s)), 2);
        p.aR = blendArm(p.aR, armIK(0.3, 0.6 + pump, -1), e);
        p.aL = blendArm(p.aL, armIK(0.3, 0.6 + pump, -1), e);
        p.hR = p.hL = 'fist';
        p.y = 0.02 * pump / 0.045;
        p.hd = 0.05 * Math.sin(c.f * 0.16 + c.s);
        p.lookY = 0.01;
        return p;
    },
    /** one fist punching the air ("MORE!") */
    fistup: (c) => {
        const p = idle(c), e = backOut(c.lf / 7), pump = Math.pow(pos(Math.sin(c.f * 0.36 + c.s)), 2);
        p.aR = blendArm(p.aR, [2.55 + 0.25 * pump, 0.25 - 0.2 * pump, 0], e);
        p.hR = 'fist';
        p.aL = blendArm(p.aL, HIP_HAND, e);
        p.hL = 'fist';
        p.y = 0.025 * pump;
        p.sq = 1 + 0.03 * pump;
        p.hd = -0.06 * pump;
        p.lookY = 0.012;
        return p;
    },
    /** on a bicycle: hips on the saddle (see RIDE_HIP), feet on the pedals, hands on the bar */
    ride: (c) => {
        const p = idle(c), ph = TAU * 1.1 * c.t * (c.pace / 1.45) + c.s * 2;
        if (c.view === 'side') {
            p.lean = 0.16;
            p.tilt = 0;
            const leg = (a) => { const tx = 0.13 + 0.1 * Math.cos(a), ty = -0.33 + 0.1 * Math.sin(a), [u, k] = ik(tx, ty, 0, 0, SK.T, SK.S, -1); return [u, k, -k * 0.4 - u * 0.3, 0]; };
            p.lR = leg(ph);
            p.lL = leg(ph + Math.PI);
            p.aR = armIK(0.33, 0.2, -1, 'side');
            p.aL = armIK(0.31, 0.21, -1, 'side');
        }
        else {
            const u = Math.sin(ph);
            p.lR = [0.05, 0, 0, 0.35 + 0.3 * u];
            p.lL = [0.05, 0, 0, 0.35 - 0.3 * u];
            p.aR = [0.42, 0.35, 0];
            p.aL = [0.42, 0.35, 0];
            p.x = 0.01 * u;
            p.tilt = 0.02 * u;
        }
        p.hR = p.hL = 'fist';
        p.look *= 0.3;
        return p;
    },
    /** gliding on skates: long push strokes, arms swing */
    skate: (c) => {
        const p = idle(c), ph = TAU * 0.55 * c.t + c.s * 2, a = Math.sin(ph);
        if (c.view === 'side') {
            p.lean = 0.2;
            p.tilt = 0;
            p.lR = [-0.1 - 0.45 * pos(a), 0.1 * pos(a), 0, 0];
            p.lL = [-0.1 - 0.45 * pos(-a), 0.1 * pos(-a), 0, 0];
            p.aR = [0.55 * a, 0.25, 0];
            p.aL = [-0.55 * a, 0.25, 0];
            p.hd = -0.04;
        }
        else {
            p.lR = [0.12 + 0.22 * pos(a), 0, 0, 0.25 * pos(a)];
            p.lL = [0.12 + 0.22 * pos(-a), 0, 0, 0.25 * pos(-a)];
            p.x = 0.05 * a;
            p.tilt = -0.06 * a;
            p.aR = [0.5 + 0.2 * a, 0.3, 0];
            p.aL = [0.5 - 0.2 * a, 0.3, 0];
            p.hL = p.hR = 'open';
        }
        p.y = 0.01 * Math.abs(a);
        return p;
    },
    /** acknowledging nod */
    nod: (c) => { const p = idle(c), k = Math.pow(pos(Math.sin(c.lf * 0.3)), 2) * (c.lf < 42 ? 1 : 0); p.hy -= 0.03 * k; p.lookY -= 0.012 * k; p.hd += 0.04 * k; return p; },
    /** DESERT: climbing a ladder (arms reach up alternately, knees lift) */
    climb: (c) => { const p = idle(c), ph = TAU * 0.85 * c.t + c.s, a = Math.sin(ph);
        if (c.view === 'side') { p.aR = [2.1 + 0.4 * a, -0.5 - 0.3 * a, 0]; p.aL = [2.1 - 0.4 * a, -0.5 + 0.3 * a, 0]; p.lR = [0.9 * pos(a), -1.4 * pos(a), 0.3, 0]; p.lL = [0.9 * pos(-a), -1.4 * pos(-a), 0.3, 0]; p.lean = 0.05; }
        else { p.aR = [2.55 + 0.3 * a, 0.25 - 0.2 * a, 0]; p.aL = [2.55 - 0.3 * a, 0.25 + 0.2 * a, 0]; p.lR = [0.05, 0, 0, 0.5 * pos(a)]; p.lL = [0.05, 0, 0, 0.5 * pos(-a)]; }
        p.hR = p.hL = 'fist'; p.look = 0; p.lookY = 0.01; p.y = 0.015 * Math.abs(a); return p; },
    /** DESERT: hauling a rope / bucket hand over hand */
    haul: (c) => { const p = idle(c), ph = TAU * 0.9 * c.t + c.s, a = Math.sin(ph);
        p.aR = [1.9 + 0.5 * a, -0.6 - 0.3 * a, 0]; p.aL = [1.9 - 0.5 * a, -0.6 + 0.3 * a, 0]; p.hR = p.hL = 'fist'; p.tilt = 0.03 * a; p.lookY = 0.01; p.tsy = 1.01; return p; },
    /** DESERT: an overhand throw (rope / pebble) - wind-up then release over ~0.5 s from the act start */
    throw: (c) => { const p = idle(c), u = cl(c.lf / 16), w = u < 0.5 ? sm(u / 0.5) : 1 - sm((u - 0.5) / 0.5);
        p.aR = [lerp(0.4, 2.8, u < 0.5 ? sm(u / 0.5) : 1) - (u > 0.5 ? 1.4 * sm((u - 0.5) / 0.5) : 0), -0.4 * w, 0]; p.hR = u > 0.6 ? 'open' : 'fist'; p.aL = [0.5, 0.4, 0]; p.tilt = -0.06 * w; p.lean = 0.04 * (u > 0.5 ? 1 : 0); return p; },
    /** DESERT: eating (hand to mouth every ~1.6 s) */
    eat: (c) => { const p = idle(c), k = Math.pow(pos(Math.sin(TAU * c.t / 1.7 + c.s)), 3);
        p.aR = blendArm([0.35, 0.9, 0.2], armIK(0.02, SK.NECK + SK.HC - SK.RY * 0.55, 1), k); p.hR = 'fist'; p.aL = [0.3, 0.8, 0.1]; p.hd = 0.03 * k; return p; },
    /** DESERT: leaning over a railing, both forearms resting on it */
    lean: (c) => { const p = idle(c); p.aR = armIK(0.16, 0.5, 1); p.aL = armIK(0.12, 0.5, 1); p.hR = p.hL = 'fist'; p.lean = 0.18; p.hd = 0.04; p.lookY = -0.012; return p; },
    /** DESERT: drawing in the sand with a walking stick held low in the right hand */
    draw: (c) => { const p = walk(c, 0.5, c.pace * 0.6); p.aR = [0.55 + 0.08 * Math.sin(c.t * 3), 0.2, 0]; p.hR = 'fist'; p.lookY = -0.02; p.hd = 0.05; return p; },
    /** DESERT: a fall-about laugh (bent over, hands on belly) */
    laugh: (c) => { const p = idle(c), b = Math.sin(c.f * 0.55 + c.s); p.aR = armIK(0.06, 0.2, 1); p.aL = armIK(0.06, 0.18, 1); p.hR = p.hL = 'fist';
        p.lean = 0.12 + 0.05 * b; p.tilt = 0.06 * b; p.y = 0.02 * pos(b); p.hd = 0.08 * b; p.tsy = 1 + 0.02 * b; return p; },
};
function blendArm(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
/** both hands on the cart handle bar (world), solved per view by 2-bone IK; weight c.hold.k blends from the action's own arms */
function applyGrip(p, c, view, dir, cam, S) {
    const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]), h = c.hold, sc = (h.sc ?? 1) * CART_K, k = h.k ?? 1;
    if (k <= 0)
        return;
    const side = view === 'side', sq = Math.sqrt(p.sq), sx = dir * S / sq, sy = S * p.sq;
    const drop = (l) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
    const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y, tr = -p.lean + p.tilt;
    const right = [Math.cos(yaw), -Math.sin(yaw)], r = h.ry;
    const hx = h.p[0] - 0.3 * sc * Math.cos(r), hz = h.p[2] + 0.3 * sc * Math.sin(r), bz = [Math.sin(r), Math.cos(r)];
    const local = (t) => {
        let wx = hx + bz[0] * t * sc, wz = hz + bz[1] * t * sc, wy = 1.0 * sc;
        // billboard parallax: slide the handle point along the camera ray onto the character's (vertical) plane -> hand and bar coincide on screen
        const nx = Math.sin(yaw), nz = Math.cos(yaw), den = (wx - cam.x) * nx + (wz - cam.z) * nz;
        if (Math.abs(den) > 1e-4) {
            const k2 = Math.min(3, Math.max(0.3, ((c.p[0] - cam.x) * nx + (c.p[2] - cam.z) * nz) / den));
            wx = cam.x + (wx - cam.x) * k2;
            wz = cam.z + (wz - cam.z) * k2;
            wy = cam.y + (wy - cam.y) * k2;
        }
        wx -= c.p[0];
        wz -= c.p[2];
        const x = (wx * right[0] + wz * right[1]) / sx - p.x, y = (wy + 0.03) / sy - hipY;
        return [x * Math.cos(-tr) - y * Math.sin(-tr), x * Math.sin(-tr) + y * Math.cos(-tr)];
    };
    let a = local(-0.12), b = local(0.12);
    if (a[0] > b[0])
        [a, b] = [b, a]; // a = left-most (screen), b = right-most
    if (side) {
        a = b = local(0);
    }
    const solve = (t, s, shx, st) => {
        const [u, e] = ik(s * t[0], t[1], s * shx, SK.SY * p.tsy + p.sh, SK.UA * st, SK.FA * st, side ? -1 : 1);
        return [u, e, 0];
    };
    const hL = solve(a, side ? 1 : -1, side ? -0.025 : -SK.SX, p.stL), hR = solve(b, 1, side ? 0.02 : SK.SX, p.stR);
    p.aL = blendArm(p.aL, hL, k);
    p.aR = blendArm(p.aR, hR, k);
    p.hL = p.hR = 'fist';
}
/** ENGINE v1.1 CARRY: a carried basket never goes into the floor. If the hanging hand would put the basket bottom (hand - 0.34,
 *  same point as camera.charPts basket) below 2 cm, the carrying arm bends (2-bone IK) to lift the hand just enough. */
function applyCarry(p, c, view, S) {
    const side = view === 'side', sy = S * p.sq, tr = -p.lean + p.tilt;
    const drop = (l) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
    const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y;
    const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    const shx = side ? 0.02 : SK.SX, shY = SK.SY * p.tsy + p.sh, a = p.aR, st = p.stR;
    // FK of the right hand (hip-relative, same as camera.charPts)
    const sh = rot(shx, shY, tr);
    let ang = tr + a[0];
    const el = rot(0, -SK.UA * st, ang);
    ang += a[1];
    const wr = rot(0, -SK.FA * st, ang);
    ang += a[2];
    const hd = rot(0, -0.035, ang);
    const hx = sh[0] + el[0] + wr[0] + hd[0], hy = hipY + sh[1] + el[1] + wr[1] + hd[1];
    const need = 0.34 + (0.02 - c.p[1]) / sy;
    if (hy >= need)
        return;
    // target wrist point in the torso frame, relative to the hips
    const ty = need + 0.035 - hipY, t = rot(hx, ty, -tr);
    const [u, e] = ik(t[0], t[1], shx, shY, SK.UA * st, SK.FA * st, side ? -1 : 1);
    p.aR = [u, e, 0];
}
function viseme(f, s) {
    const k = Math.floor((f + s * 5) / 3), h = hash(k * 7.13 + s);
    if (Math.floor((f + s * 11) / 3) % 6 === 5)
        return 'M';
    return h < 0.12 ? 'M' : h < 0.55 ? 'A' : h < 0.8 ? 'E' : 'O';
}
export function computePose(c, f, view, dir, cam) {
    const L = LOOKS[c.who], s = c.seed ?? (c.who.length * 1.37 + c.p[0] * 3.1 + c.p[2] * 1.7);
    const ctx = { f, t: f / 30, lf: c.lf ?? f, s, view, pace: c.pace ?? 1.45, dir, pointUp: !!c.pointUp, scale: L.scale ?? 1 };
    let p = ACTS[c.act ?? 'idle'](ctx);
    p.expr = c.expr ?? 'neutral';
    if (c.from && (c.k ?? 1) < 1) {
        const q = ACTS[c.from.act]({ ...ctx, lf: 999 });
        q.expr = c.from.expr ?? p.expr;
        p = blend(q, p, sm(c.k ?? 1));
        const to = c.expr ?? 'neutral', fr = c.from.expr ?? to, k = c.k ?? 1;
        if (fr !== to) { // a face changes part by part: brows lead, the mouth follows, the eyes switch hidden inside a blink; the head bobs
            p.expr = to;
            p.exB = k > 0.1 ? to : fr;
            p.exM = k > 0.45 ? to : fr;
            p.exE = k > 0.75 ? to : fr;
            if (k > 0.55 && k < 0.85)
                p.blink = true;
            p.hy += 0.012 * Math.sin(Math.PI * k);
            if (TAKE.has(to)) {
                const b = Math.sin(Math.PI * k);
                p.y += 0.035 * b;
                p.sq *= 1 + 0.06 * b;
                p.aL = blendArm(p.aL, [p.aL[0] + 0.45, p.aL[1] + 0.3, 0.2], b);
                p.aR = blendArm(p.aR, [p.aR[0] + 0.45, p.aR[1] + 0.3, 0.2], b);
                p.hL = p.hR = 'open';
            }
        }
    }
    if (c.talk) {
        p.vis = c.vis ?? viseme(f, s);
        p.hd += 0.05 * Math.sin(f * 0.37 + s);
        p.hy += 0.009 * Math.abs(Math.sin(f * 0.5 + s));
        p.brow += 0.012 * Math.pow(pos(Math.sin(f * 0.21 + s)), 3);
    }
    if (c.hold && cam)
        applyGrip(p, c, view, dir, cam, L.scale ?? 1);
    if (c.basket && !c.hold)
        applyCarry(p, c, view, L.scale ?? 1);
    {
        const P = POSTURE[p.expr];
        if (P) {
            p.tsy *= P[0];
            p.hy += P[1];
            p.lookY += P[2];
            p.hd += P[3] * (hash(s * 2.3) > 0.5 ? 1 : -1);
            if (P[4] && !c.sit && c.act !== 'walk') {
                p.lL[0] += P[4];
                p.lR[0] += P[4];
            }
        }
    }
    if (c.sit) {
        const kk = Math.sin(ctx.t * 2.4 + s), kd = 0.07 * (c.act === 'slump' ? 0.3 : 1); // RC: short legs dangle and kick under the chair
        if (view === 'side') {
            p.lL = [-1.45, 1.4 + 0.25 * kk * kd / 0.07, 0, 0];
            p.lR = [-1.4, 1.35 - 0.25 * kk * kd / 0.07, 0, 0];
        }
        else {
            const q = 2.2 * kd;
            p.lL = [1.45, -1.38 - q * kk, 0.2, 0];
            p.lR = [1.45, -1.38 + q * kk, 0.2, 0];
        } // v11 (RC sitting): thighs run out along the seat, a clear knee bend, shins drop (and swing) from the knees
        // FACES: hips stay on the chair seat (0.5 m) with the short legs dangling, independent of leg length
        const dr = (l) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
        p.y += SEAT_HIP - Math.max(dr(p.lL), dr(p.lR));
    }
    if (c.act === 'ride') {
        const dr = (l) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
        p.y = RIDE_HIP - Math.max(dr(p.lL), dr(p.lR));
    }
    // FACES: gaze -> pupils + 3/4 turn + head roll (RC: 7/10 faces look off-lens toward the partner/object, heads tilt 5-15 deg)
    if (view !== 'side') {
        let g = null;
        if (c.gaze === 'cam')
            g = 0;
        else if (c.gaze && cam) {
            const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]), dx = (c.gaze[0] - c.p[0]) * Math.cos(yaw) - (c.gaze[2] - c.p[2]) * Math.sin(yaw);
            g = cl(dx / 0.9, -1, 1) * dir * (view === 'back' ? -1 : 1);
        }
        const a = c.from && (c.k ?? 1) < 1 ? sm(c.k ?? 1) : 1;
        if (g !== null) {
            p.look = lerp(p.look, g, a);
            p.turn = lerp(p.turn, 0.55 * g, a);
            p.hd += -0.13 * g + (c.gaze === 'cam' ? 0.05 * (hash(s) - 0.5) : 0);
        }
        else {
            const d0 = hash(s * 1.9) > 0.5 ? 1 : -1;
            p.turn += 0.22 * d0;
            p.look += 0.35 * d0;
            p.hd += -0.05 * d0;
        } // never dead-front symmetric
    }
    if (c.look !== undefined)
        p.look = c.look;
    if (c.turn !== undefined)
        p.turn = c.turn;
    if (c.sweat)
        p.sweat = 1;
    return p;
}
const SEAT_HIP = 0.5;
export const RIDE_HIP = 0.6; // NO SIGNS: saddle height of the bike (bikes.tsx)
/** v9 (RC: the whole body acts the face): [torso stretch, head drop, gaze up/down, head tilt, wider stance] per expression */
const POSTURE = {
    sad: [0.96, -0.02, -0.012, 0.08, 0], worried: [0.98, -0.012, -0.006, 0.07, 0], tired: [0.96, -0.02, -0.01, 0.06, 0],
    proud: [1.035, 0.008, 0.01, 0.03, 0.04], smug: [1.025, 0.006, 0.008, 0.08, 0.03], happy: [1.02, 0.004, 0.004, 0.06, 0],
    grin: [1.03, 0.006, 0.006, 0.07, 0.04], shock: [1.04, 0.01, 0.004, -0.04, 0.07], surprised: [1.03, 0.008, 0.004, -0.05, 0.04], rage: [0.99, -0.008, 0, 0, 0.08], angry: [1.0, -0.006, 0, 0.03, 0.05]
};
const TAKE = new Set(['shock', 'surprised', 'grin', 'rage']); // chair seat (street.tsx: top at 0.47) + cushion of the body sack
// ---------- rendering (vanilla three.js port of the R3F <Character>; rebuilt every frame, textures/materials cached) ----------
const unit = new THREE.PlaneGeometry(1, 1);
const blobGeo = new THREE.CircleGeometry(1, 28);
const blobMat = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.26, depthWrite: false });
const mats = new Map();
const TINT = new THREE.Color('#ffffff');
const FAR = 0.74;
const FACE_LIT = 0.2, WHITE = new THREE.Color('#ffffff');
const isFace = (k) => /^(head|eyes|brows|mouth|acc)/.test(k);
const tintOf = (m, k) => { const far = k.endsWith('#far'); if (isFace(k)) m.color.copy(WHITE).lerp(TINT, FACE_LIT).multiplyScalar(far ? 0.93 : 1); else m.color.copy(TINT).multiplyScalar(far ? FAR : 1); };
/** global light tint of all characters (mood: golden day -> blue night) */
export function setCharTint(c) { TINT.copy(c); mats.forEach((m, k) => tintOf(m, k)); }
const BRIM = { fedora: { y: 0.58, R: 1.42 }, boater: { y: 0.58, R: 1.34 }, cap: { y: 0.36, R: 1.28 }, cloche: { y: 0.32, R: 1.15 } };
function faceDims(p) {
  const m = /^(head|hat):([a-z0-9]+):(front|side|back)(\|inkM)?$/.exec(p.key); if (!m) return null;
  const who = m[2], L = LOOKS[who], k = L.headK ?? 1, S = SHAPES[who];
  const brim = m[1] === 'head' && L.hat && m[3] !== 'back' ? BRIM[L.hat] : undefined;
  return { w: p.w, h: p.h, ax: p.ax, ay: p.ay, rx: SK.RX * k * S.w, ry: SK.RY * k * S.h, kind: m[1], brim };
}
function mat(p, far = false) {
  const k = p.key + (far ? '#far' : ''); let m = mats.get(k);
  if (!m) {
    const fd = faceDims(p);
    m = fd ? faceMaterial(p.tex, fd, !isFace(k))
      : new THREE.MeshBasicMaterial({ map: p.tex, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: !isFace(k) });
    tintOf(m, k); mats.set(k, m);
  }
  return m;
}
const CAST = { on: true };
function Part(parent, p, o = {}) {
  const { x = 0, y = 0, z = 0, sx = 1, sy = 1, far = false } = o;
  const m = new THREE.Mesh(unit, mat(p, far));
  m.position.set((p.w / 2 - p.ax) * sx + x, (p.ay - p.h / 2) * sy + y, z); m.scale.set(p.w * sx, p.h * sy, 1);
  m.castShadow = CAST.on; m.userData.rcPart = true; parent.add(m); return m;
}
function IF(parent, t, o = {}) { const { sy = 1, far = false, z = 0 } = o; Part(parent, t.ink, { sy, far, z }); Part(parent, t.fill, { sy, far, z: z + 0.0015 }); }
const G = (parent, pos, rotZ = 0) => { const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); g.rotation.z = rotZ; parent.add(g); return g; };
const ZT = {
  front: { lL: 0, lR: 0.0004, body: 0.012, aL: 0.02, aR: 0.026, head: 0.036 },
  side: { lL: -0.009, lR: 0.004, body: 0.012, aL: -0.004, aR: 0.026, head: 0.036 },
  back: { lL: 0, lR: 0.0004, body: 0.012, aL: 0.003, aR: 0.006, head: 0.036 },
};
/** extra props held in the right hand (desert film): a function (handGroup, pose, dir) => void, keyed by name */
export const HELD = {};
/** Build one character for frame f, as seen from camera position cam (THREE.Vector3). vel: world velocity per frame (or null). */
export function buildCharacter(c, f, cam, vel = null) {
  const L = LOOKS[c.who], S = L.scale ?? 1, hk = L.headK ?? 1, big = !!L.bigArms;
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]);
  let view = c.view && c.view !== 'auto' ? c.view : 'front', dir = c.dir ?? 1;
  const sp = vel ? Math.hypot(vel.x, vel.z) : 0;
  if (vel && sp > 0.0015) {
    const bw = c.act === 'backwalk' ? -1 : 1;
    const vx = bw * (vel.x * Math.cos(yaw) - vel.z * Math.sin(yaw)) / sp, vz = bw * (vel.x * Math.sin(yaw) + vel.z * Math.cos(yaw)) / sp;
    if (!c.view || c.view === 'auto') view = Math.abs(vx) > 0.6 ? 'side' : vz >= 0 ? 'front' : 'back';
    if (c.dir === undefined) dir = vx >= 0 ? 1 : -1;
  }
  if (view !== 'side' && c.dir === undefined) dir = 1;
  const p = computePose(c, f, view, dir, cam);
  const side = view === 'side', back = view === 'back', sg = side ? 1 : -1, Z0 = ZT[view];
  const Z = c.act === 'backwalk' && !back ? { ...Z0, aL: Z0.body - 0.006, aR: Z0.body - 0.004 } : Z0;
  setInkFlip(dir);
  const thigh = limbTex('leg', SK.T), shin = limbTex('shin', SK.S), foot = footTex(side ? 'side' : 'front', L.shoe ?? '#2a1d1a', L.outfit === 'dress');
  const ua = limbTex(big ? 'bigU' : 'arm', SK.UA, FACE), fa = limbTex(big ? 'bigF' : 'fore', SK.FA, FACE);
  const ex = { e: EXPR[p.exE ?? p.expr].e, b: EXPR[p.exB ?? p.expr].b, m: EXPR[p.exM ?? p.expr].m }, eyeK = p.blink && ex.e !== 'closed' && ex.e !== 'happy' ? (ex.e === 'wink' ? 'wink' : 'blink') : ex.e;
  const drop = (l) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y;
  const torsoRot = -p.lean + p.tilt;
  const root = new THREE.Group(); root.position.set(c.p[0], c.p[1], c.p[2]); root.rotation.y = yaw; root.userData.rcRoot = true;
  if (c.lie) { root.rotation.order = 'YXZ'; root.rotation.x = -Math.PI / 2 * c.lie; }
  if (c.roll) { root.rotation.order = 'YXZ'; root.rotation.z = c.roll; }
  if (c.blob !== false) { const b = new THREE.Mesh(blobGeo, blobMat); b.rotation.x = -Math.PI / 2; b.position.set(0, 0.006, 0); b.scale.set(0.27 * S, 0.15 * S, 1); root.add(b); }
  const sc = new THREE.Group(); sc.scale.set(dir * S / Math.sqrt(p.sq), S * p.sq, S); root.add(sc);
  const hips = G(sc, [0, hipY, 0]);
  const leg = (l, s, x, z, far) => {
    const g0 = G(hips, [x, 0, z], s * l[0]); IF(g0, thigh, { sy: 1 - l[3], far });
    const g1 = G(g0, [0, -SK.T * (1 - l[3]), 0], s * l[1]); IF(g1, shin, { far });
    const g2 = G(g1, [0, -SK.S, 0], -s * (l[0] + l[1]) + s * l[2]); IF(g2, foot, { far, z: 0.0002 });
  };
  leg(p.lL, sg, side ? -0.012 : -SK.HX, Z.lL, side);
  leg(p.lR, 1, side ? 0.012 : SK.HX, Z.lR, false);
  const torso = G(hips, [p.x, 0, 0], torsoRot);
  Part(torso, bodyTex(c.who, view), { z: Z.body, sy: p.tsy });
  const arm = (a, s, x, z, far, st, hand, basket, held) => {
    const ht = handTex(hand, big, FACE), comp = -(torsoRot + s * (a[0] + a[1] + a[2]));
    const g0 = G(torso, [x, SK.SY * p.tsy + p.sh, z], s * a[0]); IF(g0, ua, { sy: st, far });
    const g1 = G(g0, [0, -SK.UA * st, 0], s * a[1]); IF(g1, fa, { sy: st, far });
    const g2 = G(g1, [0, -SK.FA * st, 0], s * a[2]); IF(g2, ht, { far, z: 0.0004 });
    if (basket) { const gb = G(g2, [0, 0, 0], comp + p.swing); Part(gb, basketTex(), { z: -0.0012, far }); }
    if (held && HELD[held]) { const gh = G(g2, [0, -0.035, 0], comp); gh.scale.x = dir; HELD[held](gh, p, dir, c, f); }
  };
  const shx = side ? [-0.025, 0.02] : [-SK.SX, SK.SX];
  arm(p.aL, sg, shx[0], Z.aL, side, p.stL, p.hL, false, c.heldL);
  arm(p.aR, 1, shx[1], Z.aR, false, p.stR, p.hR, !!c.basket, c.held);
  const turn = side ? 1.15 : p.turn, rx = SK.RX * hk, ry = SK.RY * hk;
  const neck = G(torso, [0, SK.NECK * p.tsy + p.sh * 0.6 + p.hy, Z.head], p.hd);
  const head = G(neck, [0, SK.HC * hk, 0]);
  Part(head, headTex(c.who, view));
  if (!back) {
    const fg = G(head, [(side ? 0.12 : 0.16) * turn * hk, p.lookY * hk, 0.002]); fg.scale.set(hk * (1 - 0.22 * Math.min(1, Math.abs(turn))), hk, 1);
    Part(fg, eyesTex(eyeK, p.look * 2.2), { x: p.look * 0.024, y: -0.004, z: 0.001 });
    Part(fg, browsTex(ex.b), { x: p.look * 0.014, y: 0.066 + p.brow, z: 0.0015 });
    Part(fg, mouthTex(ex.m, p.vis), { x: p.look * 0.016 + (side ? 0.012 : 0), y: -0.112, z: 0.001 });
    Part(fg, accTex(c.who), { z: 0.002 });

  }
  if (!back) { const bt = beardTex(c.who); if (bt) { const bg = G(head, [(side ? 0.12 : 0.16) * turn * hk, p.lookY * hk, 0.0064]); bg.scale.set(hk * (1 - 0.22 * Math.min(1, Math.abs(turn))), hk, 1); Part(bg, bt, { x: p.look * 0.016 }); } }
  const hat = hatTex(c.who, view);
  if (hat) Part(head, hat, { y: p.hat, x: side ? 0.01 : 0, z: 0.006 });
  const drip = (f * 0.004) % 0.09;
  if (p.sweat > 0.5 && !back) Part(head, sweatTex(), { x: rx * 0.92, y: ry * 0.45 - drip, z: 0.008 });
  setInkFlip(1);
  root.userData.view = view; root.userData.dir = dir; root.userData.pose = p;
  return root;
}
export { SK, LOOKS, SHAPES, EXPR };
