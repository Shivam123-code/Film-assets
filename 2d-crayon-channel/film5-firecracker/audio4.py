# Score + SFX + mix for "The Town on Stilts" — every cue keyed to narration words / film events (events.json from the page).
import numpy as np, soundfile as sf, json, re
from scipy.signal import lfilter
SR = 48000; rng = np.random.default_rng(11)
WORDS = json.load(open('audio/words.json')); EV = json.load(open('audio/events.json')); LINES = {l['id']: l for l in json.load(open('audio/lines.json'))}
DUR = float(open('audio/dur.txt').read()); N = int(SR * DUR)
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def T(ph, frm=0):
    ws = [norm(x) for x in ph.split()]
    for i in range(len(WORDS)):
        if WORDS[i][1] < frm: continue
        if all(i + j < len(WORDS) and norm(WORDS[i + j][0]) == ws[j] for j in range(len(ws))): return WORDS[i][1]
    raise SystemExit('phrase ' + ph)
Tt = lambda d: np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.2): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
def put(buf, x, t, g=1.0):
    i = int(t * SR); 
    if i >= len(buf) or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    x = x[:len(buf) - i]; buf[i:i + len(x)] += x * g
def lp(x, k): return lfilter([k], [1, -(1 - k)], x)
def mx(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def hp(x, k): return x - lp(x, k)
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(f, d):
    p = max(2, int(SR / f)); n = int(SR * d); buf = rng.uniform(-1, 1, p); out = np.empty(n); 
    reps = n // p + 1; cur = buf.copy(); chunks = []
    for r in range(reps): chunks.append(cur.copy()); cur = 0.996 * 0.5 * (cur + np.roll(cur, -1))
    out = np.concatenate(chunks)[:n]; return out * env(n, 0.002, d * 0.5)
def note(f, d, kind='pluck'):
    t = Tt(d)
    if kind == 'pluck': return pluck(f, d)
    if kind == 'bell': return (np.sin(2*np.pi*f*t) + 0.4*np.sin(2*np.pi*f*2.76*t) + 0.2*np.sin(2*np.pi*f*5.4*t)) * env(len(t), 0.002, d*0.35)
    if kind == 'pad': return (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*1.003*t) + 0.25*np.sin(2*np.pi*f*2*t)) * np.minimum(1, t/0.25) * np.minimum(1, np.maximum(0, (d-t)/0.35))
    if kind == 'bass': return np.sin(2*np.pi*f*t) * env(len(t), 0.01, d*0.6)
    if kind == 'brass':  # soft filtered saw
        ph = (f * t) % 1; saw = 2 * ph - 1; return lp(saw, 0.08 + 0.1 * (f / 800)) * np.minimum(1, t / 0.04) * np.exp(-t / (d * 0.8)) * 1.6
    if kind == 'tuba': ph = (f * t) % 1; return lp(2 * ph - 1, 0.05) * np.minimum(1, t / 0.03) * np.exp(-t / (d * 0.5)) * 2.2
