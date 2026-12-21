# Busca, para cada fórmula, la página del libro donde se trata (texto de pdftotext, una página por \f)
import sys, re, json, unicodedata, glob
sys.path.insert(0, '.')
from datos_a import LIBROS_A; from datos_b import LIBROS_B; from datos_c import LIBROS_C
B = '/tmp/claude-0/books/'
ARCH = {'b01':'Solucionario-*','b02':'Libro-2-*','b03':'Libro-3-*','b04':'Libro-4-*','b05':'Libro-5-*','b06':'Libro-6-*','b07':'Libro-7-*',
        'b08':'LIBRO_8_*','b09':'LIBRO_9_*','b10':'LIBRO_10_*','b11':'LIBRO_11_*','b12':'LIBRO_12_*','b13':'LIBRO_13_*','b14':'LIBRO_14_*',
        'b15':'LIBRO_15_*','b16':'LIBRO_16_*','b17':'LIBRO_17_*','b18':'LIBRO_18_*','b19':'LIBRO_19_*'}
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9 ]+', ' ', s)
STOP = set('de del la las el los y o en por con a un una para al su sus que se e entre sobre sin'.split())
def claves(n): return [w for w in norm(n).split() if w not in STOP and len(w) > 2]
res = {}
for l in LIBROS_A + LIBROS_B + LIBROS_C:
    f = glob.glob(B + ARCH[l['id']] + '.txt')[0]
    pags = [norm(p) for p in open(f, encoding='utf-8', errors='ignore').read().split('\f')]
    ini = max(6, len(pags) // 25)   # saltar portada, índice y contenido
    for si, s in enumerate(l['sec']):
        for fi, x in enumerate(s['fs']):
            ks = claves(x['n']); frase = ' '.join(norm(x['n']).split())
            best, bp = 0, None
            for i in range(ini, len(pags)):
                p = pags[i]; sc = 0
                if frase in ' '.join(p.split()): sc += 10
                sc += sum(1 for k in ks if k in p) / max(1, len(ks)) * 5
                if sc >= 4 and ('donde' in p or 'formulas' in p): sc += 4
                if sc > best: best, bp = sc, i + 1
            if best >= 8: res[f"{l['id']}-{si}-{fi}"] = bp
    print(l['id'], sum(1 for k in res if k.startswith(l['id'])), '/', sum(len(s['fs']) for s in l['sec']))
json.dump(res, open('paginas_libro.json', 'w'), indent=0)
