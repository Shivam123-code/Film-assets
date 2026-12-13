# Film 5 "The Firecracker" thumbnails: staged 4K plates (plates5/) + fire grade (pale yellow -> deep orange), focus light, <=3 words.
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import thumbs as T
W, H, S = T.W, T.H, T.S
def firegrade(path, out):
    im = Image.open(path).convert('RGB'); hsv = np.asarray(im.convert('HSV')).astype(np.float32); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    hd = h * 360 / 255
    wy = np.clip(1 - np.abs(hd - 50) / 22, 0, 1) * np.clip((v - 150) / 60, 0, 1)            # pale yellow flame
    wp = np.clip(1 - np.abs(hd - 318) / 28, 0, 1) * np.clip((s - 40) / 60, 0, 1)             # pink fringe
    hd = hd - wy * 18 * np.clip((s + 40) / 160, 0.4, 1)                                       # yellow -> orange (keeps the white-hot core)
    hd = np.where(wp > 0, hd + wp * (382 - hd), hd) % 360                                     # pink -> orange (no neon rim)
    s = np.clip(s * (1 + 0.45 * wy) - wp * 30, 0, 255); v = v * (1 - 0.06 * wy)
    hsv = np.stack([hd * 255 / 360, s, v], -1).astype(np.uint8); Image.fromarray(hsv, 'HSV').convert('RGB').save(out)
def focus(im, cx, cy, r, gain=0.26, dim=0.2):
    m = Image.new('L', (W // 6, H // 6), 0); ImageDraw.Draw(m).ellipse([(cx - r) * S / 6, (cy - r * 0.85) * S / 6, (cx + r) * S / 6, (cy + r * 0.85) * S / 6], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(W // 90)).resize((W, H), Image.BICUBIC)
    hi = ImageEnhance.Brightness(im).enhance(1 + gain); lo = ImageEnhance.Brightness(im).enhance(1 - dim); return Image.composite(hi, lo, m)
for n in ['P_A', 'P_B', 'P_C1', 'P_C2']: firegrade(f'plates5/{n}.png', f'plates5/{n}_g.png')
# A: Gus, lit match, the nitro drum, the inferno
im = T.plate('plates5/P_A_g.png', sat=1.25, con=1.12); im = focus(im, 470, 500, 230); im = T.vignette(im, 80)
im, _ = T.text(im, 'BLOW IT', (34, 26), 132, rot=-3); im, _ = T.text(im, 'OUT?!', (70, 172), 150, rot=-3); T.save(im, 'A_blow_it_out')
# B: Hale laughing at calm Gus
im = T.plate('plates5/P_B_g.png', sat=1.25, con=1.12); im = focus(im, 520, 520, 430); im = T.vignette(im, 80)
im, _ = T.text(im, 'A BOMB?!', (36, 22), 150, rot=-3); T.save(im, 'B_a_bomb')
# C: before / after split — 11 days of fire vs one second later
a = Image.open('plates5/P_C1_g.png').convert('RGB').crop((1180, 0, 3100, 2160)); b = Image.open('plates5/P_C2_g.png').convert('RGB').crop((960, 0, 2880, 2160))
c = Image.new('RGB', (3840, 2160)); c.paste(a, (0, 0)); c.paste(b, (1920, 0)); c.save('plates5/P_C_split.png')
im = T.plate('plates5/P_C_split.png', sat=1.22, con=1.12); im = T.vignette(im, 70)
d = ImageDraw.Draw(im); d.polygon([(W // 2 - 10 * S, 0), (W // 2 + 10 * S, 0), (W // 2 + 22 * S, H // 3), (W // 2 - 4 * S, H // 2), (W // 2 + 14 * S, H), (W // 2 - 10 * S, H), (W // 2 - 26 * S, H // 2), (W // 2, H // 3)], fill=(255, 255, 255, 255))
im = T.pill(im, '11 DAYS', (70, 70), 64, (214, 40, 30), 'x'); im = T.pill(im, '1 SECOND', (720, 70), 64, (40, 160, 60), 'ok')
im, _ = T.text(im, 'BOOM.', (440, 470), 150, rot=-4); T.save(im, 'C_11_days')
