# Genera el PDF «Ruta de certificaciones» (negro y dorado) con los mismos datos del módulo web.
# Uso: python3 tools/cert_pdf.py <salida.pdf>     (requiere weasyprint 70)
import json, math, re, sys, os, html
from weasyprint import HTML

AQUI = os.path.dirname(os.path.abspath(__file__))
MOD = os.path.join(AQUI, '../src/mod/certificaciones')
def leer_js(nombre, var):
    t = open(os.path.join(MOD, nombre), encoding='utf-8').read()
    t = re.sub(r'/\*.*?\*/', '', t, flags=re.S)
    t = t.split('window.%s' % var, 1)[1].split('=', 1)[1].strip().rstrip(';').strip()
    # objeto JS → JSON: claves sin comillas y comillas simples
    t = re.sub(r"'((?:[^'\\]|\\.)*)'", lambda m: json.dumps(m.group(1)), t)
    t = re.sub(r'([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:', r'\1"\2":', t)
    t = re.sub(r',\s*([}\]])', r'\1', t)
    return json.loads(t)
D = leer_js('datos.js', 'CERT_DATA')
IMG = json.loads(open(os.path.join(MOD, 'imgs.js'), encoding='utf-8').read().split('=', 1)[1].strip().rstrip(';'))
C = D['certs']; BY = {c['id']: c for c in C}
TC = D['tc_guia']; HS = 8
LIBRO = {'b03':'Libro 3 · Energía eléctrica industrial','b07':'Libro 7 · Mantenimiento industrial','b08':'Libro 8 · Calidad y Six Sigma','b09':'Libro 9 · Lean Manufacturing','b10':'Libro 10 · Seguridad e higiene industrial','b11':'Libro 11 · Logística y cadena de suministro','b12':'Libro 12 · Ingeniería económica','b13':'Libro 13 · Investigación de operaciones','b14':'Libro 14 · Analítica de datos','b15':'Libro 15 · Gestión de proyectos','b17':'Libro 17 · Planeación y control de la producción','b19':'Libro 19 · Comercio exterior y aduanas','ruta':'Ruta del ingeniero industrial 2027-2040'}
e = lambda t: html.escape(str(t if t is not None else ''))
us = lambda v: '' if v is None else 'US$' + format(round(v), ',')
qq = lambda v: '' if v is None else 'Q' + format(v, ',.2f')
NIV = D['niveles']

