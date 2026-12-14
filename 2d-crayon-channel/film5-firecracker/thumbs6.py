# Film 5 thumbnails v2, in the style of the user's best performer ("HE SHOT GOLD?!"):
# one big glowing cut-out character on the left, a dark, soft, realistic background with a real burning fire,
# one bright hook (fuse spark / embers / blast), two lines of huge text on the right (white + gold).
import numpy as np, random
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops
import thumbs as T
W, H, S = T.W, T.H, T.S      # 3840x2160, grid 1280x720 (x3)

def background(path, shift=0, zoom=1.0, blur=3.0, dark=0.82, seed=1, embers=240, fire_box=None):
    im = Image.open(path).convert('RGB')
    if zoom != 1.0:
        w, h = int(W * zoom), int(H * zoom); im = im.resize((w, h), Image.LANCZOS)
        x0 = int((w - W) / 2 + shift * S); y0 = int((h - H) * 0.6); im = im.crop((x0, y0, x0 + W, y0 + H))
    a = np.asarray(im).astype(np.float32) / 255
    lum = a @ np.array([.3, .59, .11], np.float32); fire = np.clip((lum - .30) / .22, 0, 1)[..., None] * np.maximum(np.clip((a[..., :1] - a[..., 2:3] - .15) / .2, 0, 1), np.clip((lum[..., None] - .72) / .12, 0, 1))
    soft = np.asarray(im.filter(ImageFilter.GaussianBlur(blur * S))).astype(np.float32) / 255
    fm = np.asarray(Image.fromarray((fire[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(6 * S))).astype(np.float32)[..., None] / 255
    a = soft * (1 - fm) + a * fm                                                  # background soft, fire stays sharp
    a = a * (dark + (1 - dark) * fire)                                           # moody: darken everything but the fire
    core = np.clip((lum[..., None] - .66) / .2, 0, 1) * fm; a = a * (1 - core * .6) + core * .6 * np.array([1.0, .93, .62], np.float32)   # white-hot core glows warm yellow-white
    glow = np.asarray(Image.fromarray((np.clip(a * fire, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(40 * S))).astype(np.float32) / 255
    a = 1 - (1 - a) * (1 - glow * (1 - fm * .85) * np.array([1.0, .58, .22]) * .9)   # warm light spilling around the flames (screen), not over them
    out = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    out = ImageEnhance.Color(out).enhance(1.18); out = ImageEnhance.Contrast(out).enhance(1.08)
    if embers and fire_box: out = add_embers(out, fire_box, embers, seed)
    return out.convert('RGBA')

def add_embers(im, box, n, seed):
    rnd = random.Random(seed); L = Image.new('RGB', im.size, (0, 0, 0)); d = ImageDraw.Draw(L)
    x0, y0, x1, y1 = [v * S for v in box]
    for _ in range(n):
        x = rnd.uniform(x0, x1); y = rnd.uniform(y0, y1); r = rnd.choice([1.2, 1.6, 2.2, 3.0, 4.2]) * S * 0.9
        ln = rnd.uniform(4, 22) * S; ang = rnd.uniform(-2.3, -0.9); col = rnd.choice([(255, 236, 160), (255, 190, 80), (255, 140, 40), (255, 110, 30)])
        ex, ey = x + ln * np.cos(ang), y + ln * np.sin(ang); k = rnd.uniform(.45, 1.0); c = tuple(int(v * k) for v in col)
        d.line([(x, y), (ex, ey)], fill=c, width=max(2, int(r)))
    g = L.filter(ImageFilter.GaussianBlur(4 * S)); add = ImageChops.add(L.filter(ImageFilter.GaussianBlur(1)), ImageChops.add(g, g))
    return ImageChops.screen(im.convert('RGB'), add)

def cutout(path, bright=1.12):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = g - np.maximum(r, b); alpha = np.clip(1 - (k - 25) / 45, 0, 1)                   # green-screen key
    spill = np.maximum(r, b); a[..., 1] = np.where(k > 0, spill, g)                       # despill
    im = Image.fromarray(a.astype(np.uint8)); im.putalpha(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)))
    bb = im.split()[3].getbbox(); im = im.crop(bb)
    rgb = ImageEnhance.Brightness(im.convert('RGB')).enhance(bright); rgb = ImageEnhance.Contrast(rgb).enhance(1.06); rgb.putalpha(im.split()[3])
    return rgb, bb

def place(base, ch, x, top, height, glow=(255, 236, 190), rim=(255, 150, 40)):
    s = height * S / ch.height; ch = ch.resize((int(ch.width * s), int(ch.height * s)), Image.LANCZOS); a = ch.split()[3]
    pad = 60 * S; L = Image.new('RGBA', (ch.width + 2 * pad, ch.height + 2 * pad), (0, 0, 0, 0)); A = Image.new('L', L.size, 0); A.paste(a, (pad, pad))
    g1 = Image.new('RGBA', L.size, glow + (0,)); g1.putalpha(A.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(14 * S)).point(lambda v: min(255, int(v * 1.6))))
    # warm rim from the fire side (right): the alpha edge shifted left, subtracted
    sh = ImageChops.offset(A, -int(10 * S), 0); edge = ImageChops.subtract(A, sh).filter(ImageFilter.GaussianBlur(3 * S))
    rimL = Image.new('RGBA', L.size, rim + (0,)); rimL.putalpha(edge.point(lambda v: min(255, int(v * 0.9))))
    body = Image.new('RGBA', L.size, (0, 0, 0, 0)); body.paste(ch, (pad, pad), ch)
    out = Image.alpha_composite(Image.alpha_composite(g1, body), Image.composite(rimL, Image.new('RGBA', L.size, (0, 0, 0, 0)), A))
    base = T.shadow(base, out, (x * S - pad, top * S - pad), (6, 8), 10, 140); return T.paste(base, out, (x * S - pad, top * S - pad)), (x * S, top * S, s)

def star(base, cx, cy, r, col=(255, 236, 150), n=8, seed=3):
    rnd = random.Random(seed); L = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    pts = []
    for i in range(n * 2):
        ang = i * np.pi / n + rnd.uniform(-.08, .08); rr = r * (1 if i % 2 == 0 else .28) * (rnd.uniform(.75, 1.15) if i % 2 == 0 else 1)
        pts.append((cx + rr * np.cos(ang), cy + rr * np.sin(ang)))
    d.polygon(pts, fill=col + (255,)); d.ellipse([cx - r * .3, cy - r * .3, cx + r * .3, cy + r * .3], fill=(255, 255, 240, 255))
    g = L.filter(ImageFilter.GaussianBlur(r * .35)); base = Image.alpha_composite(base, g); base = Image.alpha_composite(base, g)
    return Image.alpha_composite(base, L)

def sparkles(base, cx, cy, spread, n, seed=5):
    rnd = random.Random(seed); L = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for _ in range(n):
        x = cx + rnd.uniform(-1, 1) * spread; y = cy + rnd.uniform(-1, .6) * spread; r = rnd.uniform(6, 22) * S
        d.polygon([(x, y - r), (x + r * .18, y - r * .18), (x + r, y), (x + r * .18, y + r * .18), (x, y + r), (x - r * .18, y + r * .18), (x - r, y), (x - r * .18, y - r * .18)], fill=(255, 240, 190, 255))
    g = L.filter(ImageFilter.GaussianBlur(4 * S)); return Image.alpha_composite(Image.alpha_composite(base, g), L)

def title(base, l1, l2, right, y, size, maxw=560, gap=0.98, rot=0):
    f = T.F(size); w = max(f.getlength(l1), f.getlength(l2)) / S
    if w > maxw: size = size * maxw / w; f = T.F(size)
    for k, (l, top, bot) in enumerate([(l1, (255, 255, 255), (236, 236, 236)), (l2, (255, 236, 120), (255, 178, 0))]):
        x = right - f.getlength(l) / S - 34          # right-aligned (T.text pads the glyphs)
        base, _ = T.text(base, l, (int(x), int(y + k * size * gap)), size, top=top, bot=bot, stroke=15, rot=rot)
    return base

# A: Gus grinning with the nitro drum, the fuse spitting sparks, the well fire roaring behind -> "HE BOMBED / A FIRE?!"
bg = background('plates5b/BG_A.png', shift=40, zoom=1.12, seed=11, fire_box=(470, 0, 980, 560))
ch, bb = cutout('plates5b/CUT_A.png'); bg, (px, py, s) = place(bg, ch, 10, 60, 740)
fx = px + (2620 - bb[0]) * s; fy = py + (1440 - bb[1]) * s                       # fuse tip on the drum (cut-out coords)
bg = star(bg, fx, fy, 70 * S, seed=4); bg = sparkles(bg, fx + 40 * S, fy - 30 * S, 120 * S, 14, seed=7)
bg = title(bg, 'HE BOMBED', 'A FIRE?!', 1250, 380, 140, maxw=600); bg = T.vignette(bg, 60); T.save(bg, 'A_he_bombed_a_fire')

# B: Hale laughing, pointing at the fire -> "WITH A / BOMB?!"
bg = background('plates5b/BG_B.png', shift=-10, zoom=1.12, seed=12, fire_box=(480, 0, 960, 560))
ch, bb = cutout('plates5b/CUT_B.png'); bg, _ = place(bg, ch, 0, 70, 730)
bg = title(bg, 'WITH A', 'BOMB?!', 1250, 360, 160, maxw=560); bg = T.vignette(bg, 60); T.save(bg, 'B_with_a_bomb')

# C: the BOOM: Gus shocked in front of the fireball -> "ONE BOOM." / "FIRE OUT?!"
bg = background('plates5b/BG_C.png', shift=30, zoom=1.12, seed=13, embers=360, fire_box=(380, 40, 1100, 640))
ch, bb = cutout('plates5b/CUT_C.png'); bg, _ = place(bg, ch, 30, 60, 740)
bg = title(bg, 'ONE BOOM.', 'FIRE OUT?!', 1250, 380, 140, maxw=600); bg = T.vignette(bg, 60); T.save(bg, 'C_one_boom')
