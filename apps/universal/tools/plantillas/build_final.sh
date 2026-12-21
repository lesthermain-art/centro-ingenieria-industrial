#!/bin/bash
# Arma la carpeta PLANTILLAS definitiva (Excel con valores en caché, Word, índice, LEEME y zip). Uso: bash build_final.sh <destino>
set -e
H=$(cd "$(dirname "$0")" && pwd); W=${TMPDIR:-/tmp}/plantillas_build; F=$W/PLANTILLAS
rm -rf "$W"; mkdir -p "$W"
python3 "$H/gen_xlsx.py" "$F" >/dev/null
python3 "$H/gen_docx.py" "$F" >/dev/null
find "$F" -name '*.xlsx' | sort > "$W/xl.txt"
python3 "$H/cache.py" "$W/xl.txt" "$W/cache" | tail -1
python3 "$H/xlcheck.py" "$W/xl.txt" "$W/xlcheck.json"
python3 "$H/pkgcheck.py" "$W/xl.txt" | head -1
rm -f "$F/mapa.json"
python3 "$H/gen_indice.py" "$F"
(cd "$W" && zip -qr PLANTILLAS_FINAL.zip PLANTILLAS)
mkdir -p "$1" && cp -r "$F"/. "$1"/ && cp "$W/PLANTILLAS_FINAL.zip" "$1"/
echo "listo en $1"
