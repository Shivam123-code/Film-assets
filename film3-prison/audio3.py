# Score + SFX + mix for "He ripped out every traffic light" — every cue keyed to narration words / film events (events.json from the page).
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
def beep(f=1000, d=0.12): t = Tt(d); return np.sign(np.sin(2*np.pi*f*t)) * 0.4 * np.minimum(1, t/0.004) * np.minimum(1, (d - t)/0.01)
def jack(d): n = int(SR*d); t = np.arange(n)/SR; x = (hp(rng.normal(0, 1, n), 0.3) * 0.8 + np.sin(2*np.pi*90*t)) * (0.5 + 0.5*np.sign(np.sin(2*np.pi*22*t))); return x * np.minimum(1, t/0.05) * np.minimum(1, (d - t)/0.1) * 0.6
def bikebell(): t = Tt(0.9); return (np.sin(2*np.pi*2350*t) + 0.6*np.sin(2*np.pi*3120*t)) * env(len(t), 0.001, 0.25) * (1 + 0.3*np.sin(2*np.pi*14*t)) * 0.5
def splashL(d): n = int(SR*d); x = hp(rng.normal(0, 1, n), 0.18) * (0.7 + 0.3*np.abs(np.sin(2*np.pi*3.1*np.arange(n)/SR))); return lp(x, 0.6) * 0.5
def crowd(d): n = int(SR*d); t = np.arange(n)/SR; x = lp(rng.normal(0, 1, n), 0.05) * 3 * (0.6 + 0.4*np.abs(np.sin(2*np.pi*2.3*t + np.sin(2*np.pi*0.7*t)))); return x * np.minimum(1, t/0.3) * np.minimum(1, (d - t)/0.5)
def moped(d): t = Tt(d); f = 110 + 20*np.sin(2*np.pi*0.8*t); ph = np.cumsum(f)/SR; x = lp(np.sign(np.sin(2*np.pi*ph)) * 0.5 + np.sin(4*np.pi*ph) * 0.3, 0.2); return x * np.sin(np.pi*t/d) * 0.5
def reverseB(): o = np.zeros(int(SR*1.6)); [put(o, beep(1200, 0.25), k*0.5, 0.6) for k in range(3)]; return o
def stretchS(): return slide(120, 420, 0.6) * 0.5
def eraser(d=0.7): n = int(SR*d); x = hp(rng.normal(0, 1, n), 0.4) * (0.5 + 0.5*np.abs(np.sin(2*np.pi*6*np.arange(n)/SR))); return x * 0.4
def brickfall(d=1.6): o = np.zeros(int(SR*d)); [put(o, clack(160 + rng.uniform(-40, 60)) * rng.uniform(0.3, 0.8), rng.uniform(0, d - 0.25)) for _ in range(90)]; return o
# ================================================================ "The prisoner who begged to stay" — score, SFX, beds, mix
MK = json.load(open('audio/markers.json'))
def ha(d=1.6, g=1.0):   # crowd laughter: bursts of voiced "ha" over a murmur
    n = int(SR * d); t = np.arange(n) / SR; o = lp(rng.normal(0, 1, n), 0.06) * 2.0 * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 5.5 * t)))
    for k in range(int(d * 9)):
        f = rng.uniform(180, 420); s = rng.uniform(0, d - 0.2); dd = rng.uniform(0.09, 0.16); tt = Tt(dd)
        put(o, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(4 * np.pi * f * tt) + 0.3 * hp(rng.normal(0, 1, len(tt)), 0.3)) * np.sin(np.pi * tt / dd) ** 2, s, rng.uniform(0.15, 0.35))
    return o * np.minimum(1, np.minimum(t, d - t) / 0.25) * g
def squeak(): tt = Tt(0.09); return np.sin(2 * np.pi * np.cumsum(3800 + 1400 * np.sin(2 * np.pi * 30 * tt)) / SR) * env(len(tt), 0.004, 0.03)
def humtune(d=2.2):   # a contented hum (vibrato sine, closed-mouth formant)
    o = np.zeros(int(SR * d)); notes = [67, 69, 71, 69, 67, 64, 67]; dt = d / len(notes)
    for k, m in enumerate(notes):
        tt = Tt(dt); f = m2f(m - 12) * (1 + 0.006 * np.sin(2 * np.pi * 5.2 * tt)); ph = 2 * np.pi * np.cumsum(f) / SR
        put(o, lp(np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph), 0.25) * np.minimum(1, np.minimum(tt, dt - tt) / 0.04), k * dt, 0.6)
    return o
