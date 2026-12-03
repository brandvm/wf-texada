"""A photo from Figma, HD and light: cut Figma's crop from the full-size
original and save it as WebP. Never upscales.
  python3 figma-image.py original.png out.webp --crop 0.85,0,-0.0001,0,0.89,0.055 --ratio 420x360 --max 1920
--crop is the image fill's imageTransform, row by row (read it with a read-only
use_figma call). --ratio is the layer's size. --max is the longest side kept:
at least 2x the size shown on a 1680px wide page. Needs Pillow."""
import argparse
from PIL import Image
a = argparse.ArgumentParser(); a.add_argument('src'); a.add_argument('out'); a.add_argument('--crop'); a.add_argument('--ratio'); a.add_argument('--max', type=int, default=2400); a.add_argument('--quality', type=int, default=88)
o = a.parse_args(); m = Image.open(o.src); alpha = m.mode in ('RGBA', 'LA') and m.getextrema()[-1][0] < 255; m = m.convert('RGBA' if alpha else 'RGB'); W, H = m.size
if o.crop:
    sx, _, tx, _, sy, ty = map(float, o.crop.split(','))
    m = m.crop((max(0, round(tx * W)), max(0, round(ty * H)), min(W, round((tx + sx) * W)), min(H, round((ty + sy) * H))))
elif o.ratio:
    w, h = map(int, o.ratio.split('x')); r = w / h; cw, ch = (W, round(W / r)) if W / H < r else (round(H * r), H); m = m.crop(((W - cw) // 2, (H - ch) // 2, (W + cw) // 2, (H + ch) // 2))
if max(m.size) > o.max: m.thumbnail((o.max, o.max), Image.LANCZOS)
m.save(o.out, quality=o.quality, method=6); print(o.out, m.size)
