"""Blobs JSON (from fit.py) -> glow SVG: one soft elliptical radial gradient per blob,
drawn in order over a transparent panel of the glow picture's aspect ratio."""
import sys, json
T = [0, .25, .5, .75, 1.0]; F = [1, .83, .47, .19, 0]
d = json.load(open(sys.argv[1])); W, H = d['w'], round(d['h'], 2)
defs, rects = [], []
for i, (cx, cy, rx, ry, r, g, b, a) in enumerate(d['blobs']):
    col = '#%02x%02x%02x' % tuple(round(min(max(v, 0), 1) * 255) for v in (r, g, b))
    a = min(max(a, 0), 1)
    stops = ''.join(f'<stop offset="{t:g}" stop-color="{col}" stop-opacity="{a * f:.3f}"/>' for t, f in zip(T, F))
    defs.append(f'<radialGradient id="g{i}" gradientUnits="userSpaceOnUse" cx="{cx:.1f}" cy="{cy:.1f}" r="{rx:.1f}" '
                f'gradientTransform="translate({cx:.1f} {cy:.1f}) scale(1 {ry / rx:.4f}) translate({-cx:.1f} {-cy:.1f})">{stops}</radialGradient>')
    rects.append(f'<rect width="{W:g}" height="{H:g}" fill="url(#g{i})"/>')
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:g} {H:g}" width="{W:g}" height="{H:g}" preserveAspectRatio="none">\n'
       f'<defs>{"".join(defs)}</defs>\n' + '\n'.join(rects) + '\n</svg>\n')
open(sys.argv[2], 'w').write(svg); print(sys.argv[2], len(svg), 'bytes')
