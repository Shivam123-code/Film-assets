import re, sys
src = sys.argv[1] if len(sys.argv) > 1 else 'qa_final/clear_all.txt'
rows = []
for l in open(src):
    m0 = re.match(r'^(\d+) [\d.]+ cam\(([^)]*)\) (.*)$', l.strip())
    if not m0: continue
    f = int(m0.group(1)); cam = m0.group(2); rest = m0.group(3)
    toks = []
    for m in re.finditer(r'M\[([^\]]*) ([\d.]+)x([\d.]+)x([\d.]+)\]:([\d.]+)(IN)?', rest):
        sz = [float(m.group(i)) for i in (2, 3, 4)]
        if max(sz) >= 200: continue
        toks.append(('M[%s %s]' % (m.group(1), 'x'.join('%.1f' % v for v in sz)), float(m.group(5))))
    for m in re.finditer(r'(?:^| )([a-zA-Z0-9]+):([\d.]+)', rest):
        toks.append((m.group(1), float(m.group(2))))
    if toks: rows.append((f, cam, toks))
runs = []; cur = None
for f, cam, toks in rows:
    if cur and f - cur[1] <= 2: cur[1] = f; cur[2].append((f, cam, toks))
    else: cur = [f, f, [(f, cam, toks)]]; runs.append(cur)
print(len(rows), 'frames flagged,', len(runs), 'runs')
for a, b, lst in runs:
    names = {}
    for f, cam, toks in lst:
        for k, d in toks: names[k] = min(names.get(k, 9), d)
    s = '  '.join('%s:%.2f' % (k[:44], v) for k, v in sorted(names.items(), key=lambda x: x[1])[:4])
    print('%5d-%5d %6.2f-%6.2fs cam0(%s)  %s' % (a, b, a / 30, b / 30, lst[0][1], s))
