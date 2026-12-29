"""actualiza.py <index.html de la app>: pone las frases (PREG) vigentes de buscador.js en una app que ya tiene este buscador"""
import sys, os
n = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'buscador.js'), encoding='utf8').read(); f = sys.argv[1]; s = open(f, encoding='utf8').read()
def b(t): i = t.index('const PREG = '); j = t.index('\n]', i); return i, j
i, j = b(n); a, c = b(s); open(f, 'w', encoding='utf8').write(s[:a] + n[i:j] + s[c:]); print('frases', n[i:j].count("['"))
