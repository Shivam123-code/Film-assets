# Frame-to-frame flicker scan.
# A block "spikes" in frame i when it differs from both neighbours while the
# neighbours agree with each other (z-fighting, popping, alternating surfaces).
# Smooth motion and whip pans change a and c too, so they score low.
# usage: python3 flick.py frames_dir [first last] > report
import sys, os
import numpy as np
from PIL import Image

d = sys.argv[1]
n0 = int(sys.argv[2]) if len(sys.argv) > 2 else 0
n1 = int(sys.argv[3]) if len(sys.argv) > 3 else 10 ** 9
W, H, B = 192, 108, 6          # analysis size and block size (32 x 18 blocks)

def load(i):
    p = os.path.join(d, '%05d.jpg' % i)
    if not os.path.exists(p): return None
    im = Image.open(p); im.draft('L', (W * 2, H * 2)); im = im.convert('L').resize((W, H), Image.BILINEAR)
    a = np.asarray(im, dtype=np.float32)
    return a.reshape(H // B, B, W // B, B).mean(axis=(1, 3))

files = sorted(int(f[:5]) for f in os.listdir(d) if f.endswith('.jpg'))
files = [i for i in files if n0 <= i <= n1]
cache = {}
def get(i):
    if i not in cache: cache[i] = load(i)
    return cache[i]

rows = []
for i in files:
    a, b, c = get(i - 1), get(i), get(i + 1)
    for k in list(cache):
        if k < i - 1: del cache[k]
    if a is None or b is None or c is None: continue
    spike = np.abs(b - (a + c) / 2) - np.abs(c - a) / 2
    nb = int((spike > 14).sum()); peak = float(spike.max())
    if nb >= 3 or peak > 40:
        ys, xs = np.unravel_index(np.argmax(spike), spike.shape)
        rows.append((i, nb, peak, xs, ys))
for i, nb, peak, xs, ys in rows:
    print('%05d %6.2fs blocks=%3d peak=%5.1f at block(%d,%d)' % (i, i / 30, nb, peak, xs, ys))
print('frames scanned', len(files), 'flagged', len(rows), file=sys.stderr)