# ------------------------------------------------ sfx primitives
def click(f=2200, d=0.05): n = int(SR*d); return np.sin(2*np.pi*f*Tt(d)) * env(n, 0.0005, 0.008) + rng.normal(0, 0.3, n) * env(n, 0.0005, 0.004)
def thud(f=70, d=0.35): t = Tt(d); return np.sin(2*np.pi*f*t*(1 - 0.4*t)) * env(len(t), 0.002, 0.09)
def boom(d=1.4): t = Tt(d); return (np.sin(2*np.pi*48*t*(1 - 0.15*t)) + 0.5*lp(rng.normal(0, 1, len(t)), 0.02)*3) * env(len(t), 0.004, 0.4)
def clank(f=420): t = Tt(0.4); return (np.sin(2*np.pi*f*t) + 0.8*np.sin(2*np.pi*f*2.69*t) + 0.5*np.sin(2*np.pi*f*5.5*t)) * env(len(t), 0.001, 0.08)
def clack(f=95): t = Tt(0.25); return (np.sin(2*np.pi*f*t) * env(len(t), 0.001, 0.06) + 0.8*hp(rng.normal(0, 1, len(t)), 0.3) * env(len(t), 0.0005, 0.012) + 0.5*np.sin(2*np.pi*1400*t)*env(len(t), 0.0005, 0.01))
def ka(): return mx(clack(140) * 0.8, clank(780) * 0.35)
def thunk(): return mx(thud(62, 0.4) * 1.2, clack(80) * 0.6, clank(300) * 0.25)
def whoosh(d, f0=0.02, f1=0.25):
    n = int(SR*d); x = rng.normal(0, 1, n); k = np.linspace(f0, f1, n); y = np.zeros(n); acc = 0.0
    seg = 480; out = []
    for i in range(0, n, seg): kk = k[i]; yy = lfilter([kk], [1, -(1 - kk)], x[i:i+seg], zi=[acc * (1 - kk)])[0]; acc = yy[-1] if len(yy) else acc; out.append(yy)
    y = np.concatenate(out); return y * np.sin(np.pi * np.arange(n) / n) ** 2 * 3
def slide(f0, f1, d): t = Tt(d); ph = 2*np.pi*np.cumsum(f0*(f1/f0)**(t/d))/SR; return (np.sin(ph) + 0.15*np.sin(3*ph)) * np.minimum(1, t/0.03) * np.minimum(1, np.maximum(0, (d-t)/0.05))
def tick(g=1): return mx(click(3500, 0.02) * 0.6 * g, click(1800, 0.03) * 0.25 * g)
def ting(m=96): return note(m2f(m), 0.6, 'bell')
def scrape(d=0.35): n = int(SR*d); x = hp(rng.normal(0, 1, n), 0.3) * (0.6 + 0.4*np.sign(np.sin(2*np.pi*38*np.arange(n)/SR))); return x * np.sin(np.pi*np.arange(n)/n) * 0.5
def filing(d): n = int(SR*d); t = np.arange(n)/SR; x = hp(rng.normal(0, 1, n), 0.25) * (0.3 + 0.7*np.abs(np.sin(2*np.pi*4.5*t))); return x * 0.5
def paper(d=0.6): n = int(SR*d); x = hp(rng.normal(0, 1, n), 0.25) * (0.4 + 0.6*np.abs(np.sin(2*np.pi*7*np.arange(n)/SR))); return x * np.sin(np.pi*np.arange(n)/n) * 0.6
def flutter(d): n = int(SR*d); t = np.arange(n)/SR; x = hp(rng.normal(0, 1, n), 0.2) * (0.3 + 0.7*np.abs(np.sin(2*np.pi*11*t + 3*np.sin(2*np.pi*1.3*t)))); return x * np.minimum(1, t/0.2) * np.minimum(1, (d-t)/0.3) * 0.4
def scribble(d): n = int(SR*d); x = hp(rng.normal(0, 1, n), 0.5) * (0.5 + 0.5*np.sign(np.sin(2*np.pi*9*np.arange(n)/SR))); return x * 0.3
def honk(d=0.45, f=360): t = Tt(d); s = np.sign(np.sin(2*np.pi*f*t)) + np.sign(np.sin(2*np.pi*f*1.26*t)); return lp(s, 0.25) * np.minimum(1, t/0.01) * np.minimum(1, np.maximum(0, (d-t)/0.03)) * 0.5
def squeal(d): t = Tt(d); f = 2400 + 500*np.sin(2*np.pi*3.3*t) + 300*np.sin(2*np.pi*11*t); return np.sin(2*np.pi*np.cumsum(f)/SR) * np.minimum(1, t/0.05) * np.minimum(1, (d-t)/0.3) * 0.5 + hp(rng.normal(0, 1, len(t)), 0.4) * 0.2 * np.minimum(1, (d-t)/0.3)
def creak(d=0.9, f0=70): t = Tt(d); f = f0 + 30*np.sin(2*np.pi*1.1*t); ph = np.cumsum(f) / SR; saw = 2*(ph % 1) - 1; return lp(saw * (0.6 + 0.4*np.sign(np.sin(2*np.pi*23*t))), 0.12) * np.sin(np.pi*t/d) * 1.4
def rumble(d): n = int(SR*d); x = lp(rng.normal(0, 1, n), 0.006) * 12; return x * np.minimum(1, np.arange(n)/(SR*0.3)) * np.minimum(1, (n-np.arange(n))/(SR*0.4))
def wind(d): n = int(SR*d); x = lp(hp(rng.normal(0, 1, n), 0.02), 0.08) * 2; return x * (0.6 + 0.4*np.sin(2*np.pi*0.23*np.arange(n)/SR))
def bird(): t = Tt(0.18); return np.sin(2*np.pi*np.cumsum(3200 + 1200*np.sin(2*np.pi*14*t))/SR) * env(len(t), 0.01, 0.05)
def cricket(d):
    o = np.zeros(int(SR*d))
    for k in range(int(d/0.5)): t = Tt(0.22); put(o, np.sin(2*np.pi*4300*t) * (np.sin(2*np.pi*28*t) > 0.3) * 0.25, k*0.5)
    return o
