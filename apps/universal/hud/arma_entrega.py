"""arma_entrega.py <ENTREGA_FINAL> <app> <carpeta base con lNN/> : pone los libros nuevos (20 en adelante) en la entrega, renumera, rehace índice y LEEME.
Se puede repetir: solo agrega los libros cuya carpeta base/lNN/Excel ya exista."""
import sys, os, re, json, glob, shutil, subprocess, unicodedata, pymupdf
R, APP, B = sys.argv[1:4]; R = R.rstrip('/') + '/'; L = R + '01_LIBROS/'; AQ = os.path.dirname(os.path.abspath(__file__))
MUEVE = {'26_Proyecto_Titan': '28_Proyecto_Titan', '27_Ruta_de_carrera': '29_Ruta_de_carrera', '28_Industria_2026': '30_Industria_2026'}
for a, b in MUEVE.items():
    if os.path.isdir(L + a): shutil.move(L + a, L + b)
N = {20: ('Sostenibilidad', 'Libro-20-Sostenibilidad-e-ISO-14001', 'Calculadoras-Sostenibilidad', 'Sostenibilidad e ISO 14001:2026', 'Huella de carbono, ciclo de vida, economía circular, agua, hidrógeno verde, edificios y reglas de la Unión Europea', '❧'),
     21: ('Industria_40', 'Libro-21-Industria-4-0-y-Ciberseguridad', 'Calculadoras-Industria-4-0', 'Industria 4.0 y ciberseguridad', 'Sensores, redes industriales, OPC UA, MQTT, MES, gemelo digital, inteligencia artificial e IEC 62443', '⌬'),
     22: ('Diseno_Manufactura', 'Libro-22-Diseno-de-Producto-y-Manufactura', 'Calculadoras-Diseno-y-Manufactura', 'Diseño de producto y manufactura', 'Diseño, tolerancias, procesos de manufactura y costos de fabricación', '⚒'),
     23: ('Procesos_e_Inocuidad', 'Libro-23-Seguridad-de-Procesos-e-Inocuidad', 'Calculadoras-Procesos-e-Inocuidad', 'Seguridad de procesos e inocuidad alimentaria', 'HAZOP, LOPA, SIL, inspección por riesgo, atmósferas explosivas, BPM, HACCP y cadena de frío', '⚠'),
     24: ('Liderazgo_y_Empresa', 'Libro-24-Liderazgo-Cambio-y-Emprendimiento', 'Calculadoras-Liderazgo-y-Emprendimiento', 'Liderazgo, cambio y emprendimiento', 'Equipos, gestión del cambio, negociación y creación de empresas', '⚑'),
     25: ('Decisiones_y_Sistemas', 'Libro-25-Decisiones-e-Ingenieria-de-Sistemas', 'Calculadoras-Decisiones-y-Sistemas', 'Toma de decisiones e ingeniería de sistemas', 'Decisión multicriterio, riesgo, dinámica e ingeniería de sistemas', '⌘'),
     26: ('Vapor_Aire_Refrigeracion', 'Libro-26-Vapor-Aire-Comprimido-y-Refrigeracion', 'Calculadoras-Vapor-Aire-y-Refrigeracion', 'Vapor, aire comprimido y refrigeración industrial', 'Calderas y redes de vapor, aire comprimido y refrigeración industrial', '♨'),
     27: ('Mercadeo_y_Ventas', 'Libro-27-Mercadeo-Industrial-y-Ventas-Tecnicas', 'Calculadoras-Mercadeo-y-Ventas', 'Mercadeo industrial y ventas técnicas', 'Demanda, precio por valor, licitaciones, canales, venta técnica, crédito y fuerza de ventas', '◈')}
