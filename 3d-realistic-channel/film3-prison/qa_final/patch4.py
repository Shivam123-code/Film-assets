import re
p = '/home/user/prison/web/app3_next.js'
s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old); assert n == count, (n, old[:90]); s = s.replace(old, new)
def add_after(t, lines):
    global s
    pat = re.compile(r'^(K\(' + re.escape(t) + r', .*)$', re.M); m = pat.findall(s); assert len(m) == 1, (t, m)
    s = pat.sub(lambda mm: mm.group(1) + '\n' + lines, s)
def key(t, new):
    global s
    pat = re.compile(r'^K\(' + re.escape(t) + r', .*$', re.M); m = pat.findall(s); assert len(m) == 1, (t, m)
    s = pat.sub(new.replace('\\', '\\\\'), s)
# he applied: clear the prison's east wall top
add_after('277.3', "K(277.95, [67.2, 12.6, -44.5], [56.0, 1.0, -20.0], 50);                       // over the prison's east wall")
# every night: over the old vault's front wall (vault roof hidden while it is still off screen)
add_after('286.2', "K(286.8, [48.9, 5.0, -24.6], [46.0, 0.6, -30.5], 48);                         // over the old vault's front wall")
rep("within(t, 257.05, 258.4) ? false : null);", "within(t, 257.05, 258.4) || within(t, 286.3, 288.0) ? false : null);")
# under one loose tile: camera west-facing right at the cut line, so the section never shows the void
key('291.6', "K(291.6, [46.25, 0.85, -31.95], [45.2, 0.05, -32.0], 40);                       // under one loose tile ...")
rep("secAt(tUnderOne + 1.15, tBecause + 1.1);", "secAt(tUnderOne + 0.6, tBecause + 1.1);")
open(p, 'w').write(s); print('patch4 OK')