def snore(): d = 1.4; tt = Tt(d); x = lp(rng.normal(0, 1, len(tt)), 0.02) * 6 * (0.5 + 0.5 * np.sin(2 * np.pi * 28 * tt)) * np.sin(np.pi * tt / d) ** 2; return x
def clap(n=10, d=1.6): o = np.zeros(int(SR * d)); [put(o, hp(rng.normal(0, 1, int(SR * 0.03)), 0.35) * env(int(SR * 0.03), 0.0005, 0.008), rng.uniform(0, d - 0.05), rng.uniform(0.3, 0.6)) for _ in range(int(n * d))]; return o
sfx = np.zeros(N); hits = np.zeros(N); amb = np.zeros(N)
for t, name, g in EV:
    if name == 'whoosh': put(sfx, whoosh(0.9), t - 0.3, 0.8 * g)
    elif name == 'laugh': put(sfx, ha(2.6, 1.0), t - 0.1, 1.0 * g); put(sfx, crowd(2.6) * 0.4, t, 0.6 * g)
    elif name == 'typestop': [put(sfx, click(2600, 0.03), t - 1.6 + k * 0.11, 0.4 * g) for k in range(14)]
    elif name == 'flash': put(sfx, mx(shimmer(0.7) * 0.6, whoosh(0.5, 0.05, 0.3) * 0.5), t, 0.7 * g)
    elif name == 'gavel': put(hits, mx(clack(150) * 1.2, thud(95, 0.25) * 0.9), t, 1.0 * g)
    elif name == 'cellclank': put(hits, mx(clank(260) * 0.8, clank(410) * 0.5, thud(70, 0.3) * 0.5), t, 0.8 * g); [put(sfx, clack(500 + 30 * k), t + 0.05 + k * 0.07, 0.15) for k in range(6)]
    elif name == 'bell': [put(sfx, mx(note(m2f(84), 0.5, 'bell'), note(m2f(91), 0.4, 'bell') * 0.5), t + k * 0.22, 0.6 * g) for k in range(8)]
    elif name == 'sheet': put(sfx, paper(0.6), t, 0.6 * g); put(sfx, whoosh(0.4, 0.05, 0.3), t + 0.3, 0.4 * g)
    elif name == 'punch': put(hits, mx(thud(85, 0.3) * 1.2, clack(120) * 0.6), t, 1.0 * g)
    elif name == 'hum': put(sfx, humtune(2.4), t, 0.7 * g)
    elif name == 'mop': [put(sfx, splashL(0.5) * np.linspace(1, 0, int(SR * 0.5)), t + k * 0.55, 0.5 * g) for k in range(3)]
    elif name == 'tink': [put(sfx, click(3200, 0.03), t + k * 0.18, 0.5 * g) for k in range(4)]
    elif name == 'ding': put(sfx, note(m2f(88), 0.8, 'bell'), t, 0.5 * g)
    elif name == 'pour': put(sfx, splashL(1.0) * np.linspace(0.3, 1, int(SR * 1.0)), t, 0.5 * g)
    elif name == 'rats': [put(sfx, squeak(), t + k * rng.uniform(0.15, 0.35), 0.5 * g) for k in range(5)]
    elif name == 'scritch': put(hits, scrape(0.32), t, 0.9 * g)
    elif name == 'click': put(sfx, click(1800, 0.04), t, 0.9 * g)
    elif name == 'snore': put(sfx, snore(), t, 0.8 * g)
    elif name == 'crash': put(hits, brickfall(1.2), t, 0.7 * g); put(sfx, whoosh(0.6), t, 0.5 * g)
    elif name == 'flip': put(sfx, whoosh(0.6, 0.05, 0.3), t, 0.6 * g); put(hits, thud(60, 0.4), t + 0.45, 0.8 * g)
    elif name == 'tap': put(hits, clack(210), t, 0.7 * g)
    elif name == 'clank': put(hits, clank(380), t, 0.6 * g)
    elif name == 'knock': put(hits, thud(110, 0.2), t, 0.9 * g)
    elif name == 'gold': [put(sfx, coinS(), t + k * 0.09, 0.4 * g) for k in range(3)]
    elif name == 'tick': [put(sfx, tick(), t + k * 0.3, 0.7 * g) for k in range(6)]
    elif name == 'vault': put(hits, mx(boom(1.2) * 0.7, clank(180) * 0.8, creak(0.9, 60) * 0.5), t, 1.0 * g)
    elif name == 'cuffs': [put(hits, mx(click(2400, 0.04), clank(900) * 0.4), t + k * 0.35, 0.8 * g) for k in range(2)]
    elif name == 'cardoor': put(hits, mx(thud(75, 0.3), clack(200) * 0.5), t, 0.9 * g)
    elif name == 'paper': put(sfx, flutter(1.2), t, 0.6 * g)
    elif name == 'carstart': put(sfx, engine(3.5, 40) * np.linspace(1, 0.2, int(SR * 3.5)), t, 0.7 * g)
    elif name == 'magic': put(sfx, shimmer(1.6), t, 0.8 * g); put(sfx, whoosh(1.0, 0.03, 0.4), t - 0.2, 0.6 * g)
    elif name == 'sparkle': put(sfx, sparkle(0.9), t, 0.7 * g)
    elif name == 'dig': [put(sfx, scrape(0.25), t + k * 0.42, 0.6 * g) for k in range(5)]
    elif name == 'crawl': [put(sfx, scrape(0.3) * 0.5, t + k * 0.5, 0.5 * g) for k in range(6)]
    elif name == 'scrape': put(sfx, scrape(0.6), t, 0.7 * g)
    elif name == 'timelapse': put(sfx, whoosh(1.4, 0.02, 0.3), t, 0.7 * g); put(sfx, shimmer(1.2), t + 0.4, 0.4 * g)
    elif name == 'cheer': put(sfx, crowd(1.8), t, 0.5 * g)
    elif name == 'truck': put(sfx, engine(4.5, 32), t - 0.5, 0.8 * g)
    elif name == 'gate': put(hits, mx(creak(1.6, 55) * 0.9, clank(240) * 0.6), t, 1.0 * g)
    elif name == 'clap': put(sfx, clap(12, 1.8), t, 0.6 * g)
    elif name == 'title': put(hits, mx(boom(1.0) * 0.5, sparkle(0.8)), t, 0.6 * g)
