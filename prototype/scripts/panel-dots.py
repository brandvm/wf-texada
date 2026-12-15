"""Split a dark panel's background (glow and dot grid baked into one WebP)
into a glow WebP without dots and an SVG of the dots, so the dots stay sharp
at every size and pixel density.

  python3 panel-dots.py in.webp out-glow.webp out-dots.svg [panel width] [width|cover] [Min|Mid|Max]
  python3 panel-dots.py --reframe in-dots.svg out-dots.svg width|cover Min|Mid|Max [panel px  width|cover  Min|Mid|Max]

The dots are Figma's pattern fill (Ellipse 1, 76:5713: a 6px circle #7993B7,
scale 0.378, spacing 5.4): a 2.27px dot every 14.52px on the 1400px panel.
How strongly each dot shows (the ring mask, and the glow that covers the
lower dots on some panels) is measured from the picture itself and kept as a
soft, small greyscale mask inside the SVG; the dots are vector circles.
The SVG fills the panel (background-size 100% 100%) with dots at a fixed
pitch; its fade is framed like the glow (see dots_svg). Needs Pillow, numpy and scipy. Run once per
picture; the originals were removed afterwards (git history has them)."""
import sys, io, base64
import numpy as np
from PIL import Image
from scipy.ndimage import median_filter, uniform_filter, gaussian_filter


def dots_svg(b64, ratio, peak, fit, align, small=None):
    """The dots fill the whole panel (CSS: background-size 100% 100%) at a fixed
    14.517px pitch, the same on every screen. Only the fade (the mask picture)
    follows the panel, framed like the glow layer under it:
    fit "width" = background-size 100% auto, fit "cover" = cover;
    align Min, Mid or Max = background-position 50% 0%, 50% or 100%.
    100% auto is "meet" while the panel is taller than the picture and "slice"
    when it is wider. small = (panel px, fit, align): the framing from that
    panel width down, where the glow's CSS changes at a breakpoint.
    Media queries in the SVG read its own size, which is the panel's."""
    r = f'{round(ratio * 10000)}/10000'
    def framings(fit, align):
        if fit == 'width':
            return [(f'(max-aspect-ratio: {r})', f'Y{align} meet'), (f'(min-aspect-ratio: {r})', f'Y{align} slice')]
        return [('all', f'Y{align} slice')]
    cond = lambda *parts: ' and '.join(x for x in parts if x != 'all') or 'all'
    rows = [(cond(f'(min-width: {small[0] + 0.02}px)' if small else 'all', q), par) for q, par in framings(fit, align)]
    if small:
        rows += [(cond(f'(max-width: {small[0]}px)', q), par) for q, par in framings(small[1], small[2])]
    W, H = round(ratio * 1000), 1000
    css = '.f{display:none}' + ''.join(f'@media {q}{{.f{i}{{display:inline}}}}' for i, (q, _) in enumerate(rows))
    syms = ''.join(f'<symbol id="s{i}" viewBox="0 0 {W} {H}" preserveAspectRatio="xMid{par}"><use href="#p"/></symbol>' for i, (_, par) in enumerate(rows))
    uses = ''.join(f'<use class="f f{i}" href="#s{i}" width="100%" height="100%"/>' for i in range(len(rows)))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><style>{css}</style>
