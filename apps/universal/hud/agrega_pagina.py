"""Agrega (o reemplaza) una página de calculadoras en la app ya armada: página web, registro, palabras del buscador, tema del libro y plantillas Excel.
Uso: agrega_pagina.py <app> <config.json>
config: {k, archivo, nombre, corto, area, datos (calcs.json o página HTML con var DATA), excel (carpeta con los .xlsx), meta (meta.json del motor), antes (k de la página siguiente), teo {codigo:[libro,página]}, claves {codigo:etiqueta}, clave_id}
La capa visual se toma de calc/l22_industria.html, así todas las páginas del motor quedan iguales."""
from celdas_mx import celdas_mx
import sys, os, json, re, zipfile, zlib, base64, subprocess, glob, hashlib
W, CF = sys.argv[1:3]; C = json.load(open(CF, encoding='utf8')); AQUI = os.path.dirname(os.path.abspath(__file__)); k = C['k']
def obj(s, ini):
    i = s.index(ini) + len(ini); d, e = json.JSONDecoder().raw_decode(s[i:]); return i, i + e, d
def lee(p): return open(p, encoding='utf8').read()
def pon(p, s): open(p, 'w', encoding='utf8').write(s)
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
if C['datos'].endswith('.html'): DATA = obj(lee(C['datos']), 'var DATA = ')[2]
else: DATA = json.load(open(C['datos'], encoding='utf8')); DATA.setdefault('imgs', {})
MX = any(x.get('kind') == 'mx' for x in DATA['calcs'])
s = lee(W + '/calc/' + ('l17_planeacion.html' if MX else 'l22_industria.html')); i, j, _ = obj(s, 'var DATA = '); s = s[:i] + J(DATA).replace('</', '<\\/') + s[j:]
a = s.index('CIU_KEY=') + 8; _, e = json.JSONDecoder().raw_decode(s[a:]); s = s[:a] + J(C.get('claves', {})) + s[a + e:]
s = s.replace('Industria 2026', C['nombre']).replace('CALCULADORAS_INDUSTRIA_2026_FINAL', C.get('sup_id', 'CALCULADORAS_' + k.upper()))
if MX:
    # calculadoras de matrices: página del Libro 17 más lo que cambió el motor del libro nuevo (diferencia entre los dos motores originales)
    import difflib
    s = s.replace('Planeación y control de la producción', C['titulo']).replace('CALCULADORAS_PLANEACION_PRODUCCION_FINAL', C['sup_id'])
    col = lambda l: re.sub(r'#[0-9a-fA-F]{3,6}\b|rgba\([^)]*\)', '#', l); par = lambda t: t[t.index('<script>'):t.index('var DATA = ')].split('\n') + t[t.index('\n', t.index('var DATA = ')):t.rindex('<script id="tu-home-js">')].split('\n')
    X, Y = par(lee(C['base_motor'])), par(lee(C['datos'])); S = s.split('\n'); cS = [col(l) for l in S]; cX = [col(l) for l in X]; n9 = 0
    for op, a0, a1, b0, b1 in reversed(difflib.SequenceMatcher(None, cX, [col(l) for l in Y], autojunk=False).get_opcodes()):
        if op == 'equal' or (a1 - a0 == b1 - b0 and all(re.search(r'class="file"|class="foot"|Cómo se usa|chart-cap', l) for l in X[a0:a1])): continue
        if op == 'insert': q = [i for i, l in enumerate(cS) if l == cX[a0 - 1]]; w = [i for i in q if a0 < 2 or cS[i - 1] == cX[a0 - 2]]; assert len(w) == 1, ('ancla', cX[a0 - 1][:90], len(w)); z0 = z1 = w[0] + 1
        else: w = [i for i in range(len(cS)) if cS[i:i + a1 - a0] == cX[a0:a1]]; assert len(w) == 1, ('línea', cX[a0][:90], len(w)); z0, z1 = w[0], w[0] + a1 - a0
        S[z0:z1] = Y[b0:b1]; cS[z0:z1] = [col(l) for l in Y[b0:b1]]; n9 += 1
    s = '\n'.join(S); print('motor de matrices:', n9, 'cambios')
