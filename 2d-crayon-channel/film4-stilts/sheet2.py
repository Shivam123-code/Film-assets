# contact sheet of OUT/*.jpg with names: python3 sheet2.py DIR OUT.jpg [cols]
import sys, glob, os
from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1] + '/*.jpg')); cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3; w, h = 640, 360
S = Image.new('RGB', (w * cols, h * ((len(fs) + cols - 1) // cols)), (10, 10, 10)); d = ImageDraw.Draw(S)
for i, f in enumerate(fs): S.paste(Image.open(f).resize((w, h)), ((i % cols) * w, (i // cols) * h)); d.rectangle([(i % cols) * w, (i // cols) * h, (i % cols) * w + 260, (i // cols) * h + 18], fill=(0, 0, 0)); d.text(((i % cols) * w + 4, (i // cols) * h + 3), os.path.basename(f)[:-4], fill=(255, 255, 0))
S.save(sys.argv[2], quality=85); print(sys.argv[2], len(fs))
