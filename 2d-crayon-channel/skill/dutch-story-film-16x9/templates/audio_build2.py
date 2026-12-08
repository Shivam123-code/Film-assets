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
def stingx(ms, d=0.8, kind='organ', g=0.5, t=0):
    for k, m in enumerate(ms): put(mus, notex(m2f(m), d, kind), t + k * 0.06, g)
# ---- word times
tYouSee = T('You see,'); tEverything = T('It had everything.'); tCrashing = T('And people kept'); tBrakes = T('Brakes,'); tCrunch = T('a crunch,'); tSilence = T('then a long silence.'); tCyclist = T('A cyclist clipped')
tTownDid = T('So the town did'); tExpected = T('Everyone expected'); tMoreLights = T('more lights.'); tMoreSigns = T('More signs.'); tBigger = T('Maybe a bigger railing.'); tCamera = T('Maybe a camera.'); tInstead = T('Instead,')
tWorkers = T('Workers came at night'); tMorning = T('By morning,'); tInPlace = T('In its place,'); tFountainW = T('a fountain in the middle,'); tJustBig = T('Just a big open space'); tLostMind = T('The town thought'); tLetters = T('The letters came in')
tMayorCalled = T('The mayor called'); tShrugged = T('He just shrugged.'); tHereMeant = T("Here's what he meant."); tThinkGreen = T('Think about a green light.'); tEvenWhen = T("Even when you're not."); tEverySign = T('Every sign at that old crossing')
tEverSeen = T('But ever seen anyone'); tTurnedLot = T('He had turned the crossing'); tSinceNothing = T('And since nothing told'); tPredicted = T('That was the part'); tLooksHer = T('So he looks at her.'); tNods = T('She nods and walks.')
tThreeSec = T('Three seconds.'); tNoHorn = T('No horn.'); tNoLight = T('No light.'); tAgreeing = T('Just two people agreeing.'); tCyclistsDo = T('Cyclists started doing it.'); tConversation = T('The whole square turned')
tYearLater = T('A year later,'); tStillSwore = T('And the town still swore'); tHeSaid = T('And he said,'); tFeltDanger = T('The crossing felt dangerous,'); tNumber = T('But a number on a report'); tOneAfternoon = T('So one afternoon,')
tTurned = T('He turned around so'); tClosedEyes = T('So he closed his eyes'); tFlowed = T('flowed around him'); tOneStep = T('One step.'); tTruckSlow = T('A truck slowed'); tMadeRoom = T('They just saw a man'); tWalkedFountain = T('He walked all the way'); tOpenedEyes = T('opened his eyes,')
tReally = T('This really happened.'); tHisName = T('His name was Hans Monderman,'); tSharedSpace = T('He called the idea shared space.'); tEurope = T('Towns across Europe'); tNotEvery = T('Not every street'); tMiddleTown = T('But in the middle of a town,'); tGreenEnd = T('Because a green light'); tOnlyPeople = T('Only people can tell you')
L0 = lambda k: LINES[k]['t0']; L1 = lambda k: LINES[k]['t1']
# ================================================================ SCORE (Dutch street-organ flavour)
put(mus, sting([41, 48, 53, 57], 0.5, 'brass'), 0.0, 0.5); put(mus, sting([46, 53, 58, 62], 0.6, 'brass'), 1.2, 0.45)              # hook stabs
pad(2.6, tYouSee - 2.6, [53, 60, 65, 69, 72], 0.22); seq(2.7, tYouSee, [84, 81, 77, 72, 77, 81], None, 132, 0.1, kind='glock', shaker=False)   # brick-wave magic
seq(tYouSee, tCrashing, [65, 69, 72, 0, 74, 72, 70, 69, 67, 0, 65, 0], [41, 48, 46, 41], 152, 0.2, kind='organ', waltz=True, chords=[[57, 60, 65], [58, 62, 65], [55, 58, 64], [57, 60, 65]], bkind='tuba', bg=0.32)  # 1 street-organ waltz F
seq(tCrashing, tBrakes, [62, 0, 61, 0, 60, 0, 59, 0], [38, 37, 36, 35], 110, 0.14, kind='pluck', shaker=False)                       # 2 uneasy
# (music drops out completely for "then a long silence")
seq(tCyclist, tTownDid, [62, 65, 64, 62, 61, 0, 57, 0], [38, 38, 37, 37], 120, 0.16, kind='pluck', shaker=False, bkind='tuba', bg=0.3) # 3 crash vignettes
seq(tTownDid, tInstead, [58, 0, 62, 65, 0, 62, 60, 0, 58, 0, 65, 70, 0, 0, 0, 0], [34, 41, 39, 34], 112, 0.24, kind='brass', nd=0.35, bkind='tuba', bg=0.34)   # 4 bureaucratic march Bb
for i, tt in enumerate([tMoreLights, tMoreSigns, tBigger, tCamera]): stingx([70 + i, 74 + i, 77 + i], 0.4, 'brass', 0.32, tt + 0.05)
seq(tInstead, tWorkers, [74, 0, 77, 0, 79, 81, 0, 79, 77, 0, 74, 0], [50, 45, 50, 45], 126, 0.2, kind='pluck', shaker=True, bg=0.28)   # 5 sly model edits Dm->D
put(mus, sting([62, 66, 69, 74], 0.9, 'bell'), T('left one open square') + 0.2, 0.4)
pad(tWorkers, tMorning - tWorkers + 0.3, [38, 45, 50], 0.18)                                                                         # 6 night drone
pad(tMorning, 1.6, [52, 59, 64], 0.2); seq(tMorning + 0.6, tInPlace + 0.4, [64, 67, 71, 76, 79, 83], None, 140, 0.12, kind='glock', shaker=False)   # dawn
pad(tInPlace, tJustBig - tInPlace + 1.0, [53, 60, 65, 69, 72, 77], 0.3); seq(tInPlace, tLostMind, [77, 81, 84, 89, 84, 81, 79, 84], None, 120, 0.14, kind='glock', shaker=False)  # 7 the brick square (wonder)
seq(tLostMind, tMayorCalled, [69, 0, 72, 76, 0, 72, 71, 0, 68, 69, 0, 0], [45, 52, 52, 40, 47, 47], 160, 0.2, kind='organ', waltz=True, chords=[[60, 64, 69], [59, 64, 68]], bkind='tuba', bg=0.3)   # 8 comic minor waltz (outrage)
seq(tMayorCalled, tHereMeant, [65, 0, 0, 68, 0, 0, 67, 0, 0, 63, 0, 0], [41, 39], 96, 0.12, kind='pluck', shaker=False, bg=0.2)    # 9 careful mayor
stingx([65, 69, 72, 77], 0.7, 'bell', 0.35, LINES['d05']['t1'] + 0.1)
pad(tThinkGreen, tEvenWhen - tThinkGreen, [57, 61, 64, 68, 71], 0.2); seq(tThinkGreen, tEvenWhen, [69, 0, 73, 0, 76, 0, 80, 0], None, 92, 0.16, kind='epiano', shaker=False)   # 10 comfy green-light lounge
put(mus, sting([50, 56, 62], 1.0, 'brass'), tEvenWhen, 0.5); seq(tEverySign, tEverSeen, [76, 0, 76, 0, 77, 0, 76, 0], [40, 40], 132, 0.12, kind='pluck', shaker=False)   # sign beeps
seq(tEverSeen, tTurnedLot, [72, 0, 76, 0, 79, 76, 0, 74, 72, 0, 67, 0], [48, 43, 45, 41], 118, 0.18, kind='pluck', bkind='bass', bg=0.3)   # 11 parking-lot crawl (careful, light)
pad(tTurnedLot, tPredicted - tTurnedLot, [53, 60, 65, 69], 0.2)
pad(tPredicted, tThreeSec - tPredicted, [57, 64, 69, 72], 0.18); seq(tPredicted, tThreeSec, [81, 0, 0, 79, 0, 0, 77, 0, 0, 76, 0, 0], None, 84, 0.14, kind='bell', shaker=False)   # 12 the eye contact (tender)
pad(tAgreeing, tConversation - tAgreeing + 3, [53, 57, 60, 65, 69], 0.24); seq(tCyclistsDo, tYearLater, [65, 69, 72, 77, 76, 72, 74, 77, 81, 77, 76, 72], [41, 48, 46, 41], 120, 0.18, kind='organ')   # conversation swell
seq(tYearLater, tStillSwore, [72, 76, 79, 84, 79, 76, 77, 81, 84, 81, 79, 76], [48, 55, 53, 48], 132, 0.18, kind='glock', bkind='bass', bg=0.3)   # 13 the numbers (bright)
seq(tStillSwore, tFeltDanger, [69, 0, 68, 0, 69, 72, 71, 0], [45, 44, 45, 40], 116, 0.16, kind='pluck', bkind='tuba', bg=0.3)         # complaints
stingx([65, 70, 74], 0.6, 'bell', 0.35, LINES['d09']['t1'] + 0.1); pad(tFeltDanger, tOneAfternoon - tFeltDanger, [57, 62, 65, 69], 0.18)
seq(tOneAfternoon, tClosedEyes, [62, 0, 65, 0, 69, 0, 65, 0], [38, 38, 41, 38], 104, 0.14, kind='pluck', shaker=True, bg=0.26)          # 14 the walk: suspense
pad(tClosedEyes, tWalkedFountain - tClosedEyes, [50, 57, 62, 65], 0.22)
for k in range(int((tWalkedFountain - tClosedEyes) / 0.9)): put(mus, note(m2f(38), 0.3, 'bass'), tClosedEyes + 0.4 + k * 0.88, 0.45); put(mus, note(m2f(38), 0.25, 'bass'), tClosedEyes + 0.62 + k * 0.88, 0.3)   # heartbeat
seq(tFlowed, tWalkedFountain, [86, 0, 0, 81, 0, 0, 84, 0, 0, 79, 0, 0], None, 90, 0.1, kind='glock', shaker=False)
pad(tOpenedEyes, 4.5, [53, 60, 65, 69, 72], 0.3)
seq(tReally, tNotEvery, [65, 69, 72, 77, 76, 72, 74, 77, 81, 77, 76, 72, 74, 72, 69, 65], [41, 48, 46, 41], 120, 0.22, kind='organ')   # 15 anthem F
for tt in [tHisName + 0.3, tSharedSpace + 0.3]: stingx([65, 69, 72, 77, 81], 1.0, 'bell', 0.35, tt)
seq(tEurope, tNotEvery, [81, 84, 89, 84], None, 140, 0.12, kind='glock', shaker=False)
pad(tNotEvery, tMiddleTown - tNotEvery + 0.4, [50, 57, 62], 0.16)
seq(tMiddleTown, tGreenEnd, [65, 69, 72, 77, 76, 72, 74, 77, 81, 77, 76, 72], [41, 48, 46, 41], 116, 0.22, kind='organ')
pad(tGreenEnd, tOnlyPeople - tGreenEnd, [57, 61, 64, 69], 0.16)
for m in [53, 57, 60, 65, 69, 72, 77]: put(mus, note(m2f(m), DUR - tOnlyPeople + 0.4, 'pad'), tOnlyPeople, 0.24)
seq(tOnlyPeople, DUR - 0.8, [77, 0, 81, 84, 0, 81, 89, 0], None, 100, 0.12, kind='glock', shaker=False); put(mus, note(m2f(41), 3.0, 'bass'), DUR - 3.0, 0.6)
fade = np.ones(N); fade[int((DUR - 1.4) * SR):] = np.linspace(1, 0, N - int((DUR - 1.4) * SR)); mus *= fade
mus[int((tSilence + 0.15) * SR):int((tCyclist - 0.05) * SR)] *= 0.0                                                                  # the long silence
for t0, t1 in [(tNoHorn - 0.05, tAgreeing - 0.1)]: mus[int(t0 * SR):int(t1 * SR)] *= np.linspace(1, 0.15, int(t1 * SR) - int(t0 * SR))
# ================================================================ SFX
sfx = np.zeros(N); hits = np.zeros(N); amb = np.zeros(N)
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
for t, name, g in EV:
    if name == 'whoosh': put(sfx, whoosh(0.9), t - 0.3, 0.9)
    elif name == 'rip': put(hits, mx(creak(0.5, 160) * 0.8, rumble(0.6) * 0.5, scrape(0.4) * 0.8), t, 1.0); put(sfx, whoosh(0.8, 0.05, 0.4), t + 0.5, 0.8)
    elif name == 'magic': put(sfx, shimmer(1.6), t, 0.9); put(sfx, brickfall(1.4), t + 0.1, 0.5)
    elif name == 'dive': put(sfx, whoosh(1.0, 0.03, 0.4), t - 0.5, 1.0); put(sfx, sparkle(0.8), t, 0.6)
    elif name == 'beep': put(hits, beep(1000, 0.14), t, 0.55)
    elif name == 'screech': put(hits, squeal(0.9), t, 0.9)
    elif name == 'crunch': put(hits, mx(boom(0.9) * 0.7, clank(300) * 0.6, scrape(0.5)), t, 1.0)
    elif name == 'hubcap': o = np.zeros(int(SR*1.8)); [put(o, clank(1900 + k * 40) * (1 - k / 14), k * (0.14 - k * 0.007), 0.35) for k in range(14)]; put(sfx, o, t, 0.6)
    elif name == 'clang': put(hits, mx(clank(520) * 0.9, thud(80, 0.3)), t, 1.0); put(sfx, bikebell() * 0.4, t + 0.05, 0.6)
    elif name == 'passby': d = 2.2; e = np.sin(np.pi * np.clip(Tt(d) / d, 0, 1)) ** 2; put(sfx, mx(engine(d, 34) * e * 0.5, whoosh(d) * 0.25), t - 0.4, 0.5)
    elif name == 'swish': put(sfx, whoosh(0.9, 0.05, 0.3), t, 0.35)
    elif name == 'bonk': put(hits, mx(thud(90, 0.3) * 1.2, clank(260) * 0.5), t, 1.0)
    elif name == 'thud': put(hits, thud(70, 0.35), t, 0.9)
    elif name == 'murmur': put(sfx, crowd(2.4), t, 0.6)
    elif name in ('pop', 'pops'): [put(sfx, note(m2f(84 + 3 * k), 0.15, 'bell'), t + k * 0.12, 0.35) for k in range(1 if name == 'pop' else 5)]
    elif name == 'stretch': put(sfx, stretchS(), t, 0.7)
    elif name == 'whirr': put(sfx, slide(800, 1400, 0.5) * 0.25, t, 0.5)
    elif name == 'zip': put(sfx, zipS(0.5), t, 0.8)
    elif name == 'flick': [put(sfx, click(2600, 0.04), t + k * 0.07, 0.6) for k in range(6)]
    elif name == 'erase': put(sfx, eraser(0.7), t, 0.7)
    elif name == 'thunk': put(hits, thud(60, 0.35), t, 0.7)
    elif name == 'sparkle': put(sfx, sparkle(0.8), t, 0.7)
    elif name == 'jackhammer': [put(sfx, jack(0.9), t + k * 0.95 + rng.uniform(0, 0.2), 0.8) for k in range(3)]
    elif name == 'timelapse': put(sfx, whoosh(1.4, 0.02, 0.3), t, 0.8); put(sfx, shimmer(1.2), t + 0.4, 0.5)
    elif name == 'bricks': put(sfx, brickfall(1.6), t, 0.8)
    elif name == 'fountain': put(sfx, splashL(1.2) * np.linspace(0, 1, int(SR*1.2)), t, 0.8)
    elif name == 'hmm': put(sfx, slide(300, 220, 0.4) * 0.3, t, 0.5)
    elif name == 'paper': put(sfx, flutter(2.4), t, 0.9)
    elif name == 'ding': put(sfx, note(m2f(88), 0.8, 'bell'), t, 0.45)
    elif name == 'boing': put(hits, slide(200, 600, 0.35) * env(int(SR*0.35), 0.002, 0.2), t, 0.7)
    elif name == 'rattle': put(sfx, mx(*[clack(300 + 40 * k) * 0.3 for k in range(1)]) , t, 0.3); [put(sfx, clack(420 + rng.uniform(-60, 60)), t + k * 0.09, 0.25) for k in range(26)]
    elif name == 'reverse': put(sfx, reverseB(), t, 0.6)
    elif name == 'tick': [put(sfx, tick(), t + k * 0.5, 0.8) for k in range(3)]
    elif name == 'scooter': put(sfx, moped(2.6), t - 0.8, 0.8)
    elif name == 'hush': put(sfx, wind(1.5) * 0.3, t, 0.5)
    elif name == 'truck': put(sfx, engine(4.5, 32), t - 0.5, 0.9)
    elif name == 'bell': put(sfx, bikebell(), t, 0.8)
    elif name == 'title': put(hits, mx(boom(1.0) * 0.5, sparkle(0.8)), t, 0.6)
    elif name == 'pins': [put(sfx, note(m2f(91 + (k % 3) * 2), 0.18, 'bell'), t + k * 0.11, 0.3) for k in range(5)]
    elif name == 'highway': [put(sfx, whoosh(0.9, 0.05, 0.4), t + k * 0.55, 0.6) for k in range(4)]
