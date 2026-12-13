#!/bin/sh
# Monta la carpeta para acercate.pro/apps/map/ (app + contador + formulario de opinión)
set -e
OUT="$1"
mkdir -p "$OUT"
./tools/site.sh "$OUT"
mv "$OUT/index.html" "$OUT/app.html"          # la entrega index.php, que cuenta la visita
rm -f "$OUT/mapa-de-aula.html"
cp servidor/app/index.php servidor/app/estadisticas.php servidor/app/.htaccess servidor/app/LEEME.md "$OUT/"
mkdir -p "$OUT/opinion"
cp servidor/opinion/index.php servidor/opinion/ver.php "$OUT/opinion/"
