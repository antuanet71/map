"""Genera src/demo-photos.js con las fotos de la clase de ejemplo (cuadradas, 200 px, WebP).
Uso: python3 tools/demo_photos.py carpeta_con_01.jpg_02.jpg..."""
import sys, glob, base64, io
from PIL import Image
files = sorted(glob.glob(sys.argv[1].rstrip('/') + '/*.jpg'))
out = []
for f in files:
    im = Image.open(f).convert('RGB'); w, h = im.size
    side = min(w, h); y = int((h - side) * 0.12) if h > w else (h - side) // 2; x = (w - side) // 2
    im = im.crop((x, y, x + side, y + side)).resize((200, 200), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=80); out.append('data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode())
open('src/demo-photos.js', 'w').write('/* fotos de la clase de ejemplo (orla de muestra creada por Toño) */\nconst DEMO_PHOTOS = [\n' + ',\n'.join("'" + u + "'" for u in out) + '\n];\n')
print(len(out), 'fotos', sum(len(u) for u in out) // 1024, 'KB')
