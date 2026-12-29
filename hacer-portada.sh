#!/bin/bash
# Genera portada.jpg, la imagen que sale al compartir el enlace, a partir de render/portada.html (necesita Google Chrome y Pillow)
cd "$(dirname "$0")" || exit 1
t=$(mktemp -d); google-chrome --headless=new --no-first-run --virtual-time-budget=6000 --user-data-dir="$t/p" --hide-scrollbars --window-size=1200,630 --force-device-scale-factor=2 --screenshot="$t/p.png" "file://$PWD/render/portada.html" 2>/dev/null
python3 -c "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').resize((1200,630),Image.LANCZOS).save('portada.jpg',quality=92,optimize=True)" "$t/p.png"; rm -rf "$t"