# ---- score (heist caper): every section keyed to the film's own markers
m = MK
put(mus, sting([45, 52, 57, 60], 0.5, 'brass'), 0.0, 0.45); pad(0.3, 4.6, [45, 52, 57, 60, 64], 0.2)
seq(m['tCourt'], 16.2, [69, 72, 76, 0, 74, 72, 71, 0, 69, 0, 76, 0], [45, 52, 50, 45], 156, 0.16, kind='organ', waltz=True, chords=[[60, 64, 69], [59, 62, 67]], bkind='tuba', bg=0.26)
pad(16.2, 6.4, [57, 60, 64, 69], 0.16); pad(22.6, 4.6, [53, 57, 60, 65], 0.14); seq(24.2, 27.0, [72, 0, 69, 0, 67, 0], None, 84, 0.1, kind='epiano', shaker=False)
seq(27.2, 32.6, [57, 0, 0, 0, 55, 0, 0, 0], [33, 33], 96, 0.1, kind='pluck', shaker=False); put(mus, sting([45, 57, 64], 0.8, 'brass'), 32.85, 0.5)
seq(33.7, m['tBack'] + 0.3, [72, 76, 79, 84, 79, 76, 77, 81, 84, 81, 79, 76], [48, 55, 53, 48], 140, 0.18, kind='organ', bkind='tuba', bg=0.3)
seq(m['tBack'] + 0.3, 53.4, [79, 0, 84, 0, 83, 79, 0, 76, 74, 0, 79, 0], [43, 50, 48, 43], 120, 0.14, kind='glock', bkind='bass', bg=0.24)
seq(53.4, m['tView'] - 0.3, [72, 0, 76, 74, 72, 0, 69, 0, 71, 72, 74, 0], [48, 43, 45, 41], 132, 0.17, kind='pluck', bkind='bass', bg=0.28)
pad(m['tView'] - 0.3, m['tNight'] - m['tView'], [53, 60, 64, 69, 72], 0.22); seq(m['tView'], m['tNight'] - 0.5, [76, 0, 0, 74, 0, 0, 72, 0, 0, 69, 0, 0], None, 80, 0.1, kind='epiano', shaker=False)
seq(m['tNight'], m['tTore'] - 0.3, [0, 0, 57, 0, 0, 0, 56, 0], [33, 0, 33, 0, 32, 0, 33, 0], 92, 0.12, kind='pluck', shaker=False, bkind='bass', bg=0.3)
seq(m['tTore'], m['tMeanwhile'] - 0.3, [62, 62, 65, 0, 62, 60, 58, 0, 57, 57, 60, 0], [38, 45, 43, 38], 144, 0.2, kind='brass', nd=0.25, bkind='tuba', bg=0.32)
seq(m['tMeanwhile'], m['tCried'] - 0.5, [69, 0, 72, 0, 71, 0, 68, 0], [45, 45, 44, 44], 104, 0.13, kind='bell', shaker=False, bkind='bass', bg=0.26)
pad(m['tCried'] - 0.5, m['tYouSee'] - m['tCried'], [45, 52, 57, 60], 0.2); seq(m['tCried'], m['tYouSee'] - 0.4, [64, 0, 0, 62, 0, 0, 60, 0, 0, 59, 0, 0], None, 76, 0.1, kind='epiano', shaker=False)
put(mus, sting([45, 52, 57, 64, 69], 1.2, 'bell'), m['tYouSee'] + 0.7, 0.5)
seq(m['tYouSee'] + 1.6, m['tInnocent'] - 0.3, [57, 0, 60, 62, 0, 64, 62, 0, 60, 0, 57, 0], [33, 33, 36, 38], 118, 0.18, kind='pluck', bkind='bass', bg=0.36)
seq(m['tInnocent'] - 0.3, m['tHome'] - 0.3, [57, 0, 60, 62, 0, 64, 67, 0, 64, 0, 62, 0], [33, 36, 38, 33], 124, 0.18, kind='organ', bkind='bass', bg=0.34)
put(mus, sting([45, 57, 64], 0.8, 'brass'), m['tHome'] - 1.3, 0.45)
pad(m['tHome'] - 0.3, 5.0, [53, 57, 60, 65, 69], 0.24); seq(m['tHome'] + 4.6, m['tTrucks'] - 0.3, [65, 0, 64, 0, 62, 0, 60, 0], [41, 40], 112, 0.12, kind='pluck', shaker=False)
pad(m['tTrucks'] - 0.3, m['tFive'] - m['tTrucks'] + 0.3, [45, 52, 57], 0.16)
seq(m['tFive'], m['tApplied'], [72, 76, 79, 84, 0, 79, 81, 0, 84, 0, 79, 0], [48, 55, 53, 48], 120, 0.2, kind='organ', bkind='tuba', bg=0.3)
seq(m['tApplied'], m['tEveryN'] - 0.5, [76, 0, 79, 76, 0, 72, 74, 0, 76, 0, 72, 0], [48, 43, 45, 41], 132, 0.15, kind='pluck', bkind='bass', bg=0.26)
seq(m['tEveryN'] - 0.5, m['DUR'] - 0.6, [57, 0, 60, 62, 0, 64, 62, 0, 60, 0, 57, 0], [33, 33, 36, 38], 112, 0.16, kind='pluck', bkind='bass', bg=0.32)
put(mus, sting([45, 52, 57, 64, 69], 1.6, 'bell'), m['tBecause'] + 1.1, 0.5); put(mus, note(m2f(33), 2.6, 'bass'), m['DUR'] - 2.6, 0.55)
fade = np.ones(N); fade[int((DUR - 1.4) * SR):] = np.linspace(1, 0, N - int((DUR - 1.4) * SR)); mus *= fade
for t0, t1 in [(m['tNothing'] - 0.1, m['tNothing'] + 0.9)]: mus[int(t0 * SR):int(t1 * SR)] *= 0.05
# ---- ambience beds
def bed(t0, t1, kind, g):
    d = max(0.1, t1 - t0)
    if kind == 'court': x = mx(crowd(d) * 0.18, wind(d) * 0.05)
    elif kind == 'prison': x = mx(wind(d) * 0.1, rumble(d) * 0.15); [put(x, clank(300 + rng.uniform(-80, 80)) * 0.15, rng.uniform(0, d - 0.5), 0.3) for _ in range(int(d * 0.15))]
    elif kind == 'rain': x = mx(hiss(d) * 0.35, splashL(d) * 0.3, wind(d) * 0.2)
    elif kind == 'night': x = mx(wind(d) * 0.15, rumble(d) * 0.1); [put(x, tick(0.3), k * 1.0, 0.15) for k in range(int(d))]
    elif kind == 'bank': x = wind(d) * 0.06; [put(x, tick(0.5), k * 1.0, 0.25) for k in range(int(d))]
    elif kind == 'alley': x = mx(wind(d) * 0.25, engine(d, 28) * 0.12)
    elif kind == 'under': x = mx(rumble(d) * 0.45, wind(d) * 0.05)
    elif kind == 'street': x = mx(wind(d) * 0.2, engine(d, 30) * 0.2); [put(x, bird(), rng.uniform(0, d - 0.3), 0.2) for _ in range(int(d * 0.6))]
    n = len(x); r = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (SR * 0.6)); put(amb, x * r, t0, g)
