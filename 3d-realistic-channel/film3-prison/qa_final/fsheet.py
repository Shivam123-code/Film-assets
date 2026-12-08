import sys, os
from PIL import Image, ImageDraw
d, out, s0, s1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
w, h, cols = 320, 180, 6
secs = list(range(s0, s1))
S = Image.new('RGB', (cols*w, ((len(secs)+cols-1)//cols)*h)); dr = ImageDraw.Draw(S)
for i, s in enumerate(secs):
    p = os.path.join(d, '%05d.jpg' % (s*30+15))
    if not os.path.exists(p): continue
    S.paste(Image.open(p).resize((w, h)), ((i%cols)*w, (i//cols)*h)); dr.text(((i%cols)*w+5, (i//cols)*h+3), '%ds' % s, fill='yellow')
S.save(out, quality=85)
