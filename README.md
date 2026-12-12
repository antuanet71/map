# Mapa de aula

Plano de clase visual para el profesorado: diseña el aula, trae a tus alumnos (orla de Educamos, carpeta de fotos o lista), colócalos con un clic y añade pistas discretas para decidir quién se sienta con quién.

## Privacidad
- Todo funciona dentro del navegador. No hay servidor, ni analítica, ni fuentes externas.
- La página bloquea cualquier conexión a internet (`connect-src 'none'` en la CSP).
- Los datos y las fotos reducidas se guardan solo en este ordenador (IndexedDB).
- La orla PDF de Educamos se lee en el propio navegador y no sale del ordenador.

## Descárgala y úsala sin internet
1. Descarga el archivo [`mapa-de-aula.html`](mapa-de-aula.html) (botón «Download raw file»), o pulsa «Descargar la app» dentro de la propia app.
2. Ábrelo con doble clic en Chrome o Edge (ordenador de sobremesa).
3. Úsala desde ahí: funciona sin conexión y nada sale de tu ordenador.

## Seguridad
Revisión punto por punto en [SEGURIDAD.md](SEGURIDAD.md).

## Desarrollo
El código está en `src/` (`index.html`, `styles.css`, `app.js`, `orla.js`, `frame.js`).
`python3 build.py src mapa-de-aula.html` genera un único HTML autocontenido con los hashes de la CSP.
