# Score + SFX + mix for "The Firecracker" — every cue keyed to narration words / film events (events.json from the page).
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
tLit = T('and lit the fuse.'); tYouSee = T("You see, he wasn't"); tCandle = T('Like a birthday candle.'); t1913 = T('Taft, California, 1913.') if False else None
EVN = {}
for t, name, g in EV: EVN.setdefault(name, []).append(t)
tNight = T('Then one night,'); tGoesUp = T('and the whole thing goes up.'); tThree = T('A fire needs three things:'); tWater = T('Hale does what everyone did'); tNotice = T("The fire doesn't even notice.")
tDay1 = T('Day one.'); tMoney = T('Oil money,'); tBig = T('So Hale goes big.'); tGusUp = T("That's when Gus walks up."); tLaughs = T('The whole crew laughs.'); tKnows = T("But here's what Gus knows.")
tBreath = T('Now turn that breath into a blast.'); tSplit = T('Nitroglycerin goes off'); tCatch = T("There's a catch, though."); tDay11 = T('Day eleven.'); tGlow = T('Then the cap starts glowing red.'); tBang = T('and bang.')
tTips = T('the crane tips over,'); tBlack = T('Hale stands there, black with smoke,'); tAllNight = T('The hoses pour on the pipe all night,'); tDawn = T('At dawn,'); tWalksIn = T('He walks it in.')
tFuse = T('Lights the fuse.'); tRuns = T('And runs.'); tBOOM = T('BOOM.'); tSilence = T('And then... silence.'); tColumn = T('Just a column of raw gas,'); tNobodyMoves = T('Nobody moves.'); tBrass = T('Then the crew closes the well')
tEvening = T('That evening,'); tReal = T('This part is real.'); tCallK = T('Call Kinley.'); tAdair = T('He trained Red Adair,'); tLaughed = T('They laughed at the man'); tFirst = T('Then they started calling him first.')
t1913 = T('Gus is a well shooter.') - 2.0
SMOKE_IN, SMOKE_OUT = tCallK + 0.9, tAdair + 0.3
# ================================================================ SCORE (1913 oil field: honky-tonk piano + tuba oom-pah, banjo plucks, brass stings; tension pads for the fire)
C = 60
def rag(t0, t1, mel, prog, bpm, g=0.26, kind='epiano', bg=0.42, cg=0.1):
    b = 60 / bpm / 2; t = t0; i = 0
    while t < t1 - 0.05:
        m = mel[i % len(mel)]
        if m: put(mus, notex(m2f(m), 0.26, kind), t, g)
        ch = prog[(i // 8) % len(prog)]
        if i % 4 == 0: put(mus, note(m2f(ch[0] - 12), 0.4, 'tuba'), t, bg)
        if i % 4 == 2: [put(mus, notex(m2f(c), 0.16, 'epiano'), t, cg) for c in ch[1:]]
        if i % 2 == 1: put(mus, hp(rng.normal(0, 1, int(SR*0.04)), 0.3) * env(int(SR*0.04), 0.002, 0.015), t, 0.05)
        i += 1; t += b
def drum(t0, t1, bpm, g=0.3, pat='D-t-D-tt'):
    b = 60 / bpm / 2; t = t0; i = 0
    while t < t1 - 0.05:
        c = pat[i % len(pat)]
        if c == 'D': put(mus, thud(62, 0.3), t, g * 1.2)
        elif c == 't': put(mus, mx(click(2400, 0.04) * 0.5, hp(rng.normal(0, 1, int(SR*0.06)), 0.35) * env(int(SR*0.06), 0.001, 0.02)), t, g * 0.45)
        i += 1; t += b
def heart(t0, t1, bpm, g=0.35):
    t = t0
    while t < t1 - 0.1: put(mus, thud(52, 0.3), t, g); put(mus, thud(48, 0.3), t + 0.22, g * 0.7); t += 60 / bpm
F, Dm, G7, Cc, Am, E7, Bb = [53, 57, 60, 65], [50, 53, 57, 62], [55, 59, 62, 65], [48, 52, 55, 60], [45, 52, 57, 60], [52, 56, 59, 62], [46, 50, 53, 58]
RAG1 = [72, 74, 76, 72, 0, 79, 76, 0, 77, 76, 74, 72, 74, 0, 67, 0, 72, 74, 76, 79, 81, 79, 76, 72, 74, 72, 71, 67, 72, 0, 0, 0]
RAG2 = [76, 0, 76, 77, 79, 0, 76, 72, 74, 0, 74, 76, 77, 0, 74, 71, 72, 76, 79, 84, 83, 81, 79, 77, 76, 74, 72, 71, 72, 0, 0, 0]
# hook: tension (low pad, heartbeat, fuse ticks) -> sting on "birthday candle"
pad(0.0, tLit + 1.2, [38, 45, 50, 51], 0.26); heart(0.2, tLit + 0.6, 92, 0.3)
pad(tLit + 0.6, tCandle - tLit, [41, 48, 53, 56], 0.2); stingx([72, 76, 79, 84], 0.5, 'glock', 0.35, tCandle + 0.2)
rag(tCandle + 1.0, tNight - 0.4, RAG1 + RAG2, [Cc, Cc, F, Cc, G7, G7, Cc, Cc], 116, 0.24)
# night: the blowout — low brass, drums; fire explainer
pad(tNight - 0.3, tGoesUp - tNight + 0.3, [38, 45, 49, 50], 0.24); drum(tNight + 1.0, tGoesUp, 96, 0.22, 'D---D-t-')
stingx([38, 45, 50, 53], 1.6, 'brass', 0.55, tGoesUp); pad(tGoesUp + 0.8, tThree - tGoesUp, [38, 45, 50, 53, 57], 0.26)
seq(tThree, tWater - 0.3, [72, 0, 76, 0, 79, 0, 76, 0], [], 100, 0.16, 'glock', 0.5, False)
# day: the hoses (stubborn march), days pass, oil money
rag(tWater, tBig - 0.3, [69, 0, 69, 72, 71, 0, 69, 0, 64, 0, 64, 67, 69, 0, 0, 0], [Am, Am, Dm, E7], 104, 0.2, 'organ', 0.4, 0.08); drum(tWater, tBig - 0.3, 104, 0.2, 'D-t-D-t-')
[stingx([60 + k * 2, 64 + k * 2, 67 + k * 2], 0.4, 'glock', 0.3, t) for k, t in enumerate(EVN.get('tick', []))]
stingx([72, 76, 79, 84, 88], 0.4, 'bell', 0.3, tMoney + 0.2)
# Hale goes big: pompous brass; Gus walks up; laugh
stingx([48, 55, 60, 64, 67], 1.0, 'brass', 0.5, tBig); rag(tBig + 0.8, tGusUp, [67, 0, 72, 0, 76, 0, 72, 0], [Cc, F, G7, Cc], 92, 0.22, 'brass', 0.45, 0.08)
pad(tGusUp, tKnows - tGusUp, [48, 55, 60, 63], 0.16); stingx([76, 72, 67], 0.35, 'epiano', 0.3, tLaughs + 0.1)
# the candle explainer: curious music-box
seq(tKnows + 0.3, tBreath - 0.2, [72, 79, 76, 79, 74, 79, 76, 79], [48, 43], 84, 0.17, 'glock', 0.5, False, 0.22, 'bass'); pad(tKnows, tBreath - tKnows, [48, 55, 60, 64], 0.12)
# breath into a blast
stingx([38, 50, 57, 62], 1.2, 'brass', 0.55, tBreath + 0.2); pad(tSplit, tCatch - tSplit, [43, 50, 55, 59], 0.18)
pad(tCatch, tDay11 - tCatch, [41, 48, 53, 56], 0.2); seq(tCatch + 0.4, tDay11 - 0.3, [65, 0, 0, 68, 0, 0, 67, 0], [41], 80, 0.14, 'pluck', 0.5, False, 0.2, 'bass')
# day eleven: the cap — building tension, bang, chaos
pad(tDay11, tBang - tDay11, [38, 45, 50, 51], 0.24); drum(tDay11 + 0.5, tGlow, 100, 0.24, 'D---D---'); drum(tGlow, tBang - 0.1, 132, 0.3, 'D-tDD-tt')
stingx([38, 41, 44, 47], 1.4, 'brass', 0.6, tBang + 0.05); drum(tTips, tBlack - 0.4, 140, 0.32, 'DDtDtDDt'); pad(tTips, tBlack - tTips, [38, 44, 50, 53], 0.3)
# Hale beaten (sad), the night of hoses
pad(tBlack, tDawn - tBlack, [45, 52, 57, 60], 0.18); seq(tBlack + 0.4, tAllNight, [69, 0, 67, 0, 64, 0, 0, 0], [45], 70, 0.16, 'epiano', 1.0, False, 0.2, 'bass')
seq(tAllNight + 0.4, tDawn - 0.2, [57, 0, 0, 0, 60, 0, 59, 0], [], 70, 0.12, 'pluck', 1.0, False)
# dawn -> the walk in -> fuse: heartbeat + rising pad; cut before BOOM
pad(tDawn, tWalksIn - tDawn, [45, 52, 57, 60, 64], 0.16); heart(tWalksIn, tBOOM - 0.25, 96, 0.36); pad(tWalksIn, tBOOM - tWalksIn, [38, 45, 50, 51, 57], 0.3)
heart(tFuse, tBOOM - 0.25, 150, 0.3)
mus[int((tBOOM - 0.25) * SR):int((tNobodyMoves + 0.6) * SR)] = 0
# triumph: ragtime reprise
stingx([60, 64, 67, 72, 76], 1.4, 'brass', 0.55, tNobodyMoves + 0.6); rag(tBrass, tEvening - 0.4, RAG2 + RAG1, [Cc, F, G7, Cc], 120, 0.24)
# evening: warm, gentle
pad(tEvening, tReal - tEvening, [53, 57, 60, 64], 0.16); seq(tEvening + 0.5, tReal - 0.5, [72, 0, 69, 0, 67, 0, 65, 0, 64, 0, 65, 0, 67, 0, 0, 0], [41, 48], 72, 0.15, 'epiano', 1.0, False, 0.2, 'bass')
stingx([67, 72, 76, 79], 0.6, 'epiano', 0.3, L1('d12') + 0.2)
# this part is real: old-time music box; call Kinley; Kuwait: big brass; title
stingx([60, 67, 72], 0.8, 'bell', 0.3, tReal); seq(tReal + 0.6, SMOKE_IN - 0.2, [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 83, 79, 74, 71], [48, 41, 43, 48], 96, 0.15, 'glock', 0.5, False, 0.18, 'bass')
stingx([72, 76, 79, 84], 0.5, 'brass', 0.4, tCallK + 0.05)
pad(SMOKE_IN - 0.3, DUR - SMOKE_IN, [41, 48, 53, 57, 60], 0.24); drum(SMOKE_OUT, tLaughed - 0.2, 104, 0.26, 'D-t-D-tt'); stingx([41, 48, 53, 57, 60], 1.4, 'brass', 0.5, SMOKE_OUT + 0.1)
rag(tLaughed, DUR - 1.2, [72, 0, 76, 0, 79, 0, 84, 0, 81, 0, 79, 0, 76, 0, 72, 0], [F, Dm, Bb, Cc], 100, 0.2, 'brass', 0.4, 0.08)
stingx([53, 57, 60, 65, 69, 72], 1.6, 'brass', 0.55, tFirst + 1.1)
fo = int((DUR - 1.2) * SR); mus[fo:] *= np.linspace(1, 0, N - fo) if N > fo else 1
# ================================================================ SFX (event names exported by the page)
sfx = np.zeros(N); hits = np.zeros(N); amb = np.zeros(N)
def laughS(d=1.2): o = np.zeros(int(SR*d)); [put(o, slide(320 - k*6, 260 - k*6, 0.12) * 0.6 + hp(rng.normal(0, 1, int(SR*0.12)), 0.3) * 0.15, k * 0.17, 0.5) for k in range(int(d/0.17))]; return o
def roar(d=4.0): n = int(SR*d); x = mx(lp(rng.normal(0, 1, n), 0.03) * 6, hp(rng.normal(0, 1, n), 0.2) * 0.5); return x * np.minimum(1, np.arange(n)/(SR*0.6)) * np.minimum(1, (n-np.arange(n))/(SR*0.8))
def crackle(d, rate=14): o = np.zeros(int(SR*d)); [put(o, click(rng.uniform(1200, 3400), 0.03) * rng.uniform(0.2, 0.7), rng.uniform(0, d - 0.05)) for _ in range(int(d * rate))]; return o
def fireS(d): n = int(SR*d); x = mx(roar(d) * 0.8, crackle(d) * 0.5); return x * (0.85 + 0.15*np.sin(2*np.pi*0.7*np.arange(n)/SR))
def fuseS(d=2.4): n = int(SR*d); x = hp(rng.normal(0, 1, n), 0.4) * (0.5 + 0.5*np.abs(np.sin(2*np.pi*13*np.arange(n)/SR))) * 0.35; return mx(x, crackle(d, 30) * 0.6) * np.minimum(1, np.arange(n)/(SR*0.05))
def whoomph(d=1.4): t = Tt(d); nz = rng.normal(0, 1, len(t)); u = np.minimum(1, t/0.3); x = (lp(nz, 0.02) * (1 - u) + lp(nz, 0.07) * u) * 7; return mx(x * env(len(t), 0.08, 0.5), boom(0.9) * 0.5)
def gushS(d=2.6): n = int(SR*d); t = np.arange(n)/SR; x = mx(rumble(d) * 0.8, hp(rng.normal(0, 1, n), 0.25) * 0.5 * np.minimum(1, t/0.8)); return x * np.minimum(1, (n - np.arange(n))/(SR*0.6))
def sprayS(d=3.0): n = int(SR*d); x = hp(rng.normal(0, 1, n), 0.3) * (0.7 + 0.3*np.sin(2*np.pi*5*np.arange(n)/SR)); return x * np.minimum(1, np.arange(n)/(SR*0.2)) * np.minimum(1, (n - np.arange(n))/(SR*0.6)) * 0.5
def chuff(d=3.0, bpm=200): o = np.zeros(int(SR*d)); [put(o, hp(rng.normal(0, 1, int(SR*0.12)), 0.2) * env(int(SR*0.12), 0.005, 0.05) * 0.6, k * 60 / bpm) for k in range(int(d * bpm / 60))]; return mx(o, engine(d, 34) * 0.4)
def breath(d=0.9): n = int(SR*d); t = np.arange(n)/SR; return lp(hp(rng.normal(0, 1, n), 0.05), 0.25) * np.sin(np.pi*t/d) ** 2 * 0.8
for t, name, g in EV:
    if name == 'fire': put(hits, whoomph(1.6), t, 0.8 * g)
    elif name == 'fuse': put(sfx, fuseS(2.6), t, 0.8 * g)
    elif name == 'pop': put(sfx, note(m2f(86), 0.15, 'bell'), t, 0.4 * g)
    elif name == 'whoosh': put(sfx, whoosh(0.9), t - 0.3, 0.9 * g)
    elif name == 'winch': [put(sfx, mx(creak(0.5, 150) * 0.5, click(1900, 0.03) * 0.4), t + k * 0.45, 0.5 * g) for k in range(5)]
    elif name == 'thump': put(hits, mx(thud(42, 0.6) * 1.4, rumble(1.2) * 0.5), t + 0.4, 0.9 * g)
    elif name == 'gush': put(sfx, gushS(2.8), t, 0.9 * g)
    elif name == 'steps': [put(sfx, step(), t + k * 0.32, 0.4 * g) for k in range(9)]
    elif name == 'spark': put(sfx, mx(click(3800, 0.03), sparkle(0.4) * 0.4), t + 0.4, 0.8 * g)
    elif name == 'ignite': put(hits, whoomph(1.8), t + 0.3, 1.0 * g)
    elif name == 'water': put(sfx, sprayS(3.4), t, 0.8 * g)
    elif name == 'steam': put(sfx, hiss(2.2), t + 0.2, 0.7 * g)
    elif name == 'tick': [put(sfx, tick(), t + k * 0.3, 0.5 * g) for k in range(2)]
    elif name == 'kaching': put(sfx, mx(coinS(), note(m2f(96), 0.5, 'bell') * 0.6), t + 0.2, 0.7 * g)
    elif name == 'crane': put(sfx, mx(chuff(3.0), creak(1.2, 90) * 0.5), t, 0.7 * g)
    elif name == 'laugh': put(sfx, laughS(1.8), t, 0.8 * g); put(sfx, laughS(1.4) * 0.7, t + 0.25, 0.6 * g); put(sfx, laughS(1.0) * 0.6, t + 0.5, 0.5 * g)
    elif name == 'blow': put(sfx, breath(1.0), t + 0.3, 0.9 * g)
    elif name == 'boomsmall': put(hits, mx(boom(0.9), thud(60, 0.4)), t + 0.3, 0.8 * g)
    elif name == 'sizzle': put(sfx, mx(hiss(1.6) * 0.6, crackle(1.6, 24) * 0.5), t + 0.3, 0.6 * g)
    elif name == 'clang': put(hits, mx(clank(180) * 1.2, thud(70, 0.4)), t + 0.5, 0.8 * g)
    elif name == 'bang': put(hits, mx(boom(1.6) * 1.2, clank(240) * 0.8), t + 0.05, 1.0 * g)
    elif name == 'crash': put(hits, mx(thud(50, 0.6) * 1.3, clank(150) * 0.8, brickfall(1.4) * 0.5), t + 0.5, 0.9 * g)
    elif name == 'birds': [put(sfx, bird(), t + rng.uniform(0, 3.0), 0.35 * g) for _ in range(9)]
    elif name == 'splash': put(sfx, splashL(1.0), t + 0.5, 0.8 * g)
    elif name == 'boom': put(hits, mx(boom(2.2) * 1.5, rumble(2.8) * 0.8, whoomph(1.2) * 0.6), t + 0.02, 1.0 * g)
    elif name == 'hiss': put(sfx, hiss(7.0) * 0.8, t, 0.8 * g)
    elif name == 'clank': [put(hits, clank(900 + 120 * k), t + 0.3 + k * 0.45, 0.35 * g) for k in range(4)]
    elif name == 'title': put(hits, mx(boom(1.0) * 0.5, sparkle(0.8)), t, 0.6 * g)
# ---- ambience beds
def bed(t0, t1, kind, g):
    d = max(0.1, t1 - t0)
    if kind == 'day': x = wind(d) * 0.35; [put(x, bird(), rng.uniform(0, d - 0.3), 0.18) for _ in range(int(d * 0.3))]
    elif kind == 'night': x = mx(cricket(d) * 0.5, wind(d) * 0.18)
    elif kind == 'fire': x = fireS(d)
    elif kind == 'wind': x = wind(d) * 0.4
    n = len(x); ramp_ = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (SR * 0.6)); put(amb, x * ramp_, t0, g)
bed(0, tCandle + 2.0, 'fire', 1.0); bed(tCandle + 1.0, tNight, 'day', 0.7); bed(tNight, tGoesUp + 0.5, 'night', 0.8)
bed(tGoesUp, tWater, 'fire', 1.0); bed(tWater, tKnows, 'fire', 0.9); bed(tKnows - 0.4, tBreath + 0.4, 'fire', 0.3); bed(tKnows, tBreath, 'day', 0.5)
bed(tBreath, tAllNight, 'fire', 0.95); bed(tAllNight - 0.3, tDawn + 0.5, 'fire', 0.55); bed(tAllNight, tDawn, 'night', 0.6); bed(tDawn, tBOOM + 0.1, 'fire', 1.1)
bed(tNobodyMoves, tEvening, 'day', 0.5); bed(tNobodyMoves + 1.0, tEvening, 'fire', 0.25); bed(tEvening, tReal, 'night', 0.6); bed(tReal, SMOKE_IN, 'wind', 0.5); bed(SMOKE_IN - 0.4, DUR, 'fire', 0.9)
amb[int((tBOOM + 0.05) * SR):int((tNobodyMoves) * SR)] = 0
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
