#!/bin/bash
# Regenera la web y los PDF. pdf/ = versión pública, sin teléfono. ../CV Guillermo Goitia (XX).pdf = con teléfono, para enviar a mano.
cd "$(dirname "$0")" && python3 generar.py && python3 generar_web.py || exit 1
mkdir -p pdf
uno(){ p=$(mktemp -d); google-chrome --headless=new --no-first-run --allow-file-access-from-files --virtual-time-budget=6000 --user-data-dir="$p" --window-size=1280,1100 --no-pdf-header-footer --print-to-pdf="$2" "file://$PWD/$1" 2>/dev/null; rm -rf "$p"; echo "$2: $(pdfinfo "$2" | grep Pages)"; }
for l in en es fr; do
  uno "cv.html?l=$l" "$PWD/pdf/CV-Guillermo-Goitia-${l^^}.pdf" &
  [ -f privado.html ] && uno "privado.html?l=$l" "$(realpath ..)/CV Guillermo Goitia (${l^^}).pdf" &
done; wait
