# pages of 6x4 thumbnails with timestamps: python3 sheets.py DIR OUTPREFIX [per_page]
import sys, glob
from PIL import Image, ImageDraw
files = sorted(glob.glob(sys.argv[1] + '/*.jpg')); pre = sys.argv[2]; per = int(sys.argv[3]) if len(sys.argv) > 3 else 24; cols = 6; w, h = 400, 225
for p in range(0, len(files), per):
    sub = files[p:p + per]; rows = (len(sub) + cols - 1) // cols; S = Image.new('RGB', (w * cols, (h + 4) * rows), (10, 10, 10))
    for i, f in enumerate(sub):
        im = Image.open(f).resize((w, h)); d = ImageDraw.Draw(im); fr = int(f.split('/')[-1][:-4]); d.rectangle([0, 0, 92, 22], fill=(0, 0, 0)); d.text((5, 5), f'{fr/30:6.1f}s', fill=(255, 255, 0)); S.paste(im, ((i % cols) * w, (i // cols) * (h + 4)))
    S.save(f'{pre}_{p // per:02d}.jpg', quality=82); print(f'{pre}_{p // per:02d}.jpg', sub[0], sub[-1])
