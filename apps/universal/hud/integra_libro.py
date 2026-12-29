"""Suma un libro nuevo a la app: lector (texto, índice, láminas y portada), página de calculadoras y plantillas Excel. Se puede repetir.
Uso: integra_libro.py <app> <libros/NN.json>
config: {id, n, k, archivo, t (título), s (subtítulo), a (área), corto, pdf, html, excel (carpeta), claves {codigo: resultado principal}}"""
import sys, os, re, json, io, subprocess, tempfile, pymupdf
from PIL import Image
W, CF = sys.argv[1:3]; C = json.load(open(CF, encoding='utf8')); AQ = os.path.dirname(os.path.abspath(__file__)); PER, w, h = 16, 760, 984; b = C['id']
exec(re.search(r'def parrafos.*?return out', open(AQ + '/../tools/libros.py', encoding='utf8').read(), re.S)[0])
lee = lambda f: open(f, encoding='utf8').read(); J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
def pon(f, s): open(f, 'w', encoding='utf8').write(s)
T = subprocess.run(['pdftotext', C['pdf'], '-'], capture_output=True, text=True).stdout.split('\f')[:-1]; d = pymupdf.open(C['pdf']); assert len(T) == len(d)
toc = [[l - 1, re.sub(r'\s+', ' ', t.replace('\xad', '')).strip(), p] for l, t, p in d.get_toc()]
pon(f'{W}/lib/{b}.js', f'window.__LIB&&window.__LIB("{b}",' + J({'toc': toc, 'pages': [parrafos(x) for x in T]}) + ');\n')
def pag(x, W_, H_): r = d[x].rect; pm = d[x].get_pixmap(matrix=pymupdf.Matrix(W_ / r.width, W_ / r.width), alpha=False); g = Image.open(io.BytesIO(pm.tobytes('ppm'))); return g if g.size == (W_, H_) else g.resize((W_, H_), Image.LANCZOS)
import glob
for f in glob.glob(f'{W}/pg/{b}_*.webp'): os.remove(f)
for s in range(0, len(d), PER):
    im = Image.new('RGB', (w, h * PER), 'white')
    for x in range(s, min(len(d), s + PER)): im.paste(pag(x, w, h), (0, (x - s) * h))
    im.save(f'{W}/pg/{b}_{s // PER:03d}.webp', 'WEBP', quality=48, method=4)
pag(0, 360, 466).save(f'{W}/cv/{b}.webp', 'WEBP', quality=72, method=6)
f = W + '/datos.js'; F = lee(f); i = F.index('{'); D, e = json.JSONDecoder().raw_decode(F[i:]); L = [x for x in D['libros'] if x['id'] != b]
pos = next((j for j, x in enumerate(L) if x['id'][0] != 'b' or (x['n'].isdigit() and int(x['n']) > int(C['n']))), len(L)); L.insert(pos, {'id': b, 'n': C['n'], 't': C['t'], 's': C['s'], 'c': C['k'], 'a': C['a'], 'np': len(d), 'w': w, 'h': h, 'per': PER}); D['libros'] = L
pon(f, F[:i] + J(D) + F[i + e:])
f = W + '/datos_mas.js'; F = lee(f); i = F.index('{'); M, e = json.JSONDecoder().raw_decode(F[i:]); G = {}
for r in M['toc']: G.setdefault(r[0], []).append(r)
G[b] = [[b] + t for t in toc]; M['toc'] = [r for x in D['libros'] for r in G.get(x['id'], [])]; pon(f, F[:i] + J(M) + F[i + e:])
# página del libro donde está la teoría de cada calculadora: «Cap. 13 · §13.2» es el segundo apartado del capítulo 13
ini = next(j for j, t in enumerate(toc) if t[1].lower().startswith(('contenido', 'índice general'))) + 1; cap = []
for l, t, p in toc[ini:]:
    # con partes sin número en el primer nivel (Libro 25), los capítulos están un nivel más abajo
    if C.get('nivel_cap') and l < 1 and re.match('apéndice', t, re.I): break
    l -= C.get('nivel_cap', 0)
    if l == 0 and not re.match(r'(parte|apéndice|referencias|glosario)\b', t, re.I): cap.append([p, []])
    elif l == 1 and cap: cap[-1][1].append(p)
s = lee(C['html']); i = s.index('var DATA = ') + 11; A = json.JSONDecoder().raw_decode(s[i:])[0]; teo, fal = {}, []
for c in A['calcs']:
    m = re.search(r'(\d+)\.(\d+)', c['sec']); m1 = re.search(r'[Cc]ap\D{0,8}(\d+)', c['sec']); p = None
    try: p = cap[int(m[1]) - 1][1][int(m[2]) - 1] if m else cap[int(m1[1]) - 1][0]
    except (IndexError, TypeError): pass
    en = [j + 1 for j, x in enumerate(T) if c['code'] in x]
    if not p: p = next((q for q in en if q >= cap[0][0]), 1); fal.append(c['code'])
    teo[c['code']] = [b, p]
    if not any(abs(q - p) <= 3 for q in en): fal.append(c['code'] + '?')
for c in A['calcs']:
    if not any(x['l'].startswith(C['claves'].get(c['code'], '\0')) for x in (c['calc'] if 'calc' in c else [y for y in c['lay'] if y['k'] == 'out']) if x.get('res') or 'calc' not in c): raise SystemExit('clave ' + c['code'])
f = AQ + '/claves.js'; F = re.sub(r"\n  %s:\{.*" % C['k'], '', lee(f)); j = F.rindex('\n}; if (typeof'); F = F[:j].rstrip(',') + ',\n  ' + C['k'] + ':{' + ', '.join(f"'{x}':'{y}'" for x, y in C['claves'].items()) + '}' + F[j:]; pon(f, F)
cfg = {k: C[k] for k in ('k', 'archivo', 'claves')} | {'nombre': C['corto'], 'area': C['a'], 'datos': C['html'], 'excel': C['excel'], 'antes': 'titan', 'teo': teo, 'titulo': C['t'], 'base_motor': '/home/user/l17.html', 'sup_id': os.path.basename(C['html'])[:-5]}
t = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf8'); json.dump(cfg, t); t.close()
print(b, len(d), 'páginas', len(toc), 'índice; capítulos', len(cap), '; teoría por revisar', fal); sys.exit(subprocess.run([sys.executable, AQ + '/agrega_pagina.py', W, t.name]).returncode)
