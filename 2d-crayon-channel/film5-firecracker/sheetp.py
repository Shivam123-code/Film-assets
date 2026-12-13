# paged contact sheets: python3 sheetp.py DIR PREFIX per_page cols
import sys, glob, os
from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1] + '/*.jpg')); pre = sys.argv[2]; per = int(sys.argv[3]); cols = int(sys.argv[4]); w, h = 640, 360
for p in range(0, len(fs), per):
    sub = fs[p:p + per]; S = Image.new('RGB', (w * cols, h * ((len(sub) + cols - 1) // cols)), (10, 10, 10)); d = ImageDraw.Draw(S)
    for i, f in enumerate(sub): S.paste(Image.open(f).resize((w, h)), ((i % cols) * w, (i // cols) * h)); d.rectangle([(i % cols) * w, (i // cols) * h, (i % cols) * w + 90, (i // cols) * h + 18], fill=(0, 0, 0)); d.text(((i % cols) * w + 4, (i // cols) * h + 3), os.path.basename(f)[:-4], fill=(255, 255, 0))
    S.save('%s_%02d.jpg' % (pre, p // per), quality=85); print('%s_%02d.jpg' % (pre, p // per))
