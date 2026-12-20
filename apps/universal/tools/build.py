# Arma la app universal en dist/: index.html + datos.js + calculadoras + libros (texto e imágenes de página)
import json, os, re, shutil, glob
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S, D = f'{R}/src', f'{R}/dist'

# Libros: id, número, título, subtítulo, página(s) de calculadoras, área
LIBROS = [
 ('b01','1','Solucionario del ingeniero industrial','Administración, planilla, impuestos, costos, finanzas, producción y más: la carrera completa resuelta','l01','fin'),
 ('b02','2','Física e ingeniería aplicada','Matemáticas, mecánica, fluidos, calor, circuitos, campos y óptica con aplicaciones de planta','l02','fis'),
 ('b03','3','Energía eléctrica industrial','Tarifas, conductores, tableros, tierra, transformadores, motores, respaldo y solar · Guatemala','l03','ene'),
 ('b04','4','Diseño de plantas industriales','Localización, distribución, naves, servicios y la calculadora universal U-00','l04','pla'),
 ('b05','5','Pozos mecánicos y artesanales','Demanda, hidrogeología, perforación, bombas, equipamiento y mantenimiento · Guatemala','l05','ene'),
 ('b06','6','Variadores, tableros y PLC para bombeo','Programación de variadores por marca, tableros de control y PLC','l06','ene'),
 ('b06g','6-G','Guías de parámetros de variadores','Parámetros paso a paso por marca y modelo','l06','ene'),
 ('b07','7','Mantenimiento industrial','Confiabilidad, preventivo, predictivo, RCM, TPM y costos de mantenimiento','l07','pla'),
 ('b08','8','Calidad y Six Sigma','Control estadístico, capacidad, DMAIC, muestreo y herramientas de calidad','l08','cal'),
 ('b09','9','Lean Manufacturing','VSM, takt, OEE, SMED, kanban, balanceo y mejora continua','l09','pro'),
 ('b10','10','Seguridad e higiene industrial','AG 229-2014, riesgos, ruido, iluminación, estrés térmico, EPP e indicadores','l10','cal'),
 ('b11','11','Logística y cadena de suministro','Pronósticos, inventarios, almacenes, transporte y redes','l11','log'),
 ('b12','12','Ingeniería económica','Valor del dinero, VAN, TIR, depreciación, reemplazo y riesgo','l12','fin'),
 ('b13','13','Investigación de operaciones y simulación','Programación lineal, redes, colas, decisiones y simulación','l13','pro'),
 ('b14','14','Analítica de datos','Excel, Power BI y Python para ingenieros industriales','l14','dat'),
 ('b15','15','Gestión de proyectos','Alcance, CPM y PERT, valor ganado, riesgos y recursos','l15','fin'),
 ('b16','16','Métodos, estudio del trabajo y ergonomía','Diagramas, tiempos, muestreo, MTM, ergonomía y balanceo','l16','pro'),
 ('b17','17','Planeación y control de la producción','Pronósticos, plan agregado, MPS, MRP, programación y capacidad','l17','pro'),
 ('b18','18','Costos industriales y contabilidad gerencial','Costeo por órdenes y procesos, ABC, estándar, punto de equilibrio · Guatemala','l18','fin'),
 ('b19','19','Comercio exterior y aduanas','Incoterms, DAI e IVA, DUCA, fletes, seguros y cartas de crédito','l19','log'),
 ('titan2','T-II','Proyecto Titán · Tomo II Producción','Producción y operaciones, tomo de consulta','titan','pro'),
 ('titan3','T-III','Proyecto Titán · Tomo III Seguridad','Seguridad e higiene industrial, tomo de consulta','titan','cal'),
 ('titanpf','T-MP','Materiales y procesos de fabricación','Proyecto Titán: materiales, procesos y manufactura','titan','pro'),
 ('ruta','R','Ruta del ingeniero industrial 2027-2040','Plan de carrera, certificaciones y metas','','dat'),
]
AREAS = [('fis','Física y ciencias base'),('ene','Energía, electricidad y bombeo'),('pla','Plantas y mantenimiento'),
         ('pro','Producción y operaciones'),('cal','Calidad y seguridad'),('log','Logística y comercio exterior'),
         ('fin','Finanzas, costos y proyectos'),('dat','Datos y carrera')]
PAGINAS_CALC = {
 'l01':('l01_ingenieria_industrial.html','Ingeniería industrial','fin'),'l02':('l02_fisica.html','Física e ingeniería','fis'),
 'l03':('l03_energia.html','Energía eléctrica','ene'),'l04':('l04_plantas.html','Plantas industriales','pla'),
 'u00':('l04_u00_planta.html','Calculadora universal de planta U-00','pla'),
 'l05':('l05_pozos.html','Pozos mecánicos','ene'),'l06':('l06_variadores.html','Variadores y PLC','ene'),
 'l07':('l07_mantenimiento.html','Mantenimiento','pla'),'l08':('l08_calidad.html','Calidad y Six Sigma','cal'),
 'l09':('l09_lean.html','Lean Manufacturing','pro'),'l10':('l10_seguridad.html','Seguridad e higiene','cal'),
 'l11':('l11_logistica.html','Logística','log'),'l12':('l12_economia.html','Ingeniería económica','fin'),
 'l13':('l13_inv_operaciones.html','Investigación de operaciones','pro'),'l14':('l14_analitica.html','Analítica de datos','dat'),
 'l15':('l15_proyectos.html','Gestión de proyectos','fin'),'l16':('l16_metodos.html','Métodos y ergonomía','pro'),
 'l17':('l17_planeacion.html','Planeación de la producción','pro'),'l18':('l18_costos.html','Costos industriales','fin'),
 'l19':('l19_comercio.html','Comercio exterior','log'),'titan':('titan.html','Suite Titán','fis'),
 'app':('app_electrico_pozos.html','App de proyectos eléctricos, pozos y variadores','ene'),
}

