"""Trace a logo's alpha into an SVG outline (numpy + Pillow only).

The alpha is cropped to its ink, enlarged with a smooth filter, and outlined
at half coverage with marching squares (crossings found by linear
interpolation, so edges sit between pixels). Loops are simplified with
Douglas-Peucker and written as one path with even-odd fill, in the
original's pixel units. A part at one partial alpha (over 5% of the ink) is
a second layer at that opacity. Needs numpy and Pillow.
Usage: python3 scripts/trace-logo.py in.png public/images/logos/name.svg
"""
import sys
import numpy as np
from PIL import Image

UP = 6          # enlargement before outlining
LEVEL = 127.5   # half coverage (contours() reads the global; main() sets it per layer)
TOL = 0.4      # simplification, in enlarged pixels


def crop(alpha, pad=1):
    ys, xs = np.nonzero(alpha > 6)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    y0, x0 = max(0, y0 - pad), max(0, x0 - pad)
    y1, x1 = min(alpha.shape[0], y1 + pad), min(alpha.shape[1], x1 + pad)
    return alpha[y0:y1, x0:x1], (x0, y0)


def contours(f):
    """Marching squares on f (rows = y). Returns closed loops of (x, y)."""
    h, w = f.shape
    g = np.zeros((h + 2, w + 2)); g[1:-1, 1:-1] = f  # a border of zeros closes every loop
    h, w = g.shape
    segs = {}

    def interp(p, q, a, b):
        t = (LEVEL - a) / (b - a)
        return (p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]))

    edges = []
    for y in range(h - 1):
        row0, row1 = g[y], g[y + 1]
        for x in range(w - 1):
            a, b, c, d = row0[x], row0[x + 1], row1[x + 1], row1[x]  # tl, tr, br, bl
            k = (a > LEVEL) * 8 + (b > LEVEL) * 4 + (c > LEVEL) * 2 + (d > LEVEL)
            if k in (0, 15):
                continue
            top = ('h', x, y); right = ('v', x + 1, y); bottom = ('h', x, y + 1); left = ('v', x, y)
            # edge ids -> points computed lazily
            pairs = {
                1: [(left, bottom)], 2: [(bottom, right)], 3: [(left, right)], 4: [(right, top)],
                6: [(bottom, top)], 7: [(left, top)], 8: [(top, left)], 9: [(top, bottom)],
                11: [(top, right)], 12: [(right, left)], 13: [(right, bottom)], 14: [(bottom, left)],
            }
            if k == 5:
                pairs[5] = [(left, top), (right, bottom)] if (a + b + c + d) / 4 > LEVEL else [(left, bottom), (right, top)]
            if k == 10:
                pairs[10] = [(top, right), (bottom, left)] if (a + b + c + d) / 4 > LEVEL else [(top, left), (bottom, right)]
            for s, e in pairs[k]:
                edges.append((s, e))

    def point(eid):
        kind, x, y = eid
        if kind == 'h':
            return interp((x, y), (x + 1, y), g[y, x], g[y, x + 1])
        return interp((x, y), (x, y + 1), g[y, x], g[y + 1, x])

    nxt = {}
    for s, e in edges:
        nxt.setdefault(s, []).append(e)
    loops = []
    while nxt:
        start = next(iter(nxt))
        loop = [start]
        cur = start
        while True:
            outs = nxt.get(cur)
            if not outs:
                break
            n = outs.pop()
            if not outs:
                del nxt[cur]
            if n == start:
                break
            loop.append(n)
            cur = n
        if len(loop) > 2:
            loops.append([(px - 1, py - 1) for px, py in map(point, loop)])
    return loops


def simplify(pts, tol):
    pts = np.asarray(pts)
    if len(pts) < 4:
        return pts
    # split the closed loop at its two farthest points, simplify each half
    i0 = 0
    i1 = int(np.argmax(((pts - pts[0]) ** 2).sum(1)))
    def dp(p):
        if len(p) < 3:
            return p
        a, b = p[0], p[-1]
        ab = b - a
        n = np.hypot(*ab)
        if n == 0:
            dist = np.hypot(*(p - a).T)
        else:
            dist = np.abs(ab[0] * (p[:, 1] - a[1]) - ab[1] * (p[:, 0] - a[0])) / n
        i = int(np.argmax(dist))
        if dist[i] > tol:
            left = dp(p[: i + 1]); right = dp(p[i:])
            return np.vstack([left[:-1], right])
        return np.vstack([a, b])
    h1 = dp(pts[i0 : i1 + 1])
    h2 = dp(np.vstack([pts[i1:], pts[:1]]))
    return np.vstack([h1[:-1], h2[:-1]])


def area(p):
    x, y = p[:, 0], p[:, 1]
    return 0.5 * (np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))


def main(src, dst):
    im = Image.open(src).convert('RGBA')
    alpha = np.asarray(im.getchannel('A'), dtype=np.float64)
    a, _ = crop(alpha)
    h, w = a.shape
    big = np.asarray(Image.fromarray(a.astype(np.uint8)).resize((w * UP, h * UP), Image.BICUBIC), dtype=np.float64)
    global LEVEL
    def fmt(v):
        s = f"{v / UP:.2f}".rstrip('0').rstrip('.')
        return s if s not in ('-0', '') else '0'
    def path(level):
        global LEVEL
        LEVEL = level
        loops = [simplify(l, TOL) for l in contours(big)]
        loops = [l for l in loops if abs(area(l)) > (UP * 0.35) ** 2]  # drop specks
        return ''.join('M' + ' '.join(f"{fmt(x)} {fmt(y)}" for x, y in l) + 'Z' for l in loops), len(loops)
    # A part drawn partly see-through (an area at one alpha value, more than
    # 5% of the ink): the whole shape at that opacity, the opaque part on top.
    ink = a[a > 6].astype(int)
    hist = np.bincount(ink, minlength=256)
    mid = int(np.argmax(hist[40:240])) + 40
    layers = []
    if hist[mid] > 0.05 * len(ink):
        d1, n1 = path(127.5); d2, n2 = path((mid + 255) / 2)
        layers = [f'<path fill="#fff" fill-opacity="{mid / 255:.2f}" fill-rule="evenodd" d="{d1}"/>', f'<path fill="#fff" fill-rule="evenodd" d="{d2}"/>']
        n = n1 + n2
    else:
        d1, n = path(127.5)
        layers = [f'<path fill="#fff" fill-rule="evenodd" d="{d1}"/>']
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{"".join(layers)}</svg>\n'
    open(dst, 'w').write(svg)
    print(f"{dst}: {w}x{h}, {len(layers)} layer(s), {n} loops, {len(svg) / 1024:.1f} KB")


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
