from PIL import Image, ImageDraw
import sys, os
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
# línea de visitas en zigzag, como los minigráficos del panel
PTS = [(0, 11), (2, 15), (4, 17), (6, 6), (8, 14), (10, 13), (12, 11), (14, 15), (16, 9), (18, 12), (20, 5), (22, 9), (24, 4)]
def icon(size, maskable=False):
    S = size * 4; im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    bg = (255, 255, 255, 255); green = (46, 158, 131, 255)
    if maskable: d.rectangle([0, 0, S, S], fill=bg); k = 0.58
    else: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=bg); k = 0.72
    u = S * k / 24; ox = (S - 24 * u) / 2; oy = (S - 21 * u) / 2
    P = [(ox + x * u, oy + y * u) for x, y in PTS]
    w = max(2, int(1.9 * u))
    d.line(P, fill=green, width=w, joint='curve')
    for p in P: d.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=green)
    r = 1.9 * u; x, y = P[-1]; d.ellipse([x - r, y - r, x + r, y + r], fill=green)
    return im.resize((size, size), Image.LANCZOS)
for s in (192, 512): icon(s).save(f'{OUT}/icon-{s}.png')
icon(512, True).save(f'{OUT}/maskable-512.png')
icon(180, True).save(f'{OUT}/apple-touch-icon.png')
icon(32).save(f'{OUT}/favicon-32.png')