def t(s): return re.sub(r'\s+', ' ', str(s or '')).strip()

def main():
    if os.path.exists(D): shutil.rmtree(D)
    for d in ('calc', 'lib', 'pg', 'cv'): os.makedirs(f'{D}/{d}')
    raw = json.load(open(f'{S}/indice_raw.json'))
    pag = json.load(open(f'{S}/paginas.json'))
    calcs = []
    for k, (f, nom, ar) in PAGINAS_CALC.items():
        shutil.copy(f'{S}/calc/{f}', f'{D}/calc/{f}')
        if k in ('app', 'u00'): continue
        for c in raw[f]['calcs']:
            a = re.sub(r'^\d{2}(?=\D)', '', t(c['a']))
            k_ = t(c['k']).replace('¿Qué problema necesita resolver?', '')
            calcs.append([k, t(c['c']), t(c['n']), a, t(c['m']), t(c['p']), k_[:300], c['h']])
    calcs.append(['u00', 'U-00', 'Calculadora universal de planta industrial', 'Proyecto completo de planta', '', 'Dimensiona una planta completa a partir de sus datos: áreas, servicios, energía, agua y costos en una sola hoja.', 'planta nave bodega area servicios', ''])
    libros, toc_all = [], []
    for (bid, num, tit, sub, ck, ar) in LIBROS:
        j = json.load(open(f'{S}/libros/{bid}.json'))
        p = pag[bid]
        json_s = json.dumps({'toc': j['toc'], 'pages': j['pages']}, ensure_ascii=False, separators=(',', ':'))
        open(f'{D}/lib/{bid}.js', 'w', encoding='utf-8').write(f'window.__LIB&&window.__LIB({json.dumps(bid)},{json_s});\n')
        for f in glob.glob(f'{S}/pg/{bid}_*.webp'): shutil.copy(f, f'{D}/pg/')
        # portada: primera página de la primera lámina
        im = Image.open(f'{S}/pg/{bid}_000.webp'); cov = im.crop((0, 0, p['w'], p['h']))
        cov.thumbnail((360, 480)); cov.save(f'{D}/cv/{bid}.webp', 'WEBP', quality=70)
        libros.append({'id': bid, 'n': num, 't': tit, 's': sub, 'c': ck, 'a': ar, 'np': p['n'], 'w': p['w'], 'h': p['h'], 'per': p['per']})
        for lv, tt, pg in j['toc']:
            toc_all.append([bid, lv, t(tt), pg])
    paginas = {k: [v[0], v[1], v[2]] for k, v in PAGINAS_CALC.items()}
    # módulos de Herramientas (ver MODULOS.md): se registran por su modulo.json y se copian tal cual
    modulos = []
    for mj in sorted(glob.glob(f'{S}/mod/*/modulo.json')):
        m = json.load(open(mj, encoding='utf-8')); mid = os.path.basename(os.path.dirname(mj))
        assert m.get('id') == mid, f'modulo.json de {mid} trae id {m.get("id")}'
        assert os.path.exists(f'{S}/mod/{mid}/index.html'), f'falta mod/{mid}/index.html'
        n = sum(len(fs) for _, _, fs in os.walk(f'{S}/mod/{mid}'))
        assert n <= 10, f'mod/{mid} tiene {n} archivos (máximo 10)'
        modulos.append({k: m[k] for k in ('id', 't', 's', 'icono', 'orden', 'buscar') if k in m})
    if os.path.isdir(f'{S}/mod'): shutil.copytree(f'{S}/mod', f'{D}/mod', ignore=shutil.ignore_patterns('*.md', '.*'))
    if os.path.isdir(f'{S}/vendor'): shutil.copytree(f'{S}/vendor', f'{D}/vendor')
    datos = {'areas': AREAS, 'libros': libros, 'paginas': paginas, 'calcs': calcs, 'toc': toc_all, 'modulos': modulos}
    open(f'{D}/datos.js', 'w', encoding='utf-8').write('window.DATOS=' + json.dumps(datos, ensure_ascii=False, separators=(',', ':')) + ';\n')
    for f in ('index.html', 'informe.js', 'manifest.webmanifest', 'sw.js', 'icon.png', 'thumb.png'):
        if os.path.exists(f'{S}/{f}'): shutil.copy(f'{S}/{f}', f'{D}/{f}')
    print('modulos', [m['id'] for m in modulos])
    print('calculadoras', len(calcs), 'libros', len(libros), 'paginas', sum(l['np'] for l in libros), 'toc', len(toc_all))
    tot = sum(os.path.getsize(os.path.join(a, f)) for a, _, fs in os.walk(D) for f in fs)
    print('dist', tot // 1048576, 'MB', sum(len(fs) for _, _, fs in os.walk(D)), 'archivos')

main()
