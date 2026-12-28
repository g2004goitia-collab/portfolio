#!/bin/bash
# Regenera todo y lo sirve en http://localhost:3300
cd "$(dirname "$0")" && python3 generar.py && (cd web && ([ -d node_modules ] || npm install --no-fund --no-audit) && npm run -s build) && python3 generar_web.py && exec python3 -m http.server 3300 --bind 127.0.0.1
