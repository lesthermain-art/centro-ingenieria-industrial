"""Versión del enlace de Claude: una versión admite 256 MiB, así que las láminas de los Libros 1 y 2 se cargan como recursos subidos aparte
(laminas.json: nombre -> id). El paquete para descargar no usa este paso y lee todo de pg/."""
import sys, json, os
f = sys.argv[1]; M = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/laminas.json')); s = open(f, encoding='utf8').read()
a = "`url(pg/${l.id}_${String(s).padStart(3, '0')}.webp)`"; assert s.count(a) == 1
s = s.replace(a, "(n => `url(${LAMINAS[n] ? '/_blob/' + LAMINAS[n] : 'pg/' + n + '.webp'})`)(`${l.id}_${String(s).padStart(3, '0')}`)")
s = s.replace('</head>', '<script>const LAMINAS=' + json.dumps(M, separators=(',', ':')) + '</script></head>', 1); open(f, 'w', encoding='utf8').write(s)
