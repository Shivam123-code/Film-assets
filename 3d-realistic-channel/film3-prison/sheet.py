import sys
from PIL import Image
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
W = 1920 // cols if cols > 3 else 480
ims = [Image.open(f).crop((300, 0, 1620, 1080)).resize((W, int(W * 1080 / 1320))) for f in files]
h = ims[0].size[1]; rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (W * cols, h * rows))
for i, im in enumerate(ims): S.paste(im, ((i % cols) * W, (i // cols) * h))
S.save(out, quality=86)