bed(0, m['tBack'] - 1.5, 'court', 0.8); bed(m['tBack'] - 1.5, m['tView'] + 1.5, 'prison', 0.7); bed(m['tView'] + 1.5, m['tNight'] + 0.5, 'rain', 0.9); bed(m['tNight'] + 0.5, m['tTore'], 'night', 0.7)
bed(m['tTore'], m['tMeanwhile'], 'prison', 0.8); bed(m['tMeanwhile'], m['tCried'] - 0.5, 'bank', 0.6); bed(m['tCried'] - 0.5, m['tYouSee'] + 0.6, 'alley', 0.7); bed(m['tYouSee'] + 0.6, m['tHome'], 'under', 0.6)
bed(m['tHome'], m['tTrucks'], 'street', 0.7); bed(m['tTrucks'], m['tFive'], 'night', 0.6); bed(m['tFive'], m['tApplied'], 'street', 0.7); bed(m['tApplied'], m['tEveryN'], 'bank', 0.6); bed(m['tEveryN'], DUR, 'night', 0.6)
def verb(x, g=0.18):
    o = np.zeros(len(x) + SR)
    for dd, k in [(0.029, 0.5), (0.037, 0.45), (0.041, 0.4), (0.053, 0.35), (0.067, 0.3), (0.089, 0.22)]: o[int(dd*SR):int(dd*SR) + len(x)] += x * k
    return lp(o, 0.25)[:len(x) + SR] * g
