"""Agrega (o reemplaza) una página de calculadoras en la app ya armada: página web, registro, palabras del buscador, tema del libro y plantillas Excel.
Uso: agrega_pagina.py <app> <config.json>
config: {k, archivo, nombre, corto, area, datos (calcs.json o página HTML con var DATA), excel (carpeta con los .xlsx), meta (meta.json del motor), antes (k de la página siguiente), teo {codigo:[libro,página]}, claves {codigo:etiqueta}, clave_id}
La capa visual se toma de calc/l22_industria.html, así todas las páginas del motor quedan iguales."""
import sys, os, json, re, zipfile, zlib, base64, subprocess, glob, hashlib
W, CF = sys.argv[1:3]; C = json.load(open(CF, encoding='utf8')); AQUI = os.path.dirname(os.path.abspath(__file__)); k = C['k']
def obj(s, ini):
    i = s.index(ini) + len(ini); d, e = json.JSONDecoder().raw_decode(s[i:]); return i, i + e, d
def lee(p): return open(p, encoding='utf8').read()
def pon(p, s): open(p, 'w', encoding='utf8').write(s)
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
if C['datos'].endswith('.html'): DATA = obj(lee(C['datos']), 'var DATA = ')[2]
else: DATA = json.load(open(C['datos'], encoding='utf8')); DATA.setdefault('imgs', {})
s = lee(W + '/calc/l22_industria.html'); i, j, _ = obj(s, 'var DATA = '); s = s[:i] + J(DATA).replace('</', '<\\/') + s[j:]
a = s.index('CIU_KEY=') + 8; _, e = json.JSONDecoder().raw_decode(s[a:]); s = s[:a] + J(C.get('claves', {})) + s[a + e:]
s = s.replace('Industria 2026', C['nombre']).replace('CALCULADORAS_INDUSTRIA_2026_FINAL', C.get('sup_id', 'CALCULADORAS_' + k.upper()))
pon(f"{W}/calc/{C['archivo']}", s)
# registro
f = W + '/datos.js'; t = lee(f); i, j, D = obj(t, 'window.DATOS='); cola = t[j:]
m = W + '/datos_mas.js'; u = lee(m); mi, mj, M = obj(u, 'CIU_MAS('); teo = D.get('teo')
ti = None
if teo is None and 'window.DATOS.teo=' in cola: ti, tj, teo = obj(cola, 'window.DATOS.teo=')
assert len(teo) == len(D['calcs']) == len(M['kw']), (len(teo), len(D['calcs']), len(M['kw']))
F = [(c, w, q) for c, w, q in zip(D['calcs'], M['kw'], teo) if c[0] != k]; viejo = {c[1]: q for c, w, q in zip(D['calcs'], M['kw'], teo) if c[0] == k}
antes = C.get('antes', 'titan'); pos = next(n for n, x in enumerate(F) if x[0][0] == antes)
T = C.get('teo', {}); nv = []
for c in DATA['calcs']:
    kw = (' '.join(c.get('forms') or []) + ' ' + ' '.join(x['l'] for x in c['inputs'] if x.get('l')))[:300]
    nv.append(([k, c['code'], c['name'], c['area_t'], c['tema_t'], c['para'][:220], '', '#' + c['code']], kw, T.get(c['code']) or viejo.get(c['code'])))
F[pos:pos] = nv; D['calcs'] = [x[0] for x in F]; M['kw'] = [x[1] for x in F]; teo = [x[2] for x in F]
P = {}
for q, v in D['paginas'].items():
    if q == k: continue
    if q == antes: P[k] = [C['archivo'], C['nombre'], C['area']]
    P[q] = v
D['paginas'] = P
if ti is not None: cola = cola[:ti] + J(teo) + cola[tj:]
else: D['teo'] = teo
pon(f, t[:i] + J(D) + cola); pon(m, u[:mi] + J(M) + u[mj:])
# Excel
O, IM = {}, {}; L = {os.path.basename(x).split('_')[0]: x for x in glob.glob(C['excel'] + '/**/*.xlsx', recursive=True) if not os.path.basename(x).startswith('00_')}; ME = json.load(open(C['meta'], encoding='utf8')) if C.get('meta') else {}
def reduce(d):
    # fotos pesadas: misma imagen a 900 px como máximo, para que el Excel que arma la app pese poco
    if len(d) < 110000: return d
    import io; from PIL import Image
    g = Image.open(io.BytesIO(d)); f = g.format; g.thumbnail((900, 900), Image.LANCZOS); o = io.BytesIO()
    if f == 'JPEG': g.convert('RGB').save(o, 'JPEG', quality=80, optimize=True)
    else: g.save(o, f, optimize=True)
    return o.getvalue() if o.tell() < len(d) else d
def celdas(c, partes):
    if c['code'] in ME: return {v: r for v, r in ME[c['code']]['inputs'].items()}
    # sin meta.json: las filas se ubican por el rótulo de la columna B, en orden
    import openpyxl
    ws = openpyxl.load_workbook(L[c['code']]).worksheets[0]; R, u = {}, 0
    for i in c['inputs']:
        q = [r for r in range(u + 1, ws.max_row + 1) if str(ws.cell(r, 2).value or '').strip() == i['l'].strip() and str(ws.cell(r, 9).value or '')[:1] == '=']
        if not q: raise SystemExit(f"{c['code']}: no está la fila de «{i['l']}»")
        R[i['v']] = u = q[0]
    return R
for c in DATA['calcs']:
    z = zipfile.ZipFile(L[c['code']]); pa = {n: z.read(n).decode('utf8') for n in z.namelist() if n.endswith(('.xml', '.rels', '.vml'))}; im = {}
    for n in z.namelist():
        if '/media/' in n: d = reduce(z.read(n)); h = hashlib.sha1(d).hexdigest()[:12]; im[n] = h; IM[h] = base64.b64encode(d).decode()
    q = subprocess.run(['node', AQUI + '/industria2026/limpia.js', c['code']], input=J(pa), capture_output=True, text=True, check=True).stdout
    co = zlib.compressobj(9, zlib.DEFLATED, -15); zz = co.compress(q.encode()) + co.flush(); cel = {}; R = celdas(c, pa)
    for it in c['inputs']:
        cel['in_' + it['v']] = f"D{R[it['v']]}"
        if it.get('units'): cel[J({'u': it['v']})] = f"E{R[it['v']]}"
    O[c['code']] = {'z': base64.b64encode(zz).decode(), 'm': im, 'h': 'xl/worksheets/sheet1.xml', 'c': cel, 'f': os.path.basename(L[c['code']])[:-5], **({'i': [0]} if im else {})}
pon(f'{W}/xl/{k}.js', f'(window.CIU_XLD=window.CIU_XLD||{{}})["{k}"]={J(O)};')
if IM: pon(f'{W}/xl/{k}_i0.js', f'(window.CIU_XLD=window.CIU_XLD||{{}})["{k}_i0"]={J(IM)};')
print(len(O), 'calculadoras en', k, '; total', len(D['calcs']), '; fotos', len(IM), sum(map(len, IM.values())) // 1024, 'KB')
