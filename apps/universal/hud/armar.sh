#!/bin/bash
# armar.sh <paquete base descomprimido> <salida>  [solo-app]
set -e; cd "$(dirname "$0")"; B=$1; O=$2; mkdir -p $O
for d in cv lib pg vendor; do [ -e $O/$d ] || cp -rL $B/$d $O/$d; done; cp $B/{datos.js,icon.png,manifest.webmanifest,informe.js} $O/
cp informe.js junta.js excel_vivo.js excel_superior.js motor_hoja.js $O/; cp vendor/fflate.js $O/vendor/
cp img/obra.webp $O/cv/
python3 indice.py $B/index.html $O/index.html
rm -rf $O/mod; cp -rL $B/mod $O/mod; python3 modulos.py $O/mod
[ "$3" = solo-app ] || node oscurecer_paginas.js $B $O
if [ "$3" != solo-app ]; then node mejora_calc.js $O; node teoria.js $O; fi
node celeste.js $O
node parte_datos.js $O
