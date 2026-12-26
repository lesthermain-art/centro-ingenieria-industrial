"""Agrega la página «Industria 2026» a la app: página web con las mismas capas que las demás, registro en datos.js y plantillas Excel en xl/l22.json.
Uso: integrar.py <salida del pipeline (out)> <app base> <carpeta xl> <01_LIBROS de la entrega>"""
import sys, os, json, re, importlib.util, shutil, zipfile, zlib, base64, subprocess
OUT, BASE, XL, LIB = sys.argv[1:5]; AQUI = os.path.dirname(os.path.abspath(__file__)); NOM = 'CALCULADORAS_INDUSTRIA_2026_FINAL'
data = json.load(open(OUT + '/calcs.json')); meta = json.load(open(OUT + '/meta.json'))
# 1. página: capa común y tipografía de fórmulas tomadas de la página del Libro 19
ref = open(BASE + '/calc/l19_comercio.html', encoding='utf8').read(); s = open(f'{OUT}/{NOM}.html', encoding='utf8').read()
def capa(tag, i): return re.search(rf'<{tag} id="{i}"[^>]*>.*?</{tag}>', ref, re.S).group(0)
ht = re.search(r'<html[^>]*>', ref).group(0); ht = re.sub(r'data-sup-id="[^"]*"', f'data-sup-id="{NOM}"', ht)
s = re.sub(r'<html[^>]*>', lambda m: ht, s, count=1)
m = re.search(r'<!--sup-metas-->.*?<!--/sup-metas-->', ref, re.S)
s = s.replace('</head>', (m.group(0) if m else '') + capa('style', 'supremo-css') + capa('style', 'tipografia-formulas') + '</head>', 1)
i = s.rfind('</body>'); s = s[:i] + capa('script', 'tipografia-formulas-js') + '\n' + capa('script', 'supremo-js') + '\n' + s[i:]
open(BASE + '/calc/l22_industria.html', 'w', encoding='utf8').write(s)
# 2. registro
p = BASE + '/datos.js'; t = open(p, encoding='utf8').read(); D = json.loads(t[t.index('{'):t.rindex('}') + 1])
D['calcs'] = [c for c in D['calcs'] if c[0] != 'l22']; pos = next(i for i, c in enumerate(D['calcs']) if c[0] in ('titan', 'u00'))
D['calcs'][pos:pos] = [['l22', c['code'], c['name'], c['area_t'], c['tema_t'], c['para'][:220], (' '.join(c['forms']) + ' ' + ' '.join(i['l'] for i in c['inputs']))[:300], '#' + c['code']] for c in data['calcs']]
P = {}
for k, v in D['paginas'].items():
    if k == 'l22': continue
    if k == 'titan': P['l22'] = ['l22_industria.html', 'Industria 2026', 'pro']
    P[k] = v
D['paginas'] = P; os.path.islink(p) and None
open(p, 'w', encoding='utf8').write('window.DATOS=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')
# 3. Excel
o = {}
for c in data['calcs']:
    f = f"{OUT}/{NOM}/{c['file']}"; z = zipfile.ZipFile(f); parts = {n: z.read(n).decode('utf8') for n in z.namelist() if n.endswith(('.xml', '.rels', '.vml'))}
    assert not [n for n in z.namelist() if '/media/' in n]
    q = subprocess.run(['node', AQUI + '/limpia.js', c['code']], input=json.dumps(parts), capture_output=True, text=True, check=True).stdout
    parts = json.loads(q); co = zlib.compressobj(9, zlib.DEFLATED, -15); zz = co.compress(json.dumps(parts, ensure_ascii=False).encode()) + co.flush()
    cel = {}
    for it in c['inputs']:
        r = meta[c['code']]['inputs'][it['v']]; cel['in_' + it['v']] = f'D{r}'
        if it.get('units'): cel[json.dumps({'u': it['v']}, separators=(',', ':'))] = f'E{r}'
    o[c['code']] = {'z': base64.b64encode(zz).decode(), 'm': {}, 'h': 'xl/worksheets/sheet1.xml', 'c': cel, 'f': os.path.basename(f)[:-5]}
    dst = f"{LIB}/22_Industria_2026/Excel/{c['file']}"; os.makedirs(os.path.dirname(dst), exist_ok=True)
    with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as w:
        for n in z.namelist(): w.writestr(n, parts[n] if n in parts else z.read(n))
json.dump(o, open(XL + '/l22.json', 'w'), ensure_ascii=False, separators=(',', ':'))
shutil.copy(f'{OUT}/{NOM}/00_INDICE_GENERAL.xlsx', f'{LIB}/22_Industria_2026/Excel/'); print(len(o), 'calculadoras integradas;', len(D['calcs']), 'en total')
