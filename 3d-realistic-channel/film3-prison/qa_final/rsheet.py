import sys, os
from PIL import Image, ImageDraw
d, out, f0, f1, step = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
w, h, cols = 384, 216, 5
fr = list(range(f0, f1, step))
S = Image.new('RGB', (cols*w, ((len(fr)+cols-1)//cols)*h)); dr = ImageDraw.Draw(S)
for i, f in enumerate(fr):
    p = os.path.join(d, '%05d.jpg' % f)
    if not os.path.exists(p): continue
    S.paste(Image.open(p).resize((w, h)), ((i%cols)*w, (i//cols)*h)); dr.text(((i%cols)*w+5, (i//cols)*h+3), '%d %.2fs' % (f, f/30), fill='yellow')
S.save(out, quality=85)
