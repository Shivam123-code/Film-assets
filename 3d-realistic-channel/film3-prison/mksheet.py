import sys, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
fs = sorted(f for f in os.listdir(d) if f.endswith('.jpg')); w, h = 480, 270
S = Image.new('RGB', (cols * w, ((len(fs) + cols - 1) // cols) * h)); dr = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    S.paste(Image.open(os.path.join(d, f)).resize((w, h)), ((i % cols) * w, (i // cols) * h)); dr.text(((i % cols) * w + 6, (i // cols) * h + 4), '%.1fs' % (int(f[:5]) / 30), fill='yellow')
S.save(out, quality=85)