<defs><image id="p" width="{W}" height="{H}" preserveAspectRatio="none" href="data:image/png;base64,{b64}"/>{syms}
<pattern id="d" width="14.517" height="14.517" patternUnits="userSpaceOnUse" x="50%" y="0"><circle cx="7.2585" cy="7.2585" r="1.134" fill="#7993B7"/></pattern>
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">{uses}</mask></defs>
<rect width="100%" height="100%" fill="url(#d)" fill-opacity="{peak:.3f}" mask="url(#m)"/>
</svg>
'''

if sys.argv[1] == '--reframe':   # new framing for an SVG this script made: --reframe in.svg out.svg width|cover Min|Mid|Max
    import re
    _, _, src_svg, out_svg, fit, align = sys.argv[:6]
    small = (float(sys.argv[6]), sys.argv[7], sys.argv[8]) if len(sys.argv) > 8 else None
    s = open(src_svg).read()
    b64 = re.search(r'base64,([^"]+)"', s).group(1); peak = float(re.search(r'fill-opacity="([0-9.]+)"', s).group(1))
    m = Image.open(io.BytesIO(base64.b64decode(b64)))
    svg = dots_svg(b64, m.width / m.height, peak, fit, align, small); open(out_svg, 'w').write(svg); print(out_svg, fit, align); sys.exit()
src, out_glow, out_svg = sys.argv[1:4]
FIT, ALIGN = (sys.argv[5], sys.argv[6]) if len(sys.argv) > 6 else ('width', 'Max')
PW = float(sys.argv[4]) if len(sys.argv) > 4 else 1400   # the panel's width in Figma (CTA card: 1392)
DOT = np.array([0x79, 0x93, 0xB7], float)
rgb = np.asarray(Image.open(src).convert('RGB')).astype(float)
h, w, _ = rgb.shape
s = w / PW                     # picture pixels per panel px (2 here)
P = 14.517 * s                   # pitch in picture pixels
R = 1.134                        # dot radius in panel px

# The glow: a median wider than a dot removes the dots, leaves the soft glow.
glow = np.stack([median_filter(rgb[..., c], size=int(round(5.5 * s))) for c in range(3)], -1)
d = rgb - glow
# The glow is blurred 283px in Figma: a light blur also clears old WebP blocks.
glow_out = np.stack([gaussian_filter(glow[..., c], 2 * s) for c in range(3)], -1)

# Where the dots sit: fold the dot signal on the pitch.
lum = d.mean(2)
yy, xx = np.mgrid[0:h, 0:w]
N = 58
bx = np.floor((xx % P) / P * N).astype(int); by = np.floor((yy % P) / P * N).astype(int)
fold = (np.bincount((by * N + bx).ravel(), lum.ravel(), N * N) / np.bincount((by * N + bx).ravel(), None, N * N)).reshape(N, N)
fold = gaussian_filter(fold, 1.5, mode='wrap')
py, px = np.unravel_index(fold.argmax(), fold.shape)
ox, oy = (px + 0.5) / N * P / s, (py + 0.5) / N * P / s   # dot centre in panel px

# How strong the dots are, per place: the dot signal against the contrast
# a full dot would have there, summed over one pitch.
con = DOT - glow
area = np.pi * (R * s) ** 2
num = uniform_filter((d * con).sum(2), int(P)) * P * P / area
den = uniform_filter((con * con).sum(2), int(P))
alpha = gaussian_filter(np.clip(num / np.maximum(den, 1), 0, 1), P * 0.8)
peak = float(np.percentile(alpha, 99.5))
mask = np.clip(alpha / peak, 0, 1)
# The owner asked for the dots twice as strong as in Figma (2026-12-14).
STRENGTH = 2
peak = min(peak * STRENGTH, 1)

# Mask at an eighth of the picture: it is a soft fade, a small PNG is enough.
mw, mh = w // 8, h // 8
mimg = Image.fromarray((mask * 255).astype(np.uint8)).resize((mw, mh), Image.LANCZOS)
buf = io.BytesIO(); mimg.save(buf, 'PNG', optimize=True)
b64 = base64.b64encode(buf.getvalue()).decode()

svg = dots_svg(b64, w / h, peak, FIT, ALIGN)
open(out_svg, 'w').write(svg)
Image.fromarray(np.clip(glow_out + 0.5, 0, 255).astype(np.uint8)).save(out_glow, quality=90, method=6)
print(out_svg, f'pitch {P:.2f}px, offset {ox:.2f},{oy:.2f}, peak opacity {peak:.3f}, svg {len(svg)//1024} KB')