# ---- ambience beds per scene (birds + soft traffic + bells outdoors; crickets at night; room tone + clock indoors; fountain near the square)
def bed(t0, t1, kind, g):
    d = max(0.1, t1 - t0)
    if kind == 'town': x = mx(wind(d) * 0.25, engine(d, 30) * 0.18); [put(x, bird(), rng.uniform(0, d - 0.3), 0.25) for _ in range(int(d * 0.8))]
    elif kind == 'busy': x = mx(wind(d) * 0.2, engine(d, 36) * 0.35); [put(x, honk(0.3, rng.choice([330, 390, 420])), rng.uniform(0, d - 0.4), 0.18) for _ in range(int(d * 0.12))]
    elif kind == 'shared': x = mx(wind(d) * 0.2, engine(d, 26) * 0.15, splashL(d) * 0.18, crowd(d) * 0.12); [put(x, bikebell() * 0.5, rng.uniform(0, d - 1), 0.22) for _ in range(int(d * 0.1))]; [put(x, bird(), rng.uniform(0, d - 0.3), 0.2) for _ in range(int(d * 0.5))]
    elif kind == 'night': x = mx(cricket(d) * 0.5, wind(d) * 0.2)
    elif kind == 'room': x = wind(d) * 0.06; [put(x, tick(0.5), k * 1.0, 0.25) for k in range(int(d))]
    elif kind == 'lot': x = mx(engine(d, 28) * 0.2, wind(d) * 0.15)
    elif kind == 'highway': x = mx(rumble(d) * 0.4, whoosh(d, 0.03, 0.2) * 0.5)
    n = len(x); ramp_ = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (SR * 0.6)); put(amb, x * ramp_, t0, g)
