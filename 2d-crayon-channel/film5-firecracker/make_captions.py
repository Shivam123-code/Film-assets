# captions_en.srt from audio/words.json (cues <= 42 chars, <= 3.2 s, broken at sentence ends and speaker changes)
import json, re
W = json.load(open('audio/words.json'))
def ts(t): t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return '%02d:%02d:%06.3f' % (h, m, s)
cues, cur = [], []
for w in W:
    txt = w[0].replace('"', '')
    if cur and (len(' '.join(x[0] for x in cur) + ' ' + txt) > 42 or w[2] - cur[0][1] > 3.2 or (len(w) > 3 and len(cur[-1]) > 3 and w[3] != cur[-1][3])):
        cues.append(cur); cur = []
    cur.append([txt] + list(w[1:]))
    if re.search(r'[.?!]$', txt) and w[2] - cur[0][1] > 0.9: cues.append(cur); cur = []
if cur: cues.append(cur)
out = []
for i, c in enumerate(cues):
    t0 = c[0][1]; t1 = c[-1][2] + 0.25
    if i + 1 < len(cues): t1 = min(t1, cues[i + 1][0][1] - 0.02)
    out.append('%d\n%s --> %s\n%s\n' % (i + 1, ts(t0).replace('.', ','), ts(max(t1, t0 + 0.5)).replace('.', ','), ' '.join(x[0] for x in c)))
open('out/captions_en.srt', 'w').write('\n'.join(out)); print(len(out), 'cues')
norm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
def T(ph):
    ws = [norm(x) for x in ph.split()]
    for i in range(len(W)):
        if all(i + j < len(W) and norm(W[i + j][0]) == ws[j] for j in range(len(ws))): return W[i][1]
for ph in ["He hung a", "Gus is a well shooter.", "Then one night,", "A fire needs three things:", "Hale does what everyone did", "So Hale goes big.", "That's when Gus walks up.", "But here's what Gus knows.", "Now turn that breath into a blast.", "There's a catch, though.", "Day eleven.", "At dawn,", "BOOM.", "That evening,", "This part is real."]:
    t = T(ph); print('%02d:%02d %s' % (int(t // 60), int(t % 60), ph))
