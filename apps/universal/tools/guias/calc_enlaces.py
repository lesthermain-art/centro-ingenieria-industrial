# Relaciona cada fórmula con la calculadora de su libro que la resuelve (por palabras del nombre)
import sys, json, re, collections
sys.path.insert(0, '.')
from paginas_libro import norm, claves
from datos_a import LIBROS_A; from datos_b import LIBROS_B; from datos_c import LIBROS_C
IDX = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/idx.json'))
PAG = {'b%02d' % i: f for f in IDX for i in range(1, 20) if f.startswith('l%02d_' % i) and 'u00' not in f}
SIN = {'eoq': 'lote economico', 'oee': 'eficiencia general equipos', 'van': 'valor actual neto', 'tir': 'tasa interna retorno',
       'mtbf': 'tiempo medio entre fallas', 'wbgt': 'estres termico', 'pert': 'pert', 'dai': 'derechos arancelarios', 'cif': 'valor aduana'}
res = {}; dup = collections.Counter()
for l in LIBROS_A + LIBROS_B + LIBROS_C:
    cs = [c for c in IDX[PAG[l['id']]]['calcs'] if c['c']]
    for si, s in enumerate(l['sec']):
        for fi, x in enumerate(s['fs']):
            ks = claves(x['n'] + ' ' + ' '.join(SIN.get(w, '') for w in norm(x['n']).split()))
            best, bc = 0, None
            for c in cs:
                nm = norm(c['n']); pp = norm(c['p'])
                sc = sum(1 for k in ks if k in nm) * 2 + sum(1 for k in ks if k in pp) * 0.5
                sc /= max(2, len(ks))
                if sc > best: best, bc = sc, c
            if bc and best >= 1.0:
                res[f"{l['id']}-{si}-{fi}"] = [bc['c'], bc['n']]
for k, v in res.items(): print(k, '|', v[0], v[1])
print(len(res))
json.dump(res, open('calc_enlaces_auto.json', 'w'), ensure_ascii=False, indent=0)