T_ENG = T('engineer.'); T_SWAP = tEverything + 1.0; T_MEET = T('They held meetings.'); T_EXP = T('Everyone expected'); T_SHARE = T('to share.')
bed(0, tYouSee + 1.3, 'shared', 0.8); bed(T_ENG - 0.2, T_SWAP, 'room', 0.6); bed(T_SWAP, T_MEET - 0.5, 'busy', 0.8); bed(T_MEET - 0.5, T_EXP + 0.3, 'room', 0.6); bed(T_EXP + 0.3, tInstead + 1, 'busy', 0.7)
bed(tInstead + 1, tWorkers - 0.2, 'room', 0.6); bed(tWorkers - 0.2, tMorning + 0.8, 'night', 0.9); bed(tMorning + 0.8, tFountainW, 'town', 0.6); bed(tFountainW, tMayorCalled + 1.5, 'shared', 0.8)
bed(tMayorCalled + 1.5, tHereMeant + 0.5, 'room', 0.6); bed(tHereMeant + 0.5, tEverSeen, 'town', 0.7); bed(tEverSeen, tTurnedLot + 1, 'lot', 0.8); bed(tTurnedLot + 1, tEurope, 'shared', 0.8)
bed(tEurope, tNotEvery + 0.6, 'room', 0.6); bed(tNotEvery + 0.6, T('A highway still needs lanes.') + 2.4, 'highway', 0.7); bed(T('A highway still needs lanes.') + 2.4, DUR, 'shared', 0.8)
# light reverb on the indoor dialogue (mayor's office)
def verb(x, g=0.18):
    o = np.zeros(len(x) + SR); 
    for d, k in [(0.029, 0.5), (0.037, 0.45), (0.041, 0.4), (0.053, 0.35), (0.067, 0.3), (0.089, 0.22)]: o[int(d*SR):int(d*SR) + len(x)] += x * k
    return lp(o, 0.25)[:len(x) + SR] * g
# ================================================================ MIX (voice peak 0.5, music -19 dB under voice RMS + 50% duck, sfx -7 dB, hits +5 dB w/ sidechain)
vo, vsr = sf.read('audio/vo.wav'); vo = vo if vo.ndim == 1 else vo.mean(1); assert vsr == SR
voice = np.zeros(N); voice[:min(N, len(vo))] = vo[:N]; voice *= 0.5 / np.abs(voice).max()
for k in ('d04', 'd05'):   # indoor room colour on the mayor's-office lines
    a, b = int(L0(k) * SR), int(L1(k) * SR); seg = voice[a:b].copy(); w = verb(seg); voice[a:a + len(w)] += w[:max(0, min(len(w), N - a))]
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
