# Camera speed audit: fast segments vs the words spoken during them.
# usage: python3 speed_audit.py campath.json audio/words.json [vmax=9] [angmax=90]
# campath.json = JSON.stringify(window.camPath()) dumped via evalpage.js
import json, math, sys
cp = json.load(open(sys.argv[1])); W = json.load(open(sys.argv[2]))
VM = float(sys.argv[3]) if len(sys.argv) > 3 else 9; AM = float(sys.argv[4]) if len(sys.argv) > 4 else 90
def d(r):
    x = [r[4]-r[1], r[5]-r[2], r[6]-r[3]]; n = math.sqrt(sum(c*c for c in x)) or 1; return [c/n for c in x]
segs = []; cur = None
for i in range(1, len(cp)):
    t = cp[i][0]; dt = t - cp[i-1][0]
    v = math.dist(cp[i][1:4], cp[i-1][1:4]) / dt
    a = math.degrees(math.acos(max(-1, min(1, sum(p*q for p, q in zip(d(cp[i]), d(cp[i-1]))))))) / dt
    if v > VM or a > AM:
        if cur and t - cur[1] < 0.35: cur[1] = t; cur[2] = max(cur[2], v); cur[3] = max(cur[3], a)
        else: cur = [t, t, v, a]; segs.append(cur)
for a, b, v, ang in segs:
    ws = [x for x in W if a - 1.0 <= x[1] <= b + 0.8]
    print('%6.1f-%6.1f  v %3.0f m/s  %4.0f deg/s :' % (a, b, v, ang), ' '.join(('[%s]' % x[0] if a <= x[1] <= b else x[0]) for x in ws))