# lo que el motor del libro trae de más: textos libres, programas de código G y esquemas propios
if C['datos'].endswith('.html') and not MX:
    B = lee(C['datos'])
    def cam(a, b):
        global s
        assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
    if 'FIXED: function(x,n,nc)' not in s:
        cam("  FIXED: function(x,n){", "  FIXED: function(x,n,nc){"); cam("var p=t.split('.'); p[0]=p[0].replace(", "var p=t.split('.'); if(!nc) p[0]=p[0].replace(")
    if 'if (it.opt)' not in s: cam("    if (x === undefined || x === null || x === '') { missing++;", "    if (x === undefined || x === null || x === '') { if (it.opt) { v[it.v] = it.dflt || 0; return; } missing++;")
    if any(i.get('text') for c in DATA['calcs'] for i in c['inputs']) and 'it.text' not in s:
        cam("    if (x === undefined || x === null || x === '') { if (it.opt)", "    if (it.text) { v[it.v] = (x === undefined || x === null || String(x).trim() === '') ? it.def : String(x); return; }\n    if (x === undefined || x === null || x === '') { if (it.opt)")
        q0 = re.search(r"    \} else if \(it\.text\)\{\n.*\n", B)[0].replace('Ej.: ', 'Guía: '); z0 = s.index("    } else {\n", s.index("    if (it.sel || it.seltab){")); s = s[:z0] + q0 + s[z0:]
    if any(i.get('code') for c in DATA['calcs'] for i in c['calc']) and 'progHTML' not in s:
        cam("  h+=vizHTML(c);", "  h+=progHTML(c)+vizHTML(c);"); cam("  if (c.viz) drawViz(c, r);", "  drawProg(c, r); if (c.viz) drawViz(c, r);")
        cam("  c.calc.slice().sort(function(a,b){return a.o-b.o;}).forEach(function(it,i){\n", "  var prg=c.calc.filter(function(x){return x.code;}).length>=4;\n  c.calc.slice().sort(function(a,b){return a.o-b.o;}).forEach(function(it,i){ if(prg&&it.code) return;\n"); cam("(it.txt?' txt':'')+'\"><div class=\"lab\">", "(it.txt?' txt':'')+(it.code?' gc':'')+'\"><div class=\"lab\">")
        css = ''.join(l + '\n' for l in B.split('\n') if l.startswith(('.gprog{', '.rcard.gc'))); s = s.replace('</head>', '<style>' + css + '</style></head>', 1)
        i0 = B.index('// ---------- programa completo'); cam('// ---------- gráfica SVG ----------', B[i0:B.index('// ---------- gráfica SVG ----------')] + '// ---------- gráfica SVG ----------')
    if any(c.get('viz') for c in DATA['calcs']):
        i0 = B.index('// ---------- esquemas en vivo'); i1 = B.index('// ----------', i0 + 20); a = s.index('// ---------- esquema en vivo'); s = s[:a] + B[i0:i1] + s[s.index('// ----------', a + 20):]
    if 'function NUMS(' in B and 'function NUMS(' not in s and re.search(r'F\.(NORMSDIST|NORMSINV|IRR|NPV|PMT|PV|FV|NPER|RATE|AVERAGE|STDEV|LARGE|SMALL|SIGN|SUMPRODUCT)\(', J(DATA)):
        i0 = B.index('function NUMS('); fin = 'for (var _k in FIN) F[_k] = FIN[_k];'; fin = fin + '\n'; a = s.index('var DATA = '); s = s[:a] + B[i0:B.index(fin) + len(fin)] + s[a:]
    if any((c.get('chart') or {}).get('bars') for c in DATA['calcs']) and 'function drawBars' not in s:
        i0 = B.index('function drawBars('); s = s.replace('// ---------- gráfica SVG ----------', '// ---------- gráfica SVG ----------\n' + B[i0:B.index('\n}\n', i0) + 3], 1); cam("getElementById('chart'); var S=series(c,r);", "getElementById('chart'); if(c.chart.bars){ drawBars(c,r,box); return; } var S=series(c,r);")
pon(f"{W}/calc/{C['archivo']}", s)
subprocess.run(['node', AQUI + '/celeste.js', '--archivos', f"{W}/calc/{C['archivo']}"], check=True, cwd=AQUI)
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
    kw = (' '.join(x if isinstance(x, str) else x[0] for x in c.get('forms') or []) + ' ' + ' '.join(x['l'] for x in (c.get('inputs') or [y for y in c.get('lay', []) if y['k'] == 'in']) if x.get('l')))[:300]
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
    R = {} if MX else celdas(c, pa); num = [] if MX else [R[i['v']] for i in c['inputs'] if i.get('sel') and any(re.fullmatch(r'[\d.]+', str(x)) for x in i['sel'])]
    for r in num:
        # lista con opciones numéricas: Excel guarda un número al elegir o escribir; la búsqueda acepta número o texto
        h = 'xl/worksheets/sheet1.xml'; pa[h], k9 = re.subn(rf'IFERROR\(MATCH\(D{r},([^,()]+),0\),""\)', rf'IFERROR(MATCH(D{r},\1,0),IFERROR(MATCH(D{r}&amp;"",\1,0),""))', pa[h]); assert k9 == 1, (c['code'], r, k9)
    q = subprocess.run(['node', AQUI + '/industria2026/limpia.js', c['code']], input=J(pa), capture_output=True, text=True, check=True).stdout
    co = zlib.compressobj(9, zlib.DEFLATED, -15); zz = co.compress(q.encode()) + co.flush(); cel = celdas_mx(c) if MX else {}
    for it in [] if MX else c['inputs']:
        cel['in_' + it['v']] = f"D{R[it['v']]}"
        if it.get('units'): cel[J({'u': it['v']})] = f"E{R[it['v']]}"
    O[c['code']] = {'z': base64.b64encode(zz).decode(), 'm': im, 'h': 'xl/worksheets/sheet1.xml', 'c': cel, 'f': os.path.basename(L[c['code']])[:-5], **({'t': [f'D{r}' for r in num]} if num else {}), **({'i': [0]} if im else {})}
pon(f'{W}/xl/{k}.js', f'(window.CIU_XLD=window.CIU_XLD||{{}})["{k}"]={J(O)};')
if IM: pon(f'{W}/xl/{k}_i0.js', f'(window.CIU_XLD=window.CIU_XLD||{{}})["{k}_i0"]={J(IM)};')
print(len(O), 'calculadoras en', k, '; total', len(D['calcs']), '; fotos', len(IM), sum(map(len, IM.values())) // 1024, 'KB')
