# Thumbnails v4 — 3840x2160 (YouTube's current recommendation), designed on a 1280x720 grid (x3).
# One idea each, <=3 elements, a big emotional face looking at the subject, <=2 words, deep-blue sky vs orange rock vs teal steel,
# bottom-right kept clear for the duration badge.
import math, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
S = 3; W, H = 1280 * S, 720 * S
F = lambda s: ImageFont.truetype('fonts/Nunito-900.ttf', int(s * S))
def plate(path, crop=None, sat=1.3, con=1.12, bri=1.02):
    im = Image.open(path).convert('RGB')
    if crop: im = im.crop(crop)
    im = im.resize((W, H), Image.LANCZOS); im = ImageEnhance.Color(im).enhance(sat); im = ImageEnhance.Contrast(im).enhance(con); im = ImageEnhance.Brightness(im).enhance(bri)
    return im.filter(ImageFilter.UnsharpMask(2 * S, 50, 2)).convert('RGBA')
def vignette(im, a=70):
    m = Image.new('L', (W // 8, H // 8), 0); d = ImageDraw.Draw(m); d.ellipse([-W // 40, -H // 30, W // 8 + W // 40, H // 8 + H // 30], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(W // 70)).resize((W, H), Image.BICUBIC); dark = Image.new('RGBA', (W, H), (14, 10, 40, 0)); dark.putalpha(ImageChops.invert(m).point(lambda x: x * a // 255))
    return Image.alpha_composite(im, dark)
def paste(base, layer, xy): L = Image.new('RGBA', base.size, (0, 0, 0, 0)); L.paste(layer, (int(xy[0]), int(xy[1])), layer); return Image.alpha_composite(base, L)
def shadow(base, layer, xy, off=(4, 6), blur=6, a=150, col=(10, 6, 24)):
    s = Image.new('RGBA', layer.size, col + (0,)); s.putalpha(layer.split()[3].point(lambda x: x * a // 255)); s = s.filter(ImageFilter.GaussianBlur(blur * S))
    return paste(base, s, (xy[0] + off[0] * S, xy[1] + off[1] * S))
def face(name, h, flip=False, extra=0.42, glow=(255, 214, 40), clip=None):
    c = Image.open(f'plates/C_{name}.png').convert('RGBA'); bb = c.split()[3].getbbox(); top = bb[1] - 60; cw = c.width
    c = c.crop((0, top, cw, top + int((bb[3] - bb[1]) * extra)))      # extra = share of the character's height (0.42 = head + shoulders)
    if flip: c = c.transpose(Image.FLIP_LEFT_RIGHT)
    hh = int(h * S); c = c.resize((int(c.width * hh / c.height), hh), Image.LANCZOS); c = ImageEnhance.Color(c).enhance(1.15)
    a = c.split()[3]; st = 4 * S; big = a.filter(ImageFilter.MaxFilter(2 * st + 1)); pad = 30 * S
    out = Image.new('RGBA', (c.width + 2 * pad, c.height + 2 * pad), (0, 0, 0, 0)); ga = Image.new('L', out.size, 0); ga.paste(big, (pad, pad))
    g = Image.new('RGBA', out.size, glow + (0,)); g.putalpha(ga.filter(ImageFilter.GaussianBlur(9 * S)).point(lambda x: min(255, int(x * 1.9)))); out = Image.alpha_composite(out, g)
    w = Image.new('RGBA', out.size, (255, 255, 255, 0)); w.putalpha(ga); out = Image.alpha_composite(out, w); cc = Image.new('RGBA', out.size, (0, 0, 0, 0)); cc.paste(c, (pad, pad), c)
    return Image.alpha_composite(out, cc), pad
def put(base, c, xy, clip=None):
    if clip:   # keep the character inside its panel
        L = Image.new('RGBA', base.size, (0, 0, 0, 0)); L = shadow(L, c, xy, (5, 7), 8, 150); L = paste(L, c, xy); m = Image.new('L', base.size, 0); ImageDraw.Draw(m).rectangle(clip, fill=255)
        L.putalpha(ImageChops.multiply(L.split()[3], m)); return Image.alpha_composite(base, L)
    base = shadow(base, c, xy, (5, 7), 8, 150); return paste(base, c, xy)
def text(base, s, xy, size, top=(255, 248, 140), bot=(255, 196, 0), stroke=14, rot=0, ink=(16, 10, 28), extrude=7):
    f = F(size); bw, bh = f.getbbox(s)[2], f.getbbox(s)[3]; st = int(stroke * S); pad = st + 20 * S; sz = (bw + 2 * pad, bh + 2 * pad)
    m = Image.new('L', sz, 0); ImageDraw.Draw(m).text((pad, pad), s, font=f, fill=255); ms = Image.new('L', sz, 0); ImageDraw.Draw(ms).text((pad, pad), s, font=f, fill=255, stroke_width=st, stroke_fill=255)
    grad = Image.new('RGBA', sz); gd = ImageDraw.Draw(grad); y0, y1 = pad + f.getbbox(s)[1], pad + bh
    for y in range(sz[1]): t = min(1, max(0, (y - y0) / max(1, y1 - y0))); gd.line([(0, y), (sz[0], y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)) + (255,))
    L = Image.new('RGBA', sz, (0, 0, 0, 0)); ex = Image.new('RGBA', sz, ink + (255,)); ex.putalpha(ms)
    for k in range(extrude * S, 0, -S): L = paste(L, ex, (k * 0.5, k))     # hard extruded shadow
    L = paste(L, ex, (0, 0)); fill = grad.copy(); fill.putalpha(m); L = Image.alpha_composite(L, fill)
    hl = Image.new('RGBA', sz, (255, 255, 255, 0)); hl.putalpha(m.filter(ImageFilter.MinFilter(3)).point(lambda x: x * 0)); L = Image.alpha_composite(L, hl)
    if rot: L = L.rotate(rot, resample=Image.BICUBIC, expand=True)
    base = shadow(base, L, (xy[0] * S, xy[1] * S), (3, 5), 7, 120); return paste(base, L, (xy[0] * S, xy[1] * S)), L.size
def pill(base, label, xy, size, col, kind):
    f = F(size); tw = f.getlength(label); th = f.getbbox(label)[3] - f.getbbox(label)[1]; r = th * 0.9; ic = th * 1.25
    x, y = xy[0] * S, xy[1] * S; w, h = tw + ic + 70 * S, th + 44 * S
    L = Image.new('RGBA', (int(w + 40 * S), int(h + 40 * S)), (0, 0, 0, 0)); d = ImageDraw.Draw(L); o = 12 * S
    d.rounded_rectangle([o, o, o + w, o + h], radius=h * 0.32, fill=(255, 255, 255, 255)); d.rounded_rectangle([o + 6 * S, o + 6 * S, o + w - 6 * S, o + h - 6 * S], radius=h * 0.28, fill=col + (255,))
    cx, cy, rr = o + 22 * S + ic / 2, o + h / 2, ic / 2; d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(255, 255, 255, 255)); lw = int(ic * 0.17)
    if kind == 'ok': d.line([(cx - rr * 0.48, cy + rr * 0.02), (cx - rr * 0.12, cy + rr * 0.4), (cx + rr * 0.52, cy - rr * 0.42)], fill=col + (255,), width=lw, joint='curve')
    else:
        for a_, b_ in [((-.4, -.4), (.4, .4)), ((-.4, .4), (.4, -.4))]: d.line([(cx + a_[0] * rr, cy + a_[1] * rr), (cx + b_[0] * rr, cy + b_[1] * rr)], fill=col + (255,), width=lw)
    d.text((o + 34 * S + ic, o + h / 2), label, font=f, fill=(255, 255, 255, 255), anchor='lm', stroke_width=int(3 * S), stroke_fill=tuple(int(c * 0.55) for c in col) + (255,))
    base = shadow(base, L, (x, y), (4, 7), 7, 150); return paste(base, L, (x, y))
def arrow(base, p0, p1, w=24, col=(240, 30, 30)):
    p0 = (p0[0] * S, p0[1] * S); p1 = (p1[0] * S, p1[1] * S); w *= S; dx, dy = p1[0] - p0[0], p1[1] - p0[1]; Ln = math.hypot(dx, dy); ux, uy = dx / Ln, dy / Ln; nx, ny = -uy, ux
    hl, hw = w * 2.3, w * 1.9; bx, by = p1[0] - ux * hl, p1[1] - uy * hl
    pts = [(p0[0] + nx * w / 2, p0[1] + ny * w / 2), (bx + nx * w / 2, by + ny * w / 2), (bx + nx * hw, by + ny * hw), p1, (bx - nx * hw, by - ny * hw), (bx - nx * w / 2, by - ny * w / 2), (p0[0] - nx * w / 2, p0[1] - ny * w / 2)]
    m = Image.new('L', base.size, 0); ImageDraw.Draw(m).polygon(pts, fill=255); wl = Image.new('RGBA', base.size, (255, 255, 255, 0)); wl.putalpha(m.filter(ImageFilter.MaxFilter(4 * S + 1)))
    base = shadow(base, wl, (0, 0), (4, 6), 6, 150); base = Image.alpha_composite(base, wl); L = Image.new('RGBA', base.size, (0, 0, 0, 0)); ImageDraw.Draw(L).polygon(pts, fill=col + (255,)); return Image.alpha_composite(base, L)
def save(im, name):
    im = im.convert('RGB'); im.save(f'out/thumb4k_{name}.jpg', quality=95)                       # 4K master for desktop upload (<50 MB)
    q = 92
    while True:                                                                                    # 1280x720 under 2 MB for phone upload
        im.resize((1280, 720), Image.LANCZOS).save(f'out/thumb720_{name}.jpg', quality=q)
        import os
        if os.path.getsize(f'out/thumb720_{name}.jpg') < 1_900_000 or q < 70: break
        q -= 4
# ======================================================= "He ripped out every traffic light" thumbnails
# Pairs (see out/YOUTUBE_UPLOAD.md): 1 = the act (light + furious Hans), 2 = the dare (eyes closed, traffic), 3 = the paradox (lights vs none)
def t1():
    return vignette(plate('plates/P1g_rip.jpg', sat=1.22, con=1.1), 55)      # the in-scene "RRRIP!" is the text
def t2():
    im = vignette(plate('plates/P2_eyes.jpg', sat=1.22, con=1.1), 55)
    im, _ = text(im, 'EYES CLOSED', (22, 468), 112, rot=-3, top=(255, 255, 255), bot=(255, 214, 60)); return im
def t3():
    top = plate('plates/P3a_before.jpg').resize((W, H // 2)); bot = plate('plates/P3b_after.jpg').resize((W, H // 2))
    im = Image.new('RGBA', (W, H)); im.paste(top, (0, 0)); im.paste(bot, (0, H // 2)); im = vignette(im, 40)
    m, pad = face('mayor_shock', 330, extra=0.52); im = put(im, m, (W - m.width + 40 * S, H // 2 - 10 * S), clip=(0, H // 2, W, H))
    d = ImageDraw.Draw(im); d.rectangle([0, H // 2 - 5 * S, W, H // 2 + 5 * S], fill=(255, 255, 255, 255))
    im = pill(im, 'LIGHTS', (26, 28), 104, (222, 36, 36), 'no'); im = pill(im, 'NO LIGHTS', (26, 388), 104, (22, 168, 64), 'ok'); return im
if __name__ == '__main__':
    save(t1(), '1_rrrip'); save(t2(), '2_eyes_closed'); save(t3(), '3_lights_vs_none'); print('ok')
