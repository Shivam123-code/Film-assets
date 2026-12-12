# Build the final voice track: narrator chunks (voice chain, whisper-aligned) with every quoted line replaced by the
# character's own take. Outputs audio/vo.wav, audio/words.json [[word, start, end, speaker]], audio/lines.json, audio/lips.json
import json, re, difflib, subprocess, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
SR = 48000; FPS = 30
CHAIN = 'silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.26:stop_threshold=-45dB,atempo={tempo},highpass=f=75,equalizer=f=180:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1.2:g=3.5,equalizer=f=9000:t=q:w=1:g=2.5,acompressor=threshold=-20dB:ratio=3.5:attack=5:release=80:makeup=4,alimiter=limit=0.9,aresample=48000'
def chain(src, dst, tempo):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', CHAIN.format(tempo=tempo), '-ac', '1', dst], check=True)
    a, sr = sf.read(dst); return a.astype(np.float32)
M = WhisperModel('small.en', device='cpu', compute_type='int8')
norm = lambda w: re.sub(r"[^a-z0-9]", '', w.lower())
def align(a, text):
    a16 = np.interp(np.arange(0, len(a), 3), np.arange(len(a)), a).astype(np.float32)
    segs, _ = M.transcribe(a16, word_timestamps=True, beam_size=5, vad_filter=False)
    asr = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
    sw = text.split(); A = [norm(w) for w, _, _ in asr]; B = [norm(w) for w in sw]
    sm = difflib.SequenceMatcher(None, B, A, autojunk=False); tm = [None] * len(sw)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1): tm[i1 + k] = (asr[j1 + k][1], asr[j1 + k][2])
        elif op == 'replace' and j2 > j1:
            s0, e0 = asr[j1][1], asr[j2 - 1][2]; n = i2 - i1
            for k in range(n): tm[i1 + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
    for i in range(len(tm)):
        if tm[i] is None:
            p = next((tm[j][1] for j in range(i - 1, -1, -1) if tm[j]), 0); q = next((tm[j][0] for j in range(i + 1, len(tm)) if tm[j]), p + 0.3)
            tm[i] = (p, max(p + 0.05, min(q, p + 0.3)))
    bad = sum(1 for o in sm.get_opcodes() if o[0] != 'equal')
    return [[w, round(s, 3), round(e, 3)] for w, (s, e) in zip(sw, tm)], bad
# --------------------------------------------------------------- lip track from audio + letters
def vis_seq(word):   # rough grapheme -> viseme string, one symbol per sound
    w = word.lower(); w = re.sub(r"[^a-z']", '', w); out = []; i = 0
    while i < len(w):
        d = w[i:i + 2]
        if d in ('th',): out.append('L'); i += 2; continue
        if d in ('sh', 'ch'): out.append('C'); i += 2; continue
        if d in ('oo', 'ou', 'ow', 'oa'): out.append('O' if d != 'oo' else 'U'); i += 2; continue
        if d in ('ee', 'ea', 'ey', 'ay', 'ai'): out.append('E'); i += 2; continue
        c = w[i]; i += 1
        if c in 'a': out.append('A')
        elif c in 'ei': out.append('E')
        elif c in 'o': out.append('O')
        elif c in 'uw': out.append('U')
        elif c in 'mbp': out.append('M')
        elif c in 'fv': out.append('F')
        elif c in 'lnt d': out.append('L' if c in 'l' else 'C')
        elif c == "'": continue
        elif c == 'y': out.append('E')
        elif c == 'h': out.append('A' if out == [] else out[-1])
        else: out.append('C')
    return out or ['M']
def lipTrack(a, words, t0, dur):
    n = int(np.ceil(dur * FPS)) + 1; hop = SR // FPS
    env = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop + hop // 2] ** 2) + 1e-9) if i * hop < len(a) else 0.0 for i in range(n)])
    db = 20 * np.log10(env + 1e-9); ref = np.percentile(db[db > -60], 95) if np.any(db > -60) else -20
    op = np.clip((db - (ref - 26)) / 26, 0, 1) ** 0.9
    sm_ = np.copy(op)
    for i in range(1, n): sm_[i] = sm_[i - 1] + (op[i] - sm_[i - 1]) * (0.75 if op[i] > sm_[i - 1] else 0.45)   # fast attack, softer release
    v = ['R'] * n; LEAD = 0.04
    for w, s, e in words:
        seq = vis_seq(w); f0 = int((s - LEAD) * FPS); f1 = max(f0 + 1, int(np.ceil((e - LEAD) * FPS)))
        for f in range(max(0, f0), min(n, f1)):
            u = (f - f0) / max(1, f1 - f0); v[f] = seq[min(len(seq) - 1, int(u * len(seq)))]
    o = [0.0] * n; emph = [0.0] * n
    for f in range(n):
        if v[f] == 'R': o[f] = 0.0; continue
        o[f] = float(np.clip(0.25 + 0.85 * sm_[f], 0, 1)) if v[f] not in 'MF' else 0.0
        if sm_[f] < 0.06 and v[f] not in 'MF': v[f] = 'M'   # silent inside a word -> lips meet
    for i, (w, s, e) in enumerate(words):   # emphasis: stressed / long / exclaimed words, peaking early in the word
        strong = len(re.sub(r'[^a-z]', '', w.lower())) > 5 or re.search(r'[!?]', w) or i == 0
        f0 = int(s * FPS); f1 = int(e * FPS) + 1
        for f in range(max(0, f0), min(n, f1 + 4)):
            u = (f - f0) / max(1, f1 - f0); emph[f] = max(emph[f], (1.0 if strong else 0.45) * np.exp(-3.0 * u) * float(np.clip(sm_[min(f, n - 1)] * 1.6, 0, 1)))
    return {'t0': round(t0, 4), 'fps': FPS, 'v': ''.join(v), 'o': [round(x, 3) for x in o], 'e': [round(x, 3) for x in emph]}
# --------------------------------------------------------------- assemble
CH = json.load(open('narr_chunks.json'))
from tts2 import LINES
lines = list(LINES); li = 0
out = []; words = []; tcur = 0.0; meta = []; lips = {}
def push(a, gap=0.0):
    global tcur
    if gap > 0: out.append(np.zeros(int(gap * SR), np.float32)); tcur += gap
    out.append(a); tcur += len(a) / SR
for ci, text in enumerate(CH):
    a = chain(f'audio/n{ci:02d}.wav', f'audio/n{ci:02d}_p.wav', 1.06); wl, bad = align(a, text.replace('"', ''))
    print(f'chunk {ci}: {len(wl)} words, non-equal ops {bad}, {len(a) / SR:.1f}s', flush=True)
    # find quoted spans (by word index) in this chunk
    toks = text.split(); spans = []; inq = False; st = 0
    for i, tk in enumerate(toks):
        if tk.startswith('"') and not inq: inq = True; st = i
        if inq and (tk.endswith('"') or tk.endswith('"!') or tk.rstrip('.,!?').endswith('"')): spans.append((st, i)); inq = False
    pos = 0.0; widx = 0
    if ci > 0: push(np.zeros(0, np.float32), 0.22)
    for (q0, q1) in spans:
        cut0 = wl[q0][1] - 0.03; cut1 = wl[q1][2] + 0.03
        seg = a[int(pos * SR):int(max(pos, cut0) * SR)]; base = tcur
        for k in range(widx, q0): w, s, e = wl[k]; words.append([w, round(base + s - pos, 3), round(base + e - pos, 3), 'N'])
        push(seg)
        # character take
        lid, ch, ltext = lines[li]; li += 1
        assert norm(ltext.split()[0]) == norm(toks[q0]), (ltext, toks[q0])
        import os; srcw = f'audio/{lid}.wav' if os.path.exists(f'audio/{lid}.wav') else os.environ.get('STANDIN', 'audio/d03.wav'); print('  (stand-in for', lid, ')' if srcw != f'audio/{lid}.wav' else '', flush=True)
        c = chain(srcw, f'audio/{lid}_p.wav', 1.0); cw, cbad = align(c, ltext)
        gap0 = 0.16; start = tcur + gap0; push(c, gap0)
        for w, s, e in cw: words.append([w, round(start + s, 3), round(start + e, 3), ch])
        lips[lid] = lipTrack(c, cw, start, len(c) / SR); meta.append({'id': lid, 'ch': ch, 'text': ltext, 't0': round(start, 3), 't1': round(start + len(c) / SR, 3)})
        print(f'  {lid} {ch:8s} {start:7.2f}s  {len(c) / SR:.2f}s  bad {cbad}  "{ltext}"', flush=True)
        push(np.zeros(int(0.14 * SR), np.float32)); pos = cut1; widx = q1 + 1
    base = tcur; seg = a[int(pos * SR):]
    for k in range(widx, len(wl)): w, s, e = wl[k]; words.append([w, round(base + s - pos, 3), round(base + e - pos, 3), 'N'])
    push(seg)
vo = np.concatenate(out); vo = vo / max(1e-6, np.abs(vo).max()) * 0.5
sf.write('audio/vo.wav', vo, SR)
json.dump(words, open('audio/words.json', 'w')); json.dump(meta, open('audio/lines.json', 'w'), indent=1); json.dump(lips, open('audio/lips.json', 'w'))
print('total', round(len(vo) / SR, 2), 's', len(words), 'words')
