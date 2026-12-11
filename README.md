# Mapa de aula

Plano de clase visual para el profesorado: diseña el aula, trae a tus alumnos (orla de Educamos, carpeta de fotos o lista), colócalos con un clic y añade pistas discretas para decidir quién se sienta con quién.

## Privacidad
- Todo funciona dentro del navegador. No hay servidor, ni analítica, ni fuentes externas.
- La página bloquea cualquier conexión a internet (`connect-src 'none'` en la CSP).
- Los datos y las fotos reducidas se guardan solo en este ordenador (IndexedDB).
- La orla PDF de Educamos se lee en el propio navegador y no sale del ordenador.

## Uso
Abre `mapa-de-aula.html` con doble clic en Chrome o Edge (ordenador de sobremesa).

## Desarrollo
El código está en `src/` (`index.html`, `styles.css`, `app.js`, `orla.js`, `frame.js`).
`python3 build.py src mapa-de-aula.html` genera un único HTML autocontenido con los hashes de la CSP.
