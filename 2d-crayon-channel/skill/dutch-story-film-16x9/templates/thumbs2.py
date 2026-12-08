# Thumbnails v2 — purpose-built, MrBeast-style grading. 3840x2160 masters + 1280x720 phone copies.
# Principles applied (see out/THUMBNAIL_RESEARCH.md): one idea, readable in a glance; the subject lit and outlined,
# the background pushed back; a curiosity gap (familiar scene + one impossible thing); <= 2-3 words that ADD to the title.
import math
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops
import thumbs as T                      # helpers: text(), face-style outline, shadow(), paste(), arrow(), save()
W, H, S = T.W, T.H, T.S
def grade_bg(im, blur=0, sat=1.0, dark=0.0, warm=0.0):
    im = im.convert('RGB')
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    im = ImageEnhance.Color(im).enhance(sat)
    if dark: im = ImageEnhance.Brightness(im).enhance(1 - dark)
    return im.convert('RGBA')
def edge_vignette(im, strength=110, col=(10, 8, 30)):
    m = Image.new('L', (W // 8, H // 8), 0); d = ImageDraw.Draw(m); d.ellipse([-W // 28, -H // 22, W // 8 + W // 28, H // 8 + H // 22], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(W // 60)).resize((W, H), Image.BICUBIC); L = Image.new('RGBA', (W, H), col + (0,)); L.putalpha(ImageChops.invert(m).point(lambda x: x * strength // 255))
    return Image.alpha_composite(im, L)
def cutout(name, width, crop_h=None, rot=0, glow=(255, 200, 60), stroke=7, bright=1.06):
    c = Image.open(f'plates/C_{name}.png').convert('RGBA'); bb = c.split()[3].getbbox(); c = c.crop((0, max(0, bb[1] - 40), c.width, bb[3] if crop_h is None else min(c.height, bb[1] - 40 + int((bb[3] - bb[1]) * crop_h))))
    s = width / c.width; c = c.resize((int(c.width * s), int(c.height * s)), Image.LANCZOS); c = ImageEnhance.Brightness(ImageEnhance.Color(c).enhance(1.12)).enhance(bright)
    if rot: c = c.rotate(rot, resample=Image.BICUBIC, expand=True)
    a = c.split()[3]; st = stroke * S; pad = 40 * S; big = a.filter(ImageFilter.MaxFilter(2 * st + 1))
    out = Image.new('RGBA', (c.width + 2 * pad, c.height + 2 * pad), (0, 0, 0, 0)); ga = Image.new('L', out.size, 0); ga.paste(big, (pad, pad))
    g = Image.new('RGBA', out.size, glow + (0,)); g.putalpha(ga.filter(ImageFilter.GaussianBlur(14 * S)).point(lambda x: min(255, int(x * 1.6)))); out = Image.alpha_composite(out, g)
    w = Image.new('RGBA', out.size, (255, 255, 255, 0)); w.putalpha(ga); out = Image.alpha_composite(out, w); cc = Image.new('RGBA', out.size, (0, 0, 0, 0)); cc.paste(c, (pad, pad), c)
    return Image.alpha_composite(out, cc), pad, s
def ring(im, cx, cy, rx, ry, w=26, col=(235, 30, 30)):
    L = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L); w *= S
    d.ellipse([cx - rx - w * 0.6, cy - ry - w * 0.6, cx + rx + w * 0.6, cy + ry + w * 0.6], outline=(255, 255, 255, 255), width=int(w * 1.7))
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=col + (255,), width=int(w)); im = T.shadow(im, L, (0, 0), (4, 6), 6, 140); return Image.alpha_composite(im, L)
def glow_spot(im, cx, cy, r, col, a=150):
    L = Image.new('RGBA', im.size, col + (0,)); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse([cx - r, cy - r, cx + r, cy + r], fill=a); L.putalpha(m.filter(ImageFilter.GaussianBlur(r * 0.45)))
    return Image.alpha_composite(im, L)