def cheer(d): n = int(SR*d); x = lp(rng.normal(0, 1, n), 0.08) * 3 * (0.8 + 0.2*np.sin(2*np.pi*3*np.arange(n)/SR)); return x * np.minimum(1, np.arange(n)/(SR*0.2)) * np.minimum(1, (n - np.arange(n))/(SR*0.8))
def sparkle(d=0.6):
    o = np.zeros(int(SR*d))
    for k in range(7): put(o, note(m2f(96 + [0, 4, 7, 12, 7, 12, 16][k]), 0.25, 'bell'), k * d / 9, 0.25)
    return o
def splashL(d): n = int(SR*d); x = hp(rng.normal(0, 1, n), 0.18) * (0.7 + 0.3*np.abs(np.sin(2*np.pi*3.1*np.arange(n)/SR))); return lp(x, 0.6) * 0.5
def brickfall(d=1.6): o = np.zeros(int(SR*d)); [put(o, clack(160 + rng.uniform(-40, 60)) * rng.uniform(0.3, 0.8), rng.uniform(0, d - 0.25)) for _ in range(90)]; return o
def shimmer(d=1.0):
    o = np.zeros(int(SR*d))
    for k in range(12): put(o, note(m2f(84 + [0, 4, 7, 11, 12, 16, 19, 23, 24, 28, 31, 35][k]), 0.6, 'bell'), k * d / 14, 0.18)
    return o
def gun(): n = int(SR*0.5); x = rng.normal(0, 1, n); return (hp(x, 0.4) * env(n, 0.0003, 0.03) * 2.5 + lp(x, 0.05) * env(n, 0.001, 0.12) * 4 + np.sin(2*np.pi*90*np.arange(n)/SR) * env(n, 0.001, 0.08))
def hiss(d=1.0): n = int(SR*d); x = hp(rng.normal(0, 1, n), 0.45); return x * np.minimum(1, np.arange(n)/(SR*0.05)) * np.minimum(1, (n-np.arange(n))/(SR*0.4)) * 0.5
def torch(d): n = int(SR*d); x = lp(rng.normal(0, 1, n), 0.3) * (0.8 + 0.2*np.sin(2*np.pi*31*np.arange(n)/SR)); return x * np.minimum(1, np.arange(n)/(SR*0.1)) * np.minimum(1, (n-np.arange(n))/(SR*0.2)) * 0.6
def zipS(d=0.5): t = Tt(d); return slide(500, 1800, d) * 0.2 + hp(rng.normal(0, 1, len(t)), 0.4) * 0.25 * np.sin(np.pi*t/d)
def step(): t = Tt(0.09); return lp(rng.normal(0, 1, len(t)), 0.15) * env(len(t), 0.001, 0.02) * 2
def engine(d, f=38): t = Tt(d); s = np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*2*t) + 0.3*lp(rng.normal(0, 1, len(t)), 0.02) * 4; return s * np.minimum(1, t/0.3) * np.minimum(1, np.maximum(0, (d-t)/0.4)) * 0.4
def door(): return creak(0.7, 140) * 0.6
def coinS(): return (np.sin(2*np.pi*4200*Tt(0.5)) + 0.6*np.sin(2*np.pi*6100*Tt(0.5))) * env(int(SR*0.5), 0.0005, 0.08)
def sting(ms, d=0.8, kind='pluck'):
    o = np.zeros(int(SR*d))
    for m in ms: put(o, note(m2f(m), d * 0.9, kind), 0.0, 0.4)
    return o
