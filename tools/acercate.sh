#!/bin/sh
# Monta la carpeta apps/ para acercate.pro: map/ (app + opinión) y stats/ (contador común y panel)
set -e
OUT="$1"
mkdir -p "$OUT/map" "$OUT/stats"
./tools/site.sh "$OUT/map"
mv "$OUT/map/index.html" "$OUT/map/app.html"     # la entrega index.php, que cuenta la visita
rm -f "$OUT/map/mapa-de-aula.html"
cp servidor/app/index.php servidor/app/.htaccess "$OUT/map/"
mkdir -p "$OUT/map/opinion"
cp servidor/opinion/index.php servidor/opinion/ver.php "$OUT/map/opinion/"
cp -r servidor/stats/index.php servidor/stats/contador.php servidor/stats/visita.php servidor/stats/.htaccess servidor/stats/manifest.webmanifest servidor/stats/sw.js servidor/stats/reg.js servidor/stats/icons "$OUT/stats/"
cp servidor/LEEME.md "$OUT/"