mb = lambda p: f'{max(1, round(os.path.getsize(p) / 1e6))} MB'
C = json.loads(subprocess.check_output(['node', '-e', "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.DATOS.calcs))", os.path.abspath(APP) + '/datos.js']))
def areas(F, W, k):
    A = []; X = {c[1]: c for c in C if c[0] == k}; tot = 0
    for d in sorted(os.listdir(R + F + '/Excel')):
        if not os.path.isdir(f'{R}{F}/Excel/{d}'): continue
        T = {}
        for x in sorted(os.listdir(f'{R}{F}/Excel/{d}')):
            if not x.endswith('.xlsx'): continue
            c = X[x.split('_')[0]]; T.setdefault(c[4] or '', []).append({'code': c[1], 'name': c[2], 'xl': f'{F}/Excel/{d}/{x}', 'web': f'{F}/{W}#{c[1]}'}); ar = c[3]; tot += 1
        A.append({'name': ar, 'num': re.match(r'\d*', d)[0].lstrip('0'), 'temas': [{'name': t, 'num': '', 'calcs': v} for t, v in T.items()]})
    assert tot == len(X), (F, tot, len(X)); return A, tot
nuevos = []
for n, (f, pdf, web, t, s, ic) in N.items():
    o = f'{B}/l{n}'; F = f'01_LIBROS/{n}_{f}'
    if not os.path.isdir(o + '/Excel'): continue
    if os.path.isdir(R + F): shutil.rmtree(R + F)
    os.makedirs(R + F); shutil.copy(glob.glob(o + '/*.pdf')[0], f'{R}{F}/{pdf}.pdf'); shutil.copy(glob.glob(o + '/*.html')[0], f'{R}{F}/{web}.html'); shutil.copytree(o + '/Excel', R + F + '/Excel')
    A, q = areas(F, web + '.html', 'n22' if n == 22 else f'l{n}')
    nuevos.append(dict(key=f'n{n}', n=str(n), folder=F, title=t, sub=f'Libro {n}: {s[0].lower() + s[1:] if not s[:2].isupper() else s}', book=pdf + '.pdf', html=web + '.html', xl='Excel', idx='00_INDICE_GENERAL.xlsx', icon=ic, ncalc=q, areas=A))
subprocess.run([sys.executable, AQ + '/ajuste_celular.py'] + [h for h in glob.glob(L + '*/Calculadoras-*.html')], check=True)
p = R + '00_INDICE_GENERAL.html'; h = open(p, encoding='utf8').read(); i = h.index('const D=') + 8; D, k = json.JSONDecoder().raw_decode(h[i:]); z = h[i + k:]; a = h[:i]
t = json.dumps(D, ensure_ascii=False)
for x, y in MUEVE.items(): t = t.replace(x, y)
D = json.loads(t); P = [x for x in D['products'] if x['key'] != 'i26' and x['key'] not in {y['key'] for y in nuevos}]
i26 = next(x for x in D['products'] if x['key'] == 'i26'); i26['n'] = '30'; i26['areas'], i26['ncalc'] = areas(i26['folder'], i26['html'], 'l22')
i26['sub'] = 'Robots colaborativos, inteligencia artificial, energía y carbono, resiliencia del suministro, talento y riesgo psicosocial'
P = sorted(P + nuevos, key=lambda x: int(x['n'])); nuevos = [x for x in P if int(x['n']) > 19]; P = [x for x in P if int(x['n']) < 20]; D['products'] = P + nuevos + [i26]
for x in P + nuevos: x['pages'] = len(pymupdf.open(f"{R}{x['folder']}/{x['book']}")); x['bsize'] = mb(f"{R}{x['folder']}/{x['book']}")
for x in D['extras']: x['pages'] = len(pymupdf.open(R + x['path']))
LB = json.loads(subprocess.check_output(['node', '-e', "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.DATOS.libros))", os.path.abspath(APP) + '/datos.js']))
D['total_pages'] = sum(x['np'] for x in LB); D['total_calc'] = sum(x['ncalc'] for x in D['products']); ntit = sum(1 for c in C if c[0] == 'titan'); T = len(C); nl = len(LB); lib = len(P) + len(nuevos)
print('calculadoras', T, 'índice', D['total_calc'], 'titán', ntit, 'páginas', D['total_pages'], 'libros y tomos', nl, 'libros', lib)
D['ini'][0][1][:] = [x for x in D['ini'][0][1] if 'simuladores.html' not in x[0]]; D['ini'][0][1].insert(1, ['02_APPS/APP_UNIVERSAL/simuladores.html', '◉', 'Simuladores interactivos', 'Mueva los datos sobre el dibujo y vea el resultado al instante'])
mil = lambda v: f'{v:,}'.replace(',', ' ')
LET = {19: 'diecinueve', 20: 'veinte', 21: 'veintiún', 22: 'veintidós', 23: 'veintitrés', 24: 'veinticuatro', 25: 'veinticinco', 26: 'veintiséis', 27: 'veintisiete'}
def r(x, y, src):
    q, m = re.subn(x, y, src, count=1); assert m, x; return q