# ---- extra timbres: Dutch street organ (reedy square + flute pipes), glock, e-piano
def organ(f, d): t = Tt(d); sq = np.sign(np.sin(2*np.pi*f*t)) * 0.35 + np.sin(2*np.pi*f*t) * 0.6 + 0.25*np.sin(2*np.pi*f*2*t) + 0.12*np.sin(2*np.pi*f*3*t); vib = 1 + 0.004*np.sin(2*np.pi*5.5*t); return lp(sq * vib, 0.35) * np.minimum(1, t/0.012) * np.minimum(1, np.maximum(0, (d - t)/0.04)) * 0.7
def epiano(f, d): t = Tt(d); return (np.sin(2*np.pi*f*t) + 0.3*np.sin(2*np.pi*f*2*t + 0.5*np.sin(2*np.pi*f*t)) ) * env(len(t), 0.004, d*0.55) * 0.8
def glock(f, d=0.8): t = Tt(d); return (np.sin(2*np.pi*f*t) + 0.25*np.sin(2*np.pi*f*3.99*t)) * env(len(t), 0.001, 0.35)
def notex(f, d, kind):
    if kind == 'organ': return organ(f, d)
    if kind == 'epiano': return epiano(f, d)
    if kind == 'glock': return glock(f, d)
    return note(f, d, kind)
