from PIL import Image, ImageDraw
import sys, os
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
def icon(size, maskable=False):
    S = size * 4; im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    bg = (31, 29, 43, 255)
    if maskable: d.rectangle([0, 0, S, S], fill=bg); k = 0.56
    else: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=bg); k = 0.70
    u = S * k / 24; ox = (S - 24 * u) / 2; oy = (S - 24 * u) / 2
    P = lambda x, y: (ox + x * u, oy + y * u)
    cols = [(114, 98, 230), (224, 145, 58), (46, 158, 131), (212, 84, 122)]
    hs = [9, 15, 11, 20]
    for i, (c, h) in enumerate(zip(cols, hs)):
        x = 1.5 + i * 5.6
        d.rounded_rectangle([*P(x, 22 - h), *P(x + 4.2, 22)], radius=int(1.1 * u), fill=c + (255,))
    return im.resize((size, size), Image.LANCZOS)
for s in (192, 512): icon(s).save(f'{OUT}/icon-{s}.png')
icon(512, True).save(f'{OUT}/maskable-512.png')
icon(180, True).save(f'{OUT}/apple-touch-icon.png')
icon(32).save(f'{OUT}/favicon-32.png')