a = r(r'<b>[\d ]+</b><span>calculadoras Excel', f'<b>{mil(T)}</b><span>calculadoras Excel', a); a = r(r'<b>\d+</b><span>libros, guías', f'<b>{nl}</b><span>libros, guías', a); a = r(r'<b>[\d ]+</b><span>páginas', f"<b>{mil(D['total_pages'])}</b><span>páginas", a)
a = r(r'los \S+ libros con sus', f'los {LET[lib]} libros con sus', a); a = r(r'las (dos|tres) apps|las dos apps y los simuladores', 'las dos apps', a) if 'apps y los simuladores' not in a else a; a = a.replace('las dos apps,', 'las dos apps y los simuladores,', 1) if 'apps y los simuladores' not in a else a
a = r(r'<div class="num">\d+</div><div><h2>Proyecto Titán', '<div class="num">28</div><div><h2>Proyecto Titán', a); a = re.sub(r'Descomprime las \S+ partes', 'Descomprime las seis partes', a)
open(p, 'w', encoding='utf8').write(a + json.dumps(D, ensure_ascii=False).replace('</', '<\\/') + z)
asc = lambda x: unicodedata.normalize('NFD', x).encode('ascii', 'ignore').decode(); nn = [x['n'] for x in nuevos]
w = ['ENTREGA FINAL UNIFICADA - INGENIERIA INDUSTRIAL (actualizada el 29 de diciembre de 2026)', 'Desarrollado por el Ing. Industrial Lesther Carrera', '', 'DESDE EL CELULAR', 'No hace falta descargar nada: abra las apps con su cuenta de Claude.',
 'App universal:', '   https://claude.ai/artifact/K1VCKJffkUoexXuv3bhd7u', 'Simuladores interactivos:', '   https://claude.ai/artifact/Faa47R8VGi4i3DNMM4Sf5z', 'App electrica, pozos y variadores:', '   https://claude.ai/artifact/1ZwLB5jmThnKaeQW9Twg1y', '', 'EN LA COMPUTADORA',
 '1. Descargue las seis partes y descomprimalas en la MISMA carpeta corta (por ejemplo C:\\Ing).', '   Todas crean la carpeta ENTREGA_FINAL y se completan entre si. No abra archivos desde dentro del zip.', '2. Abra ENTREGA_FINAL/00_INDICE_GENERAL.html: desde ahi llega a todo, con buscador y sin internet.',
 '3. Al abrir un Excel pulse "Habilitar edicion" para que calcule. Las hojas no estan bloqueadas: puede corregirlas.', '4. Escriba en la hoja "Panel" (celdas celestes). La hoja "Junta directiva" se llena sola y sale lista para imprimir.', '',
 'QUE TRAE CADA PARTE', 'PARTE 1  Libros 15 a 19, Industria 2026, herramientas, app electrica, prompt maestro y auditoria', 'PARTE 2  Libros 1 a 5', 'PARTE 3  Libros 6 y 7, manuales de variadores, Proyecto Titan y ruta de carrera', 'PARTE 4  Libros 8 a 14', 'PARTE 5  App universal y simuladores para usar sin internet en computadora',
 'PARTE 6  Libros nuevos: ' + ', '.join(nn), 'El indice y este LEEME vienen en todas. Los enlaces funcionan segun las partes que haya descomprimido.', '', 'CARPETAS', '01_LIBROS   Del 01 al 27, el numero de la carpeta es el numero del libro']
