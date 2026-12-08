# sheet of every existing frame in dir d within [f0,f1], 5 columns
import sys, os
from PIL import Image, ImageDraw
d, out, f0, f1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
w, h, cols = 384, 216, 5
fr = sorted(int(x[:5]) for x in os.listdir(d) if x.endswith('.jpg') and f0 <= int(x[:5]) <= f1)
S = Image.new('RGB', (cols*w, max(1,(len(fr)+cols-1)//cols)*h)); dr = ImageDraw.Draw(S)
for i, f in enumerate(fr):
    S.paste(Image.open(os.path.join(d, '%05d.jpg' % f)).resize((w, h)), ((i%cols)*w, (i//cols)*h)); dr.text(((i%cols)*w+5, (i//cols)*h+3), '%d %.2fs' % (f, f/30), fill='yellow')
S.save(out, quality=82)