mus = np.zeros(N)
def seq(t0, t1, mel, bass, bpm, g=0.3, kind='organ', step=0.5, shaker=True, bg=0.4, bkind='tuba', nd=None, waltz=False, chords=None, cg=0.12):
    b = 60 / bpm; i = 0; t = t0
    while t < t1 - 0.05:
        m = mel[i % len(mel)]
        if m: put(mus, notex(m2f(m), nd or 0.32, kind), t, g)
        if waltz:
            if bass and i % 3 == 0: put(mus, note(m2f(bass[(i // 3) % len(bass)]), 0.5, bkind), t, bg)
            if chords and i % 3 != 0: [put(mus, notex(m2f(c), 0.22, 'organ'), t, cg) for c in chords[(i // 3) % len(chords)]]
        else:
            if bass and i % 2 == 0: put(mus, note(m2f(bass[(i // 4) % len(bass)]), 0.5, bkind), t, bg)
            if shaker and i % 2 == 1: put(mus, hp(rng.normal(0, 1, int(SR*0.05)), 0.3) * env(int(SR*0.05), 0.002, 0.02), t, 0.06)
        i += 1; t += b * step
def pad(t0, d, ms, g=0.12):
    for m in ms: put(mus, note(m2f(m), d, 'pad'), t0, g / len(ms) * 2)
def stingx(ms, d=0.8, kind='organ', g=0.5, t=0):
    for k, m in enumerate(ms): put(mus, notex(m2f(m), d, kind), t + k * 0.06, g)
# ---- word times
L0 = lambda k: LINES[k]['t0']; L1 = lambda k: LINES[k]['t1']
tCaravan = T('And every caravan'); tWait = T('Wait. What river,'); tYoung = T('The young people asked'); tMerchant = T('So when a rich merchant'); tMarble = T('Marble floors,')
tWorked = T('And it worked.'); tWaving = T('Waving up at the old-timers,'); tWaveBack = T('The old-timers would wave back.'); tNight = T('Then one night,'); tPullsUp = T('And every old-timer quietly')
tYouSee = T('You see, desert ground'); tStorm = T('Now pour a whole mountain storm'); tGiant = T('then one giant wave.'); tMidnight = T('At midnight,'); tWall = T('And a wall of water'); tAlways = T('It goes exactly where')
tMorning = T('By morning,'); tLeans = T('And an old-timer leans'); tSameMorning = T('That same morning,'); tMonth = T('A month later,'); tBelieve = T('Believe the old-timers.'); tReal = T('And this part is real.'); tJustW = T("It's just waiting.")
# ================================================================ SCORE (desert: plucked oud-like hijaz tunes, hand drum, pads)
# D hijaz: D Eb F# G A Bb C D  (MIDI 62 63 66 67 69 70 72 74)
HJ = [62, 63, 66, 67, 69, 70, 72, 74]
def darbuka(t0, t1, bpm, g=0.25, pat='D-tt-D-t'):
    b = 60 / bpm / 2; t = t0; i = 0
    while t < t1 - 0.05:
        c = pat[i % len(pat)]
        if c == 'D': put(mus, thud(90, 0.25), t, g * 1.2)
        elif c == 't': put(mus, click(2900, 0.04) * 0.6, t, g * 0.5); put(mus, click(1700, 0.05) * 0.4, t, g * 0.5)
        i += 1; t += b
m1 = [62, 66, 67, 69, 70, 69, 67, 66, 67, 66, 63, 62, 0, 62, 63, 66]
m2 = [69, 70, 72, 74, 72, 70, 69, 0, 67, 69, 70, 69, 67, 66, 63, 62]
seq(0.3, tCaravan, m1, [38, 38, 43, 38], 112, 0.28, 'pluck', 0.5, False, 0.35, 'bass'); darbuka(0.3, tCaravan, 112, 0.22)
seq(tCaravan, tWait, m2 + m1, [38, 43, 38, 45], 120, 0.28, 'pluck', 0.5, False, 0.35, 'bass'); darbuka(tCaravan, tWait, 120, 0.25, 'D-tD-tt-')
for k in range(int((tWait - tCaravan) / 1.0)): put(mus, note(m2f(93), 0.3, 'bell'), tCaravan + k * 1.0, 0.08)   # camel bells
pad(tWait, tMerchant - tWait, [50, 57, 62, 63], 0.22); seq(tWait + 0.5, tMerchant, [62, 0, 63, 0, 66, 0, 63, 0], [38], 70, 0.2, 'pluck', 1.0, False, 0.25, 'bass')
stingx([62, 66, 69, 74], 0.9, 'brass', 0.4, tMerchant); seq(tMerchant + 0.6, tWorked, [62, 62, 66, 69, 74, 72, 70, 69, 67, 66, 67, 69], [38, 45], 100, 0.3, 'organ', 0.5, False, 0.45, 'tuba'); darbuka(tMerchant + 0.6, tWorked, 100, 0.28, 'D-D-t-t-')
stingx([62, 66, 69, 74, 78], 0.8, 'brass', 0.45, tMarble)
seq(tWorked, tWaveBack, m2 + m1, [38, 43, 45, 38], 126, 0.3, 'pluck', 0.5, False, 0.38, 'bass'); darbuka(tWorked, tWaveBack, 126, 0.25, 'D-tD-tt-')
pad(tWaveBack, tNight - tWaveBack, [50, 57, 62, 66], 0.26); seq(tWaveBack + 0.3, tNight, [74, 0, 72, 0, 70, 0, 69, 0, 67, 0, 66, 0], [38], 64, 0.16, 'pluck', 1.0, False, 0.2, 'bass')
pad(tNight, tYouSee - tNight, [38, 50, 57, 63], 0.18); [put(mus, tick(0.5), tPullsUp + k * 0.9, 0.12) for k in range(int((tYouSee - tPullsUp) / 0.9))]
seq(tYouSee, tStorm, [74, 76, 78, 81, 78, 76], [], 108, 0.22, 'glock', 0.5, False)
pad(tStorm, tMidnight - tStorm, [38, 45, 50, 51], 0.3); darbuka(tStorm + 1.0, tMidnight - 0.4, 92, 0.3, 'D---D-D-'); stingx([38, 50, 62], 1.6, 'brass', 0.5, tGiant)
mus[int((tMidnight - 0.3) * SR):int((tWall - 0.2) * SR)] *= 0.15
darbuka(tWall, tAlways + 1.5, 140, 0.45, 'DDtDtDDt'); stingx([38, 41, 45, 50], 1.4, 'brass', 0.6, tWall); pad(tWall, tAlways + 1.5 - tWall, [38, 45, 51, 57], 0.35)
pad(tMorning, tSameMorning - tMorning, [50, 57, 62, 66], 0.18); stingx([74, 70, 66], 0.4, 'pluck', 0.4, L1('d06') + 0.1)
seq(tSameMorning, tReal, m1, [38, 43], 96, 0.24, 'pluck', 0.5, False, 0.3, 'bass'); stingx([62, 66, 69, 74], 0.9, 'bell', 0.35, tBelieve)
pad(tReal, DUR - tReal, [50, 57, 62, 66, 69], 0.24); seq(tReal + 0.5, DUR - 1.5, [74, 0, 72, 70, 69, 0, 67, 66], [38, 45], 84, 0.2, 'pluck', 1.0, False, 0.25, 'bass')
stingx([62, 66, 69, 74, 78], 1.2, 'bell', 0.45, tJustW + 0.8)
# ================================================================ SFX (event names exported by the page)
sfx = np.zeros(N); hits = np.zeros(N); amb = np.zeros(N)
def bleat(): t = Tt(0.6); f = 520 + 60 * np.sin(2*np.pi*7*t); x = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * 0.4 + np.sin(2*np.pi*np.cumsum(f*2)/SR) * 0.3; return lp(x, 0.3) * (1 + 0.6*np.sin(2*np.pi*18*t)) * env(len(t), 0.03, 0.25)
def cluck(): t = Tt(0.12); return lp(np.sin(2*np.pi*np.cumsum(900 - 300*t/0.12)/SR) + rng.normal(0, 0.3, len(t)), 0.4) * env(len(t), 0.002, 0.04)
def drip(): t = Tt(0.15); return np.sin(2*np.pi*np.cumsum(1400 + 2600*t/0.15)/SR) * env(len(t), 0.001, 0.04)
def rainS(d): n = int(SR*d); x = hp(rng.normal(0, 1, n), 0.25) * 0.6 + lp(rng.normal(0, 1, n), 0.05) * 1.5; return x * np.minimum(1, np.arange(n)/(SR*0.8)) * np.minimum(1, (n-np.arange(n))/(SR*0.8))
def thunder(d=3.0): n = int(SR*d); x = lp(rng.normal(0, 1, n), 0.01) * 18 * np.exp(-np.arange(n)/(SR*1.1)) * (1 + 0.6*np.sin(2*np.pi*0.9*np.arange(n)/SR)); return mx(x, boom(1.4) * 0.6)
def roar(d=4.0): n = int(SR*d); x = mx(lp(rng.normal(0, 1, n), 0.03) * 6, hp(rng.normal(0, 1, n), 0.2) * 0.5); return x * np.minimum(1, np.arange(n)/(SR*0.6)) * np.minimum(1, (n-np.arange(n))/(SR*0.8))
def camelGroan(): t = Tt(0.9); f = 120 - 40*t; return lp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * 0.6, 0.12) * env(len(t), 0.05, 0.4)
def laughS(d=1.2): o = np.zeros(int(SR*d)); [put(o, slide(320 - k*6, 260 - k*6, 0.12) * 0.6 + hp(rng.normal(0, 1, int(SR*0.12)), 0.3) * 0.15, k * 0.17, 0.5) for k in range(int(d/0.17))]; return o
for t, name, g in EV:
    if name == 'whoosh': put(sfx, whoosh(0.9), t - 0.3, 0.9 * g)
    elif name == 'pop': put(sfx, note(m2f(86), 0.15, 'bell'), t, 0.4 * g)
    elif name == 'goat': put(sfx, bleat(), t, 0.7 * g); put(sfx, bleat(), t + 0.8, 0.45 * g)
    elif name == 'hen': [put(sfx, cluck(), t + k * 0.16 + rng.uniform(0, 0.05), 0.5 * g) for k in range(5)]
    elif name == 'tick': [put(sfx, tick(), t + k * 0.5, 0.6 * g) for k in range(3)]
    elif name == 'camels': put(sfx, camelGroan(), t, 0.6 * g); [put(sfx, step(), t + k * 0.35, 0.25 * g) for k in range(int(5 / 0.35))]
    elif name == 'laugh': put(sfx, laughS(1.6), t, 0.8 * g); put(sfx, laughS(1.2) * 0.7, t + 0.3, 0.6 * g)
    elif name == 'pebble': put(hits, clack(500 + rng.uniform(-80, 80)) * 0.7, t, 0.55 * g); put(hits, clack(300) * 0.5, t + 0.06, 0.4 * g)
    elif name == 'chisel': [put(sfx, mx(clank(1800) * 0.5, click(3200, 0.03)), t + k * 0.32, 0.45 * g) for k in range(6)]
    elif name == 'sting': stingx([62, 63, 66], 0.6, 'pluck', 0.4 * g, t)
    elif name == 'ladder': put(sfx, mx(creak(0.6, 160) * 0.6, scrape(0.4) * 0.4), t, 0.7 * g); put(hits, clack(220), t + 0.6, 0.6 * g)
    elif name == 'fanfare': pass
    elif name == 'scrape': put(sfx, scrape(2.6) * 0.6, t, 0.7 * g)
    elif name == 'build': put(sfx, mx(brickfall(1.4), shimmer(1.2) * 0.6), t, 0.8 * g); put(hits, thud(70, 0.3), t + 0.5, 0.6 * g)
    elif name == 'splash': put(sfx, splashL(1.2), t, 0.8 * g)
    elif name == 'ding': put(sfx, note(m2f(88), 0.8, 'bell'), t, 0.45 * g)
    elif name == 'sparkle': put(sfx, sparkle(0.9), t, 0.8 * g)
    elif name == 'flicker': put(sfx, slide(2200, 1800, 0.25) * 0.15, t, 0.4 * g)
    elif name == 'click': put(hits, mx(clack(260) * 0.8, click(2400, 0.03) * 0.6), t, 0.9 * g)
    elif name == 'door': put(sfx, door(), t, 0.7 * g); put(hits, thud(80, 0.25), t + 0.6, 0.5 * g)
    elif name == 'drip': [put(sfx, drip(), t + k * 0.21 + rng.uniform(0, 0.06), 0.5 * g) for k in range(8)]
    elif name == 'pour': put(sfx, splashL(2.2) * 0.6, t, 0.7 * g)
    elif name == 'thunder': put(hits, thunder(3.2), t + 0.25, 0.9 * g)
    elif name == 'rain': put(sfx, rainS(7.0), t, 0.7 * g)
    elif name == 'rumble': put(sfx, rumble(3.5), t, 0.9 * g)
    elif name == 'rattle': [put(sfx, clack(620 + rng.uniform(-60, 60)), t + k * 0.07, 0.3 * g) for k in range(22)]
    elif name == 'roar': put(hits, roar(5.0), t, 1.0 * g)
    elif name == 'birds': [put(sfx, bird(), t + rng.uniform(0, 3.0), 0.35 * g) for _ in range(9)]
    elif name == 'creak': put(sfx, creak(0.7, 120), t, 0.6 * g)
    elif name == 'title': put(hits, mx(boom(1.0) * 0.5, sparkle(0.8)), t, 0.6 * g)
# ---- ambience beds (desert wind + birds by day, crickets at night, water roar during the flood)
def bed(t0, t1, kind, g):
    d = max(0.1, t1 - t0)
    if kind == 'day': x = wind(d) * 0.35; [put(x, bird(), rng.uniform(0, d - 0.3), 0.18) for _ in range(int(d * 0.4))]
    elif kind == 'night': x = mx(cricket(d) * 0.5, wind(d) * 0.18)
    elif kind == 'storm': x = mx(rainS(d) * 0.6, wind(d) * 0.4)
    elif kind == 'flood': x = mx(roar(d) * 0.6, rumble(d) * 0.4)
    n = len(x); ramp_ = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (SR * 0.6)); put(amb, x * ramp_, t0, g)
bed(0, tNight, 'day', 0.8); bed(tNight, tYouSee + 0.6, 'night', 0.9); bed(tYouSee + 0.6, tStorm, 'day', 0.5); bed(tStorm, tMidnight, 'storm', 0.8); bed(tMidnight, tWall, 'night', 0.7)
bed(tWall, tMorning + 0.5, 'flood', 1.0); bed(tMorning, tSameMorning, 'flood', 0.4); bed(tSameMorning, DUR, 'day', 0.7)
# ================================================================ MIX (voice peak 0.5, music -19 dB under voice RMS + 50% duck, sfx -7 dB, hits +5 dB w/ sidechain)
vo, vsr = sf.read('audio/vo.wav'); vo = vo if vo.ndim == 1 else vo.mean(1); assert vsr == SR
voice = np.zeros(N); voice[:min(N, len(vo))] = vo[:N]; voice *= 0.5 / np.abs(voice).max()
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))
mus *= rms(voice) * 10 ** (-19 / 20) / rms(mus)
e = np.convolve(np.abs(voice), np.ones(2400) / 2400, 'same'); duck = 1 - 0.5 * np.clip(e / (e.max() * 0.15), 0, 1); duck = np.convolve(duck, np.ones(4800) / 4800, 'same'); mus *= duck
amb *= rms(voice) * 10 ** (-24 / 20) / max(1e-9, rms(amb)); amb *= (1 - 0.35 * np.clip(e / (e.max() * 0.15), 0, 1))
sfx *= 0.5 * 10 ** (-7 / 20) / max(1e-9, np.abs(sfx).max())
hits *= 0.5 * 10 ** (-7 / 20) * 10 ** (5 / 20) / max(1e-9, np.abs(hits).max())
he = np.convolve(np.abs(hits), np.ones(960) / 960, 'same'); dip = 1 - 0.45 * np.clip(he / (he.max() * 0.2 + 1e-9), 0, 1)
mix = np.tanh((voice * (0.75 + 0.25 * dip) + (mus + sfx + amb) * dip + hits) * 1.1) / np.tanh(1.1) * 0.95
sf.write('audio/mix.wav', np.stack([mix, mix], 1).astype(np.float32), SR)
print('voice rms', 20*np.log10(rms(voice)), 'music rms', 20*np.log10(rms(mus)), 'amb rms', 20*np.log10(rms(amb)), 'peak', np.abs(mix).max(), 'dur', DUR)
