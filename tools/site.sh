#!/bin/sh
# Monta los archivos de la web (GitHub Pages) en el directorio indicado
set -e
OUT="$1"; V=$(cat sw.version)
mkdir -p "$OUT/icons"
cp dist.html "$OUT/index.html"; cp dist.html "$OUT/mapa-de-aula.html"
cp pwa/manifest.webmanifest "$OUT/"; cp pwa/icons/*.png "$OUT/icons/"
sed "s/__VERSION__/$V/" pwa/sw.js > "$OUT/sw.js"
