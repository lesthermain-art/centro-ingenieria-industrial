"""Pone par.js, plus.css y ficha.js en cada calculadora (y par.js en las guías). Se puede repetir. Uso: aplica_calc.py <app>"""
import sys, glob, os, shutil
W = sys.argv[1]; A = os.path.dirname(os.path.abspath(__file__))
for f in ('par.js', 'ficha.js', 'plus.css'): shutil.copy(f'{A}/{f}', W)
n = 0
for f in sorted(glob.glob(W + '/calc/*.html')) + [W + '/mod/guias/index.html']:
    s = open(f, encoding='utf8').read(); r = '../' if '/calc/' in f else '../../'
    if 'par.js"' in s: continue
    i = s.lower().find('</head>'); assert i > 0, f
    css = '' if 'app_electrico' in f or '/mod/' in f else f'<link rel="stylesheet" href="{r}plus.css">'
    s = s[:i] + f'{css}<script src="{r}par.js"></script>' + s[i:]; j = s.lower().rfind('</body>'); j = len(s) if j < 0 else j
    s = s[:j] + f'<script src="{r}ficha.js"></script>\n' + s[j:]; open(f, 'w', encoding='utf8').write(s); n += 1
print(n, 'páginas')
