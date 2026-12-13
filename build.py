import hashlib, base64, pathlib, sys
src = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2])
html = (src/'index.html').read_text(); css = (src/'styles.css').read_text(); js = (src/'orla.js').read_text() + '\n' + (src/'frame.js').read_text() + '\n' + (src/'orlaimg.js').read_text() + '\n' + (src/'demo-photos.js').read_text() + '\n' + (src/'app.js').read_text()
for im in sorted((src/'img').glob('*.webp')):
    js = js.replace('__IMG_' + im.stem + '__', 'data:image/webp;base64,' + base64.b64encode(im.read_bytes()).decode())
h = lambda t: "'sha256-" + base64.b64encode(hashlib.sha256(t.encode()).digest()).decode() + "'"
csp = ("default-src 'none'; script-src " + h(js) + "; style-src " + h(css) +
       "; img-src 'self' blob: data:; connect-src 'none'; font-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'")
fav = src.parent / 'pwa' / 'icons' / 'favicon-32.png'
if fav.exists(): html = html.replace('href="icons/favicon-32.png"', 'href="data:image/png;base64,' + base64.b64encode(fav.read_bytes()).decode() + '"')
html = html.replace('__CSP__', csp).replace('__CSS__', css).replace('__JS__', js)
out.write_text(html); print(out, len(html))
# versión para el service worker: cambia con cada build y fuerza la actualización
(out.parent / 'sw.version').write_text(hashlib.sha256(html.encode()).hexdigest()[:12])