def speed_lines(im, x0, x1, ys, col=(255, 255, 255)):
    L = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for i, y in enumerate(ys): w = (10 + 6 * (i % 3)) * S; xs = x0 + (i * 137 % 240) * S; d.rounded_rectangle([xs, y - w / 2, x1 - (i * 89 % 200) * S, y + w / 2], radius=w / 2, fill=col + (215,))
    return Image.alpha_composite(im, L.filter(ImageFilter.GaussianBlur(1.5 * S)))
def focus_light(im, cx, cy, r, gain=0.22, dim=0.28):
    """MrBeast-style lighting: lift the subject area, sink the surroundings (radial)."""
    m = Image.new('L', (W // 6, H // 6), 0); ImageDraw.Draw(m).ellipse([(cx - r) / 6, (cy - r * 0.8) / 6, (cx + r) / 6, (cy + r * 0.8) / 6], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(r / 14)).resize((W, H), Image.BICUBIC)
    lit = ImageEnhance.Brightness(ImageEnhance.Contrast(im.convert('RGB')).enhance(1.08)).enhance(1 + gain); dark = ImageEnhance.Brightness(ImageEnhance.Color(im.convert('RGB')).enhance(0.8)).enhance(1 - dim)
    return Image.composite(lit, dark, m).convert('RGBA')
# ===== A  SAFER?!  — the impossible image: a heap of ripped-out traffic lights in a pretty Dutch square; the man who did it, smug
def tA():
    im = Image.open('plates/R5_pile.jpg').convert('RGB').crop((380, 330, 3260, 1950)).resize((W, H), Image.LANCZOS); im = ImageEnhance.Color(im).enhance(1.2)
    im = focus_light(im, 1500, 1150, 1800, 0.16, 0.30); im = glow_spot(im, 860, 1500, 170, (255, 40, 30), 150); im = glow_spot(im, 1530, 760, 190, (60, 255, 110), 130)
    im = edge_vignette(im, 95)
    c, pad, sc = cutout('hans_smug', 1080, crop_h=0.64); im = T.put(im, c, (W - c.width + 60 * S, H - c.height + 30 * S))
    im, _ = T.text(im, 'SAFER?!', (34, 22), 168, rot=-4, top=(255, 255, 255), bot=(255, 214, 40)); return im
# ===== B  EYES CLOSED — the stakes: a car brakes inches away, the driver panics, Hans smiles with his eyes shut
def tB():
    im = Image.open('plates/R2_walk.jpg').convert('RGB').crop((300, 60, 3540, 1882)).resize((W, H), Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(1.18); im = focus_light(im, 2420, 1000, 1500, 0.18, 0.28); im = edge_vignette(im, 100)
    im, _ = T.text(im, 'EYES CLOSED', (32, 22), 138, rot=-2, top=(255, 255, 255), bot=(255, 214, 60)); return im
# ===== C  RIPPED OUT — the act, with effort: Hans straining at the pole, the green lamp still burning
def tC():
    im = Image.open('plates/R1_bg.jpg').convert('RGB'); im = ImageEnhance.Color(im).enhance(1.15)
    im = focus_light(im, 1500, 900, 1600, 0.12, 0.30); im = glow_spot(im, 1830, 560, 420, (60, 255, 110), 110); im = edge_vignette(im, 110)
    c, pad, sc = cutout('hans_strain', 1500, crop_h=0.70, rot=-8); im = T.put(im, c, (1480, H - c.height + 60 * S))
    im = ring(im, 1830, 520, 430, 600, w=20)
    im, _ = T.text(im, 'RIPPED', (30, 60), 120, rot=-3, top=(255, 255, 255), bot=(236, 236, 236))
    im, _ = T.text(im, 'OUT', (60, 185), 165, rot=-3); return im
if __name__ == '__main__':
    for n, f in [('A_safer', tA), ('B_eyes_closed', tB), ('C_ripped_out', tC)]:
        im = f(); im.convert('RGB').resize((1280, 720), Image.LANCZOS).save(f'plates_test/{n}_prev.jpg', quality=90)
    print('ok')