for x in P + nuevos: w.append(f"   {x['folder'].split('/')[1]:<30} {asc(x['title'])} ({x['pages']} p.) + {x['ncalc']} calculadoras")
w += [f'   28_Proyecto_Titan              Tomos II y III, procesos de fabricacion y Suite Titan ({ntit} calculadoras)', '   29_Ruta_de_carrera             Ruta del ingeniero industrial 2027-2040', f"   30_Industria_2026              {i26['ncalc']} calculadoras: robots, inteligencia artificial, energia, carbono, suministro, riesgo psicosocial",
 '   En cada libro: el PDF, la pagina Calculadoras-*.html y la carpeta Excel con 00_INDICE_GENERAL.xlsx', '02_APPS     App universal, simuladores y app electrica, pozos y variadores', '03_HERRAMIENTAS   Guias de bolsillo, plantillas, tablero de planta, ejercicios y certificaciones', '04_PROMPT_MAESTRO   Prompt para otro proyecto y kit de formulas', '05_AUDITORIA   Informe final: que se corrigio, que se comprobo y que no', '',
 f"TOTAL: {mil(T)} calculadoras, {nl} libros, guias y tomos, {mil(D['total_pages'])} paginas.", '', 'QUE CAMBIO EL 29 DE DICIEMBRE DE 2026',
 '- Salarios minimos, deduccion del ISR y limite de pequeno contribuyente de 2027 en la app, los simuladores, los Excel y los libros.', '- Libros afectados con un anexo "Actualizacion 2027" que trae los ejemplos recalculados y las normas que cambiaron.', '- App: panel de parametros, Mis proyectos, rutas guiadas, normas que cambiaron, letra mas grande en celular y modo noche en los libros.', f"- {i26['ncalc'] - 15} calculadoras nuevas en Industria 2026 y los libros {', '.join(nn)}, con sus Excel y simuladores.",
 '- Simuladores con optimizador, comparacion y paso a paso, y 12 sistemas nuevos (fabrica 3D, robotica, rutas, calidad, proyectos, energia).', '- Libro 26 (vapor, aire comprimido y refrigeracion) y Libro 27 (mercadeo industrial y ventas tecnicas). Proyecto Titan, ruta de carrera e Industria 2026 pasaron a las carpetas 28, 29 y 30.', '- Las paginas de calculadoras ya no cortan datos en la pantalla del celular.', '', 'IMPORTANTE', 'Los calculos de estructuras, electricidad, arco electrico, amarre de carga, pozos y seguridad de procesos son para predimensionar;', 'el diseno final lo firma un profesional. Confirme tasas y limites legales antes de pagar o declarar.', 'Esta entrega reemplaza a todas las anteriores al 29 de diciembre de 2026.']
open(R + '00_LEEME.txt', 'w').write('\r\n'.join(w) + '\r\n')
K = [x['path'] for x in D['extras'] + D['tit']] + [y[0] for _, b in D['ini'] for y in b]; H = {}; bad = []
for x in D['products']: K += [x['folder'] + '/' + y for y in (x.get('book'), x['html'], 'Excel/' + x['idx']) if y] + [m['path'] for m in x.get('more', [])] + [y for A in x['areas'] for t in A['temas'] for c in t['calcs'] for y in (c['xl'], c.get('web')) if y]
for u in K:
    f, _, c = u.partition('#')
    if not os.path.exists(R + f): bad.append(u)
    elif c:
        if f not in H: H[f] = open(R + f, encoding='utf8').read()
        c = c.split('/')[-1]
        if f'"{c}"' not in H[f] and f"'{c}'" not in H[f]: bad.append(u)
print(len(K), 'enlaces; rotos:', [u for u in bad if '02_APPS/APP_UNIVERSAL' not in u][:10]); print('ruta más larga', max(len(os.path.relpath(os.path.join(q, y), os.path.dirname(R[:-1]))) for q, _, c in os.walk(R) for y in c))