# ================================================================ MIX
vo, vsr = sf.read('audio/vo.wav'); vo = vo if vo.ndim == 1 else vo.mean(1); assert vsr == SR
voice = np.zeros(N); voice[:min(N, len(vo))] = vo[:N]; voice *= 0.5 / np.abs(voice).max()
for k in ('d01', 'd02', 'd03', 'd04', 'd05'):   # courtroom room colour
    a, b = int(LINES[k]['t0'] * SR), int(LINES[k]['t1'] * SR); seg = voice[a:b].copy(); w = verb(seg); voice[a:a + len(w)] += w[:max(0, min(len(w), N - a))]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))
mus *= rms(voice) * 10 ** (-19 / 20) / rms(mus)
e = np.convolve(np.abs(voice), np.ones(2400) / 2400, 'same'); duck = 1 - 0.5 * np.clip(e / (e.max() * 0.15), 0, 1); duck = np.convolve(duck, np.ones(4800) / 4800, 'same'); mus *= duck
amb *= rms(voice) * 10 ** (-24 / 20) / max(1e-9, rms(amb)); amb *= (1 - 0.35 * np.clip(e / (e.max() * 0.15), 0, 1))
sfx *= 0.5 * 10 ** (-7 / 20) / max(1e-9, np.abs(sfx).max())
hits *= 0.5 * 10 ** (-7 / 20) * 10 ** (5 / 20) / max(1e-9, np.abs(hits).max())
he = np.convolve(np.abs(hits), np.ones(960) / 960, 'same'); dip = 1 - 0.45 * np.clip(he / (he.max() * 0.2 + 1e-9), 0, 1)
mix = np.tanh((voice * (0.75 + 0.25 * dip) + (mus + sfx + amb) * dip + hits) * 1.1) / np.tanh(1.1) * 0.95
sf.write('audio/mix.wav', np.stack([mix, mix], 1).astype(np.float32), SR)
print('voice rms', 20*np.log10(rms(voice)), 'music rms', 20*np.log10(rms(mus)), 'peak', np.abs(mix).max(), 'dur', DUR)
