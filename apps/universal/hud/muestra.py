"""Muestra ligera: igual que la app, pero solo con las láminas del Libro 5. Las demás páginas avisan que se leen en la app actual."""
import sys
f = sys.argv[1]; s = open(f, encoding='utf8').read()
a = "e.style.backgroundImage = `url(pg/"; assert s.count(a) == 1
s = s.replace(a, "if (l.id !== 'b05') { e.dataset.ok = 1; e.innerHTML = '<p style=\"padding:28vw 12%;font:500 16px/1.5 Inter,sans-serif;color:#333;text-align:center\">En esta muestra del diseño se lee completo el Libro 5. Este libro está completo en su app actual.</p>'; return; }\n  " + a)
open(f, 'w', encoding='utf8').write(s)
