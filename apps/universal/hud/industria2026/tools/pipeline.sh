#!/bin/bash
# Construye, verifica, parchea, guarda valores en caché y valida los Excel; luego la página HTML.
set -e
cd /home/user/n
python3 calc/build.py > /dev/null; find out/CALCULADORAS_INDUSTRIA_2026_FINAL -name "*.xlsx" | sort > tools/lista.txt
FACT=0.8 python3 calc/verify.py | tail -3
python3 calc/verify.py | tail -1
python3 calc/index.py | tail -1
python3 tools/audit.py tools/lista.txt | tail -1
python3 tools/xlpatch.py tools/lista.txt | tail -1
python3 tools/addvalid.py out/CALCULADORAS_INDUSTRIA_2026_FINAL | tail -1
python3 tools/xlcache.py out/CALCULADORAS_INDUSTRIA_2026_FINAL | tail -2
python3 tools/xlcheck.py out/CALCULADORAS_INDUSTRIA_2026_FINAL | tail -1
J=/home/user/jars; [ -d $J ] || { echo "sin esquema java"; SKIPJ=1; }
[ -n "$SKIPJ" ] || ( cd $J && java -cp poi-ooxml-full-5.2.5.jar:xmlbeans-5.2.0.jar:log4j-api-2.21.1.jar:. XV $(find /home/user/n/out/CALCULADORAS_INDUSTRIA_2026_FINAL -name "*.xlsx") 2>&1 | grep -v "JAVA\|StatusLogger\|XML/1998\|sin esquema\|^OK\|^MAL" | sort | uniq -c | head -5; echo "esquema OOXML revisado" )
[ ! -f tools/unotest.py ] || python3 tools/unotest.py | tail -1
python3 html/build_html.py | tail -1