def plan(c, hs=HS):
    h = c['h']
    if not h: return []
    nW = math.ceil(h / hs); L = c['lb']; sem = [{'caps': [], 'tarea': ''} for _ in range(nW)]
    hc = h * 0.8 / len(L); ac = 0
    for l in L:
        wi = min(nW - 1, int(ac // hs)); sem[max(0, min(wi, max(0, nW - 2)))]['caps'].append(l); ac += hc
    for i, s in enumerate(sem):
        if not s['caps']: s['tarea'] = 'Simulacros cronometrados, revisión de errores y repaso de fórmulas' if i == nW - 1 else 'Ejercicios y calculadoras de los capítulos anteriores'
    if nW > 1 and sem[-1]['caps']: sem[-1]['tarea'] = 'Cierre: simulacros cronometrados y repaso'
    sem.append({'caps': [], 'tarea': 'Semana de repaso final y examen'})
    return sem

def precio_txt(c):
    if c['nm'] is None: return 'Consultar al organismo'
    if c.get('m') is not None: return '%s miembro · %s no miembro' % (us(c['m']), us(c['nm']))
    return us(c['nm'])

def ficha(c):
    sem = plan(c)
    # agrupa semanas seguidas que solo repiten la misma tarea
    grupos = []
    for i, s in enumerate(sem):
        if grupos and not s['caps'] and not grupos[-1][2]['caps'] and grupos[-1][2]['tarea'] == s['tarea']: grupos[-1][1] = i
        else: grupos.append([i, i, s])
    filas_plan = ''.join('<tr><td class="n">%s</td><td>%s%s</td></tr>' % (str(a + 1) if a == b else '%d–%d' % (a + 1, b + 1),
        '<br>'.join('%s <span class="lb">(%s, p. %d)</span>' % (e(l[2]), e(LIBRO[l[0]].split(' · ')[0]), l[1]) for l in s['caps']),
        ('<br>' if s['caps'] and s['tarea'] else '') + ('<i>%s</i>' % e(s['tarea']) if s['tarea'] else '')) for a, b, s in grupos)
    _no = ''.join('<tr><td class="n">%d</td><td>%s%s</td></tr>' % (i + 1,
        '<br>'.join('%s <span class="lb">(%s, p. %d)</span>' % (e(l[2]), e(LIBRO[l[0]].split(' · ')[0]), l[1]) for l in s['caps']),
        ('<br>' if s['caps'] and s['tarea'] else '') + ('<i>%s</i>' % e(s['tarea']) if s['tarea'] else '')) for i, s in enumerate(sem))
    q = ('≈ %s con TC %.2f' % (qq(c['nm'] * TC), TC)) if c['nm'] else ''
    return '''<section class="cert">
<div class="cab"><span class="sig">%s</span><div><h3>%s</h3><p class="org">%s · %s · %s</p></div></div>
<p class="para">%s</p>
<table class="kv">
<tr><th>Requisitos</th><td><ul>%s</ul></td></tr>
<tr><th>Examen</th><td>%s</td></tr>
<tr><th>Costo del examen</th><td><b class="oro">%s</b>%s<br><span class="mut">%s%s</span></td></tr>
<tr><th>Curso o material (guía)</th><td>%s</td></tr>
<tr><th>Horas de estudio (guía)</th><td>%s</td></tr>
<tr><th>Vigencia y renovación</th><td>%s</td></tr>
<tr><th>Fuentes</th><td class="fu">%s</td></tr>
</table>
%s
</section>''' % (e(c['s']), e(c['n']), e(c['o']), e(D['areas'][c['a']][0]), NIV[c['nv']], e(c['p']),
        ''.join('<li>%s</li>' % e(r) for r in c['r']), e(c['e']), e(precio_txt(c)),
        ' <span class="est">estimado</span>' if c.get('est') else '', e(q), (' · ' + e(c['cn'])) if c.get('cn') else '',
        us(c['cur']) if c['cur'] else 'Incluido o no necesario', ('%d h' % c['h']) if c['h'] else 'Trámite', e(c['rn']),
        '<br>'.join(('%s (%s)' % (e(f[0]), e(f[1]))) if not f[1].startswith('#') else e(f[0]) for f in c['f']),
        ('<h4>Plan de estudio a %d h por semana · %d semanas</h4><table class="pl"><tr><th>Sem.</th><th>Qué leer y practicar</th></tr>%s</table>' % (HS, len(sem), filas_plan)) if sem else '')

def perfil_html(p):
    filas, ac, usd = '', 0, 0
    for i, cid in enumerate(p['c']):
        c = BY[cid]; w = math.ceil(c['h'] / HS) + 1 if c['h'] else 1; ex = c['nm'] or 0; tot = ex + c['cur']
        filas += '<tr><td class="n">%d</td><td><b>%s</b><br><span class="mut">%s</span></td><td>%d</td><td>%d – %d</td><td>%s</td><td>%s</td><td><b>%s</b></td></tr>' % (
            i + 1, e(c['s']), e(c['o']), c['h'], ac + 1, ac + w, us(ex) + (' *' if c.get('est') else ''), us(c['cur']), us(tot))
        ac += w; usd += tot
    barras, x = '', 0
    for cid in p['c']:
        c = BY[cid]; w = math.ceil(c['h'] / HS) + 1 if c['h'] else 1
        barras += '<div class="bar" style="left:%.2f%%;width:%.2f%%"><span>%s</span></div>' % (100 * x / ac, max(1.2, 100 * w / ac), e(c['s'])); x += w
    return '''<div class="perfil"><h3>%s</h3><p class="mut">%s</p>
<table class="tb"><tr><th>#</th><th>Certificación</th><th>Horas</th><th>Semanas</th><th>Examen</th><th>Curso</th><th>Total</th></tr>%s
<tr class="tot"><td></td><td>Total de la ruta</td><td>%d</td><td>%d</td><td colspan="2">≈ %s a %d h/sem</td><td><b>%s</b><br>%s</td></tr></table>
<div class="gantt">%s</div></div>''' % (e(p['t']), e(p['d']), filas, sum(BY[c]['h'] for c in p['c']), ac, (lambda n: '%d año%s' % (n, '' if n == 1 else 's'))(math.ceil(ac / 52)), HS, us(usd), qq(usd * TC), barras)

ORDEN = ['gt', 'pm', 'cal', 'lean', 'seg', 'man', 'log', 'dat', 'ene']
INTRO = {
 'gt': 'Antes de cualquier título internacional está el requisito local: ejercer, firmar estudios y peritajes en Guatemala exige estar colegiado y activo.',
 'pm': 'El PMI es el organismo de referencia mundial en gestión de proyectos. El PMP cambió de examen el 9 de julio de 2026 y de tarifa el 6 de agosto de 2026. El CAPM es la entrada para quien aún no tiene la experiencia. El PSM I y el PMI-ACP cubren los métodos ágiles.',
 'cal': 'Hay dos caminos en Six Sigma. IASSC no pide experiencia y se presenta en línea en cualquier momento. ASQ pide experiencia comprobada y tiene ventanas de examen, y su título pesa más en las multinacionales. Esta sección también trae el CQE para ingeniería de calidad y el auditor líder ISO 9001.',
 'lean': 'La certificación Lean de SME, desarrollada con AME y el Shingo Institute, exige demostrar resultados con un portafolio además del examen. Tiene tres niveles: Bronze, Silver y Gold.',
 'seg': 'La ruta empieza por la base legal guatemalteca (AG 229-2014 y sus reformas). Sigue con la formación internacional (OSHA 30 y NEBOSH) y termina en las credenciales profesionales de la BCSP (ASP y CSP).',
 'man': 'El CMRP de SMRP es la certificación más reconocida en mantenimiento y confiabilidad y no pide estudios ni experiencia previa.',
 'log': 'ASCM (antes APICS) emite el CPIM para planeación e inventarios, el CLTD para logística y distribución y el CSCP para la cadena completa. Los precios son por examen. Para obtener el precio de miembro se necesita la membresía con «Certification Upgrade».',
 'dat': 'Power BI y el inglés son las dos habilidades de entrada que más piden las vacantes. Además, el inglés hace falta para presentar los exámenes de ASQ, ASCM y BCSP, que se dan en ese idioma.',
 'ene': 'El CEM de la AEE certifica la gestión de energía. Fuera de EE. UU. se tramita con el socio de formación local, junto con el curso.',
}

css = '''
@page{size:Letter;margin:18mm 16mm 18mm 16mm;background:#0b0b0b;
 @bottom-left{content:"Ruta de certificaciones · Centro de Ingeniería Industrial";color:#8e8572;font:8pt Inter}
 @bottom-right{content:counter(page);color:#d9b45a;font:600 8.5pt Inter}}
@page portada{margin:0;@bottom-left{content:none}@bottom-right{content:none}}
body{font:10pt/1.5 Inter,sans-serif;color:#f3ecdc}
h1,h2,h3,h4{font-family:"Inter Display",Inter,sans-serif;line-height:1.15;margin:0}
.portada{page:portada;height:279.4mm;position:relative;background:#0b0b0b center/cover;break-after:page}
.portada .velo{position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,11,11,.2),rgba(11,11,11,.55) 45%,#0b0b0b 80%)}
.portada .tx{position:absolute;left:22mm;right:22mm;bottom:30mm}
.portada .k{color:#d9b45a;font:600 10pt Inter;letter-spacing:.14em;text-transform:uppercase}
.portada h1{font-size:44pt;color:#fff;margin:6mm 0 5mm}
.portada p{font-size:13pt;color:#e2d6bb;max-width:150mm}
.portada .linea{height:1.2mm;width:40mm;background:#d9b45a;margin:8mm 0}
.portada small{color:#a99f8a;font-size:9pt}
h2.cap{font-size:24pt;color:#f0d48a;margin:0 0 4mm;break-before:page}
.apertura{height:62mm;border-radius:4mm;background:#16130d center/cover;margin-bottom:6mm;position:relative;break-before:page}
.apertura span{position:absolute;left:6mm;bottom:5mm;color:#fff;font:700 24pt "Inter Display";text-shadow:0 1mm 3mm #000}
.apertura + h2.cap{break-before:avoid}
p{margin:0 0 3mm}.mut{color:#a99f8a}.oro{color:#f0d48a}
.est{background:#3d2d0f;color:#ffd27a;border-radius:2mm;padding:.3mm 1.8mm;font-size:8pt;font-weight:600}
table{border-collapse:collapse;width:100%;margin:2mm 0 4mm}
tr{break-inside:avoid}
th,td{border-bottom:.3mm solid #2c2820;padding:1.6mm 2mm;text-align:left;vertical-align:top}
th{color:#d9b45a;font-weight:600}
.tb th{background:#1d1b17}.tb td.n,.pl td.n{color:#d9b45a;font-weight:700;width:12mm;white-space:nowrap}
.tb tr.tot td{border-top:.5mm solid #b8892b;color:#f0d48a}
.cert{break-before:page}
.cab{display:flex;gap:5mm;align-items:center;border-bottom:.6mm solid #b8892b;padding-bottom:3mm;margin-bottom:3mm}
.sig{background:#d9b45a;color:#111;font:700 13pt "Inter Display";border-radius:2.5mm;padding:2.5mm 4mm;white-space:nowrap}
.cab h3{font-size:14pt;color:#fff}.org{margin:1mm 0 0;color:#a99f8a;font-size:9pt}
.para{font-size:10.5pt;color:#e6dcc4}
.kv th{width:38mm;white-space:nowrap}.kv ul{margin:0;padding-left:4mm}.fu{font-size:8pt;color:#a99f8a;word-break:break-all}
h4{color:#f0d48a;font-size:11pt;margin:4mm 0 1mm}
.pl{font-size:9pt}.pl .lb{color:#a99f8a}.pl i{color:#a99f8a}
.caja{border:.4mm solid #4a3b1c;background:#16130d;border-radius:3mm;padding:4mm 5mm;margin:3mm 0 4mm;break-inside:avoid}
.caja .f{font:600 11pt "DejaVu Sans Mono",monospace;color:#f0d48a;margin:1mm 0}
.caja .donde{font-size:9pt;color:#d8ccb0;margin-top:2mm}.caja .donde b{color:#d9b45a}
.perfil{break-inside:avoid;margin-bottom:6mm}.perfil h3{font-size:13pt;color:#fff}
.gantt{position:relative;height:9mm;background:#141311;border-radius:2mm;margin-top:1mm}
.bar{position:absolute;top:1.5mm;height:6mm;background:#d9b45a;border-right:.6mm solid #0b0b0b;border-radius:1mm;overflow:hidden}
.bar span{font:600 6.5pt Inter;color:#111;padding-left:1mm;white-space:nowrap}
.toc a{display:flex;justify-content:space-between;color:#f3ecdc;text-decoration:none;border-bottom:.3mm solid #2c2820;padding:2.2mm 0;font-size:11pt}
.toc a::after{content:target-counter(attr(href),page);color:#d9b45a;font-weight:600}
.res td:first-child{font-weight:600}
'''

def caja(titulo, f, donde):
    return '<div class="caja"><b class="oro">%s</b><div class="f">%s</div><div class="donde"><b>Donde:</b><br>%s</div></div>' % (e(titulo), e(f), '<br>'.join(e(x) for x in donde))

cuerpo = []
cuerpo.append('<div class="portada" style="background-image:url(%s)"><div class="velo"></div><div class="tx"><div class="k">Herramientas del día a día · Centro de Ingeniería Industrial</div><h1>Ruta de certificaciones profesionales</h1><div class="linea"></div><p>Requisitos, costos 2026 y plan de estudio ligado a los libros para el ingeniero industrial en Guatemala: proyectos, Six Sigma, Lean, seguridad, mantenimiento, cadena de suministro, datos y energía.</p><small>Ing. Lesther Carrera · Datos verificados el %s</small></div></div>' % (IMG['hero'], e(D['verificado'])))

secs = [('s-uso', 'Cómo usar esta guía'), ('s-res', 'Cuadro general de certificaciones'), ('s-perf', 'Rutas por perfil'), ('s-form', 'Fórmulas para planificar la ruta')] + [('a-' + a, D['areas'][a][0]) for a in ORDEN] + [('s-fu', 'Fuentes y créditos')]
cuerpo.append('<h2 class="cap" id="toc">Contenido</h2><div class="toc">' + ''.join('<a href="#%s">%s</a>' % (i, e(t)) for i, t in secs) + '</div>')

cuerpo.append('''<h2 class="cap" id="s-uso">Cómo usar esta guía</h2>
<p>Esta guía reúne %d certificaciones útiles para un ingeniero industrial en Guatemala, agrupadas en nueve áreas. Cada ficha trae los requisitos de elegibilidad, el formato del examen, el costo en dólares y su equivalente en quetzales, la vigencia, las fuentes consultadas y un plan de estudio semana por semana con los capítulos de los libros de la biblioteca.</p>
<p>Los costos se verificaron en la web el %s. «Miembro» es la tarifa con membresía de la asociación, que se paga aparte. Las cifras marcadas <span class="est">estimado</span> no las publica el organismo como precio único, porque las fija el proveedor del curso o el país del examen; hay que confirmarlas antes de pagar.</p>
<p>Las conversiones usan el tipo de cambio guía de Q%.2f por US$1 (%s). Los planes de estudio suponen %d horas por semana. Más una semana de repaso y examen al final.</p>
<p>La misma información está en la app universal, en Herramientas → Ruta de certificaciones. Ahí se ajustan las horas, el tipo de cambio y el presupuesto. La app calcula las fechas y el costo total, verifica presupuesto, plazo y carga de estudio con semáforos, abre cada capítulo del libro y lleva el avance y la vigencia de cada certificación.</p>''' % (len(C), e(D['verificado']), TC, e(D['tc_fuente']), HS))

filas = ''
for a in ORDEN:
    for c in [x for x in C if x['a'] == a]:
        filas += '<tr><td><b>%s</b></td><td>%s</td><td>%s</td><td>%s%s</td><td>%s</td><td>%s</td></tr>' % (e(c['s']), e(c['o']), NIV[c['nv']], e(precio_txt(c)), ' *' if c.get('est') else '', ('%d h' % c['h']) if c['h'] else '—', e(c['rn']))
cuerpo.append('<h2 class="cap" id="s-res">Cuadro general de certificaciones</h2><table class="tb" style="font-size:8.3pt"><tr><th>Sigla</th><th>Organismo</th><th>Nivel</th><th>Examen (US$)</th><th>Horas</th><th>Vigencia</th></tr>%s</table><p class="mut">* Costo estimado: confirmar con el organismo o el proveedor antes de pagar.</p>' % filas)

cuerpo.append('<h2 class="cap" id="s-perf">Rutas por perfil</h2><p>Seis secuencias recomendadas según el área en que quiera crecer. Están calculadas con tarifa de no miembro, el curso guía de cada certificación, %d h de estudio por semana y Q%.2f por US$1. La barra muestra el orden y la duración relativa de cada certificación.</p>' % (HS, TC) + ''.join(perfil_html(p) for p in D['perfiles']))

cuerpo.append('<h2 class="cap" id="s-form">Fórmulas para planificar la ruta</h2><p>Son las mismas fórmulas que usa la app para calcular fechas y costos.</p>' +
  caja('Semanas de preparación de una certificación', 'wᵢ = ⌈hᵢ ÷ hs⌉ + 1', ['wᵢ: semanas de la certificación i (semanas)', 'hᵢ: horas de estudio de la certificación i (h)', 'hs: horas de estudio por semana (h/semana)', '+1: semana de repaso final y examen', '⌈ ⌉: redondeo hacia arriba']) +
  caja('Semanas de toda la ruta', 'S = Σ wᵢ', ['S: duración total de la ruta (semanas)', 'wᵢ: semanas de cada certificación (semanas)']) +
  caja('Fecha aproximada del último examen', 'F = Inicio + 7·S − 3 días', ['F: fecha del último examen', 'Inicio: fecha en que empieza a estudiar', 'S: duración total (semanas)', '−3 días: el examen se agenda a mitad de la última semana']) +
  caja('Costo de la ruta en dólares', 'C$ = Σ (Eᵢ + Kᵢ) + M·A', ['C$: costo total (US$)', 'Eᵢ: tarifa del examen i, miembro o no miembro (US$)', 'Kᵢ: curso o material de preparación i (US$)', 'M: costo de membresías por año (US$/año)', 'A: años de la ruta = ⌈S ÷ 52⌉ (años)']) +
  caja('Costo en quetzales y saldo del presupuesto', 'CQ = C$ × TC        SP = P − CQ', ['CQ: costo total (Q)', 'TC: tipo de cambio (Q por US$1)', 'SP: saldo del presupuesto (Q)', 'P: presupuesto disponible (Q)']) +
  caja('Avance de estudio', 'Avance = he ÷ h × 100', ['Avance: porcentaje estudiado (%)', 'he: horas ya estudiadas (h)', 'h: horas del plan (h)']) +
  '<h4>Criterios de verificación (semáforos de la app)</h4><table class="tb res"><tr><th>Verificación</th><th>Cumple si</th></tr><tr><td>Presupuesto</td><td>P ≥ CQ</td></tr><tr><td>Plazo</td><td>F ≤ fecha meta</td></tr><tr><td>Carga de estudio</td><td>hs ≤ 10 h/semana trabajando a tiempo completo (alerta hasta 15 h)</td></tr><tr><td>Elegibilidad</td><td>Todos los requisitos de cada certificación confirmados</td></tr><tr><td>Vigencia</td><td>Fecha actual &lt; fecha de aprobación + años de vigencia (alerta 90 días antes)</td></tr></table>')

for a in ORDEN:
    L = [x for x in C if x['a'] == a]
    cuerpo.append('<div class="apertura" style="background-image:url(%s)"><span>%s</span></div><h2 class="cap" id="a-%s" style="break-before:avoid">%s</h2><p>%s</p>' % (IMG.get(D['areas'][a][1], IMG['hero']), e(D['areas'][a][0]), a, e(D['areas'][a][0]), e(INTRO[a])) +
                  '<table class="tb"><tr><th>Sigla</th><th>Para qué sirve</th><th>Nivel</th></tr>' + ''.join('<tr><td><b>%s</b></td><td>%s</td><td>%s</td></tr>' % (e(c['s']), e(c['p']), NIV[c['nv']]) for c in L) + '</table>')
    cuerpo += [ficha(c) for c in L]

fu = {}
for c in C:
    for f in c['f']:
        if not f[1].startswith('#'): fu[f[1]] = f[0]
cuerpo.append('<h2 class="cap" id="s-fu">Fuentes y créditos</h2><p>Requisitos y costos consultados el %s en estas páginas:</p><table class="tb" style="font-size:8pt">%s</table><p>Tipo de cambio: %s.</p><p>Fotografías: Wikimedia Commons, con licencias libres, según los créditos de los Libros 7 a 15 de la biblioteca.</p><p class="mut">Los organismos pueden cambiar sus tarifas y requisitos sin aviso. Antes de pagar, confirme el costo vigente en la página oficial.</p>' % (
    e(D['verificado']), ''.join('<tr><td>%s</td><td style="word-break:break-all">%s</td></tr>' % (e(t), e(u)) for u, t in fu.items()), e(D['tc_fuente'])))

doc = '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Ruta de certificaciones profesionales</title><style>%s</style></head><body>%s</body></html>' % (css, ''.join(cuerpo))
salida = sys.argv[1] if len(sys.argv) > 1 else 'RUTA_DE_CERTIFICACIONES.pdf'
HTML(string=doc).write_pdf(salida)
print('PDF:', salida)
