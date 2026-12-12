# Mapa de aula

Plano de clase visual para el profesorado: diseña el aula, trae a tus alumnos (orla de Educamos, carpeta de fotos o lista), colócalos con un clic y añade pistas discretas para decidir quién se sienta con quién.

## Privacidad
- Todo funciona dentro del navegador. No hay servidor, ni analítica, ni fuentes externas.
- La página bloquea cualquier conexión a internet (`connect-src 'none'` en la CSP).
- Los datos y las fotos reducidas se guardan solo en este ordenador (IndexedDB).
- La orla PDF de Educamos se lee en el propio navegador y no sale del ordenador.

## Instálala como app
1. Abre la app en Chrome o Edge desde su dirección web (GitHub Pages).
2. Pulsa **Instalar la app** (o el icono ⊕ de la barra de direcciones en Chrome; en Edge, menú ··· › Aplicaciones › Instalar este sitio como aplicación).
3. Se abre como una app más, con su icono, y funciona sin internet. Nada sale de tu ordenador.

También puedes abrir `mapa-de-aula.html` con doble clic, sin instalar nada.

## Seguridad
Revisión punto por punto en [SEGURIDAD.md](SEGURIDAD.md).

## Desarrollo
El código está en `src/` (`index.html`, `styles.css`, `app.js`, `orla.js`, `frame.js`).
`python3 build.py src dist.html` genera un único HTML autocontenido con los hashes de la CSP, y `tools/site.sh .` monta la web instalable (index.html, manifest, service worker e iconos de `pwa/`).
