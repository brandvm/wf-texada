"""Fit a panel's glow picture (no dots: see panel-dots.py) with a few soft
elliptical gradient blobs, drawn one over another on the dark base, and
write the blobs as JSON (panel px). Then blobs-to-svg.py makes the glow SVG.

  python3 fit.py glow.webp blobs.json <panel width> <blobs>
  python3 blobs-to-svg.py blobs.json glow.svg

Each blob fades through stops 0, 25, 50, 75, 100% at 1, .83, .47, .19, 0 of
its opacity, like Figma's ellipses under a 283px layer blur. The four glows
(2026-12-14) used 5 blobs (AI, CTA) and 4 (Calculator, Integrations): 1 to 2
shades off on average out of 255. Needs Pillow, numpy and scipy; slow (minutes)."""
import sys, json, numpy as np
from PIL import Image
from scipy.optimize import least_squares

src, out, PW, N = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4])
T = np.array([0, .25, .5, .75, 1.0]); F = np.array([1, .83, .47, .19, 0])
im = Image.open(src).convert('RGB'); W0, H0 = im.size
k = 28; im = im.resize((W0 // k, H0 // k), Image.LANCZOS)
tgt = np.asarray(im).astype(float) / 255; h, w, _ = tgt.shape
sc = PW / w  # panel px per sample
ys, xs = (np.mgrid[0:h, 0:w] + 0.5) * sc
BASE = np.array([0x12, 0x17, 0x1c]) / 255

def render(p):
    img = np.broadcast_to(BASE, (h, w, 3)).copy()
    for b in p.reshape(-1, 8):
        cx, cy, rx, ry, r, g, bb, a = b
        t = np.sqrt(((xs - cx) / max(rx, 1)) ** 2 + ((ys - cy) / max(ry, 1)) ** 2)
        al = np.clip(a, 0, 1) * np.interp(t, T, F)
        col = np.clip([r, g, bb], 0, 1)
        img = img * (1 - al[..., None]) + col * al[..., None]
    return img

def res(p): return (render(p) - tgt).ravel()

p = np.zeros(0)
for i in range(N):  # greedy: new blob where the error is largest, then refit all
    cur = render(p) if len(p) else np.broadcast_to(BASE, (h, w, 3))
    err = np.abs(tgt - cur).sum(2); y, x = np.unravel_index(err.argmax(), err.shape)
    c = tgt[y, x]
    p = np.concatenate([p, [xs[y, x], ys[y, x], PW * .3, PW * .25, *c, .8]])
    lo = np.tile([-PW, -PW, 20, 20, 0, 0, 0, 0], i + 1); hi = np.tile([2 * PW, 3 * PW, 3 * PW, 3 * PW, 1, 1, 1, 1], i + 1)
    p = least_squares(res, np.clip(p, lo + 1e-6, hi - 1e-6), bounds=(lo, hi), max_nfev=150).x
    print(i + 1, 'blobs, mean abs err (0-255):', round(np.abs(res(p)).mean() * 255, 2), 'max', round(np.abs(res(p)).max() * 255, 1), flush=True)
    json.dump({'w': PW, 'h': PW * H0 / W0, 'blobs': p.reshape(-1, 8).round(4).tolist()}, open(out, 'w'))
json.dump({'w': PW, 'h': PW * H0 / W0, 'blobs': p.reshape(-1, 8).round(4).tolist()}, open(out, 'w'))
