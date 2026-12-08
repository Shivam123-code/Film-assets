# Compose the 3 thumbnails from staged plates: python3 thumbs3_compose.py <platedir> <outdir>
import sys, os, math
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
pd, od = sys.argv[1], sys.argv[2]; os.makedirs(od, exist_ok=True)
F = lambda s: ImageFont.truetype('fonts/Nunito-900.ttf', s)
def grade(im):
    im = ImageEnhance.Contrast(im).enhance(1.12); im = ImageEnhance.Color(im).enhance(1.18); return ImageEnhance.Sharpness(im).enhance(1.25)
def text(im, xy, s, size, fill, anchor='la', stroke=None, rot=0):
    W, H = im.size; k = W / 3840; f = F(int(size * k)); sw = int((stroke or size * 0.11) * k)
    layer = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh); ds.text((xy[0] * W + 22 * k, xy[1] * H + 26 * k), s, font=f, fill=(0, 0, 0, 170), anchor=anchor, stroke_width=sw, stroke_fill=(0, 0, 0, 170)); sh = sh.filter(ImageFilter.GaussianBlur(18 * k))
    d.text((xy[0] * W, xy[1] * H), s, font=f, fill=fill, anchor=anchor, stroke_width=sw, stroke_fill=(10, 8, 12))
    if rot: layer = layer.rotate(rot, center=(xy[0] * W, xy[1] * H), resample=Image.BICUBIC); sh = sh.rotate(rot, center=(xy[0] * W, xy[1] * H), resample=Image.BICUBIC)
    im.alpha_composite(sh); im.alpha_composite(layer)
def arrow(im, pts, col=(255, 210, 26), w=46):
    W, H = im.size; k = W / 3840; d = ImageDraw.Draw(im); P = [(x * W, y * H) for x, y in pts]
    for wd, c in ((int((w + 26) * k), (10, 8, 12)), (int(w * k), col)):
        d.line(P, fill=c, width=wd, joint='curve')
        (x0, y0), (x1, y1) = P[-2], P[-1]; a = math.atan2(y1 - y0, x1 - x0); L = (w * 2.6 + (26 if c != col else 0)) * k
        tri = [(x1 + math.cos(a) * L * 0.6, y1 + math.sin(a) * L * 0.6), (x1 + math.cos(a + 2.5) * L, y1 + math.sin(a + 2.5) * L), (x1 + math.cos(a - 2.5) * L, y1 + math.sin(a - 2.5) * L)]
        d.polygon(tri, fill=c)
def out(im, name):
    im = im.convert('RGB'); im.resize((3840, 2160), Image.LANCZOS).save(f'{od}/thumb4k_{name}.jpg', quality=93); im.resize((1280, 720), Image.LANCZOS).save(f'{od}/thumb720_{name}.jpg', quality=92)
# 1: the grinning, pleading prisoner — "DON'T LET ME OUT!"
im = grade(Image.open(f'{pd}/t1_plate.png').convert('RGB')).convert('RGBA')
text(im, (0.735, 0.20), "DON'T LET", 330, (255, 255, 255), 'mm', rot=4); text(im, (0.735, 0.43), 'ME OUT!', 400, (255, 210, 26), 'mm', rot=4)
out(im, '1_five_more_years')
# 2: the cross-section — PRISON -> BANK through the tunnel
im = grade(Image.open(f'{pd}/t2_plate.png').convert('RGB')).convert('RGBA')
text(im, (0.80, 0.13), 'PRISON', 250, (255, 255, 255), 'mm'); text(im, (0.21, 0.13), 'BANK', 250, (255, 210, 26), 'mm')
arrow(im, [(0.80, 0.30), (0.78, 0.60), (0.62, 0.78), (0.42, 0.78), (0.27, 0.62), (0.22, 0.32)])
out(im, '2_prison_to_bank')
# 3: smug professor with the gold — "NOBODY CHECKED"
im = grade(Image.open(f'{pd}/t3_plate.png').convert('RGB')).convert('RGBA')
text(im, (0.29, 0.27), 'NOBODY', 340, (255, 255, 255), 'mm', rot=-3); text(im, (0.29, 0.50), 'CHECKED', 340, (255, 210, 26), 'mm', rot=-3)
out(im, '3_never_left')
print('done')
