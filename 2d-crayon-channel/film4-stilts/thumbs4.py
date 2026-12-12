# Film 4 "The Town on Stilts" thumbnails: staged 4K plates (plates4/) + MrBeast-style grade, focus light, <=3 words.
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops
import thumbs as T
W, H, S = T.W, T.H, T.S
def focus(im, cx, cy, r, gain=0.28, dim=0.22):
    m = Image.new('L', (W // 6, H // 6), 0); ImageDraw.Draw(m).ellipse([(cx - r) * S / 6, (cy - r * 0.85) * S / 6, (cx + r) * S / 6, (cy + r * 0.85) * S / 6], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(W // 90)).resize((W, H), Image.BICUBIC)
    hi = ImageEnhance.Brightness(im).enhance(1 + gain); lo = ImageEnhance.Brightness(im).enhance(1 - dim); return Image.composite(hi, lo, m)
def make(name, plate, subj, words, xy, size, rot=-3, arrow=None, sat=1.35):
    im = T.plate(plate, sat=sat, con=1.14); im = focus(im, *subj); im = T.vignette(im, 80)
    im, _ = T.text(im, words, xy, size, rot=rot)
    if arrow: im = T.arrow(im, *arrow)
    T.save(im, name)
make('A_too_late', 'plates4/P_A.png', (520, 430, 300), 'TOO LATE!', (40, 20), 150)
make('B_need_a_hand', 'plates4/P_B.png', (520, 430, 520), 'NEED A HAND?', (250, 12), 118, rot=-2)
im = T.plate('plates4/P_C.png', sat=1.35, con=1.14); im = focus(im, 620, 520, 340); im = T.vignette(im, 80)
im, _ = T.text(im, 'WHAT', (26, 8), 118, rot=-4); im, _ = T.text(im, 'RIVER?', (40, 138), 118, rot=-4); T.save(im, 'C_what_river')
