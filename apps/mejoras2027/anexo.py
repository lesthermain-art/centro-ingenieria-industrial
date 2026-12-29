"""Anexo «Actualización 2027» al final de cada libro afectado. Uso: anexo.py <carpeta con NN.pdf> <carpeta de salida>
Los ejemplos resueltos conservan sus valores de 2026; el anexo da la versión 2027 de los que dependen del salario mínimo o del ISR."""
import sys, os, json, subprocess, pymupdf
IN, OUT = sys.argv[1:3]
TIT = {1:'Ingeniería industrial',8:'Calidad y Six Sigma',9:'Lean Manufacturing',10:'Seguridad e higiene industrial',11:'Logística y cadena de suministro',12:'Ingeniería económica',13:'Investigación de operaciones',14:'Analítica de datos',15:'Gestión de proyectos de ingeniería',16:'Métodos, tiempos y ergonomía',17:'Planeación y control de la producción',18:'Costos industriales y contabilidad gerencial',19:'Comercio exterior y aduanas'}
LEGAL = [1,9,10,11,12,13,14,15,16,17,18,19]
ISR = [1,12,14,18]
EJ = {
 9:[('L-03 · Costo anual por trabajador (40 operarios, 45 min perdidos)','Q 69 786.31','Q 75 129.18'),('L-03 · Costo de la hora','Q 32.31','Q 34.78'),('L-03 · Desperdicio anual','Q 279 145.25','Q 300 516.71')],
 10:[('G-04 · Multa mínima por falta, 8 × salario mínimo','Q 32 018.24','Q 34 579.68'),('G-04 · Multa máxima por falta, 16 × salario mínimo','Q 64 036.48','Q 69 159.36')],
 11:[('Costo mensual de un trabajador con salario mínimo','Q 5 982.29','Q 6 440.87'),('Costo por hora','Q 34.78','Q 37.45')],
 12:[('Costo mensual de un trabajador con salario mínimo','Q 5 982.29','Q 6 440.87'),('Costo por hora','Q 34.78','Q 37.45')],
 14:[('K-04 · Costo mensual por trabajador','Q 5 982','Q 6 440.63'),('K-04 · Costo de la hora','—','Q 33.77'),('K-04 · Mano de obra del período','—','Q 97 943.47')],
 15:[('PU-01 · Costo de la jornada','Q 249.23','Q 268.32'),('PU-01 · Factor de prestaciones','1.894','1.888'),('PU-01 · Costo de la hora','Q 31.15','Q 33.54')],
 16:[('MO-01 · Costo anual del trabajador','Q 73 385','Q 78 728'),('MO-02 · Hora extra','Q 25.01','Q 27.02'),('MO-02 · Pago semanal de horas extra','Q 250.14','Q 270.15')],
 17:[('TP-02 · Costo mensual por persona','Q 5 982.47','Q 6 441.06')],
 18:[('L-01 · Costo mensual del trabajador','Q 6 282.29','Q 6 740.87'),('L-01 · Costo de la hora efectiva','Q 37.51','Q 40.25'),('L-02 · Costo de la cuadrilla','Q 18 262.94','Q 19 723.97'),('L-03 · ISR anual, salario de Q 12 500','Q 5 118.08','Q 4 925.80'),('L-03 · Retención mensual','Q 426.51','Q 410.48')]}
N9 = ('ISO 9001:2026','Publicada en septiembre de 2026. Reemplaza a ISO 9001:2015.','Los certificados de 2015 pasan a la edición nueva a más tardar en septiembre de 2029.')
N14 = ('ISO 14001:2026','Publicada en abril de 2026. Reemplaza a ISO 14001:2015.','Transición de tres años, hasta la primavera de 2029.')
N45 = ('ISO 45001','Sigue vigente la edición de 2018 con su enmienda 1:2024.','La revisión se espera para mediados de 2027, con una transición de tres años.')
EUD = ('Reglamento UE de productos libres de deforestación (EUDR)','Incluye el café y el cacao que se venden en la Unión Europea.','Rige desde el 30 de diciembre de 2026 para operadores grandes y medianos, y desde el 30 de junio de 2027 para micro y pequeños. Pide geolocalización de la parcela.')
R164 = ('Acuerdo Gubernativo 164-2021, residuos y desechos sólidos comunes','La Corte de Constitucionalidad lo declaró inconstitucional en agosto de 2025.','Ya no rige y no sirve como base legal. El Libro 20 explica qué aplicar a los residuos.')
NOR = {1:[N9,N14,N45,R164],8:[N9,N14,N45],9:[N9,N14],10:[N45,N9,N14],11:[N9,EUD],15:[N9],19:[EUD]}
SAL = [('No agrícola','142.11','4 322.46','135.53','4 122.25'),('Agrícola','132.12','4 018.67','126.36','3 843.44'),('Exportadora y maquila','118.83','3 614.31','112.25','3 414.37')]
CSS = """@page{size:612pt 792pt;margin:0}*{box-sizing:border-box}body{margin:0;font:10.2pt/1.5 Caladea,serif;color:#1a1a1a}
.p{width:612pt;height:791pt;padding:44pt 54pt 0;position:relative;overflow:hidden;break-after:page}.p:last-child{break-after:auto}
.r{display:flex;justify-content:space-between;font:7.5pt Inter;color:#888;margin-bottom:12pt}.k{font:700 7.5pt Inter;letter-spacing:2pt;color:#c8962e}
h1{font:800 21pt/1.15 Inter;margin:5pt 0 8pt;padding-bottom:9pt;border-bottom:2pt solid #c8962e}h2{font:700 12.5pt Inter;margin:15pt 0 6pt}p{margin:0 0 6pt}
table{width:100%;border-collapse:collapse;font:8.3pt/1.4 Inter}th{background:#111;color:#e7c66a;text-align:left;padding:5pt 6pt;font-weight:700}td{padding:4.6pt 6pt;border-bottom:.5pt solid #ddd;vertical-align:top}tr:nth-child(even) td{background:#fbf6ea}.n{text-align:right;white-space:nowrap}
.f{position:absolute;left:54pt;right:54pt;bottom:26pt;display:flex;justify-content:space-between;align-items:center;font:700 6.4pt Inter;color:#444;white-space:nowrap}.f b{background:#d9ae4a;padding:3pt 8pt;font-size:8pt;color:#111}
.s{font:7.6pt/1.5 Inter;color:#555;word-break:break-word}"""
COMPACTO = '.p{padding-top:32pt}td{padding:3.4pt 6pt}h2{margin:11pt 0 5pt}' # compacto: el libro 1 lleva una norma más
def tabla(cab, filas, num=()):
    c = lambda i: ' class="n"' if i in num else ''
    return '<table><tr>' + ''.join(f'<th{c(i)}>{x}</th>' for i, x in enumerate(cab)) + '</tr>' + ''.join('<tr>' + ''.join(f'<td{c(i)}>{x}</td>' for i, x in enumerate(f)) + '</tr>' for f in filas) + '</table>'
def html(b, n0):
    s, fu = [], []
    if b in LEGAL:
        s.append('<h2>Salario mínimo desde el 1 de enero de 2027</h2><p>Acuerdo Gubernativo 244-2026. Montos en quetzales, sin la bonificación incentivo de Q 250 al mes. La circunscripción 1 es el departamento de Guatemala; la 2, el resto del país.</p>' + tabla(['Actividad','Circ. 1, diario','Circ. 1, mensual','Circ. 2, diario','Circ. 2, mensual'], SAL, (1,2,3,4)))
        s.append('<h2>Montos que dependen del salario mínimo</h2>' + tabla(['Concepto','2026','2027','Cómo se obtiene'], [('Deducción personal del ISR de asalariados','Q 51 024.00','Q 54 869.52','12 × (4 322.46 + 250), Decreto 13-2026'),('Límite anual del pequeño contribuyente (IVA)','Q 500 285.00','Q 540 307.50','125 × 4 322.46'),('Multa por falta de salud y seguridad, mínima','Q 32 018.24','Q 34 579.68','8 × 4 322.46, Decreto 7-2017')], (1,2)))
        fu += ['Salario mínimo: Agencia Guatemalteca de Noticias, agn.gt, «Así quedan los montos del salario mínimo para 2027 en Guatemala»; Vescco, vescco.tax, tabla del Acuerdo 244-2026.','ISR y pequeño contribuyente: Colón Consultores, «Cambios legales y fiscales 2027 en Guatemala»; Prensa Libre, detalles del Decreto 13-2026. Antes de una declaración oficial, confirme el monto con la SAT.']
        if b in EJ: s.append('<h2>Ejemplos del libro con valores de 2027</h2><p>Los ejemplos resueltos conservan los datos de 2026 para que cada paso siga cuadrando. Con los mismos datos y el salario mínimo de 2027, los resultados son estos:</p>' + tabla(['Ejemplo','2026','2027'], EJ[b], (1,2)))
    if b in NOR:
        s.append('<h2>Normas que cambiaron</h2><p>Donde el libro cita la edición anterior, tome en cuenta lo siguiente:</p>' + tabla(['Norma','Situación a diciembre de 2026','Plazo'], NOR[b]))
        fu.append('Normas: ISO (iso.org), LRQA y DNV, avisos de publicación de 2026.' + (' Residuos: Corte de Constitucionalidad, sentencia de agosto de 2025.' if b == 1 else '') if EUD not in NOR[b] else 'Normas: LRQA y DNV, avisos de publicación de 2026; Comisión Europea, Access2Markets, calendario del EUDR.')
    f2 = '<h2>Fuentes</h2><div class="s">' + ''.join(f'<p>{x}</p>' for x in fu) + '</div>'
    pags = [s] if len(s) < 4 else [s[:3], s[3:]]
    if len(s) == 3 and len(EJ.get(b, [])) > 3: pags = [s[:2], s[2:]]
    pags[-1] = pags[-1] + [f2]; o = ''
    for i, x in enumerate(pags):
        o += f'<div class="p"><div class="r"><span>ANEXO</span><span>Actualización 2027</span></div>' + ('<div class="k">ANEXO</div><h1>Actualización 2027</h1><p>Este anexo reúne lo que cambió después del cierre del libro.</p>' if i == 0 else '') + ''.join(x) + f'<div class="f"><span>GUÍA DEFINITIVA DEL INGENIERO INDUSTRIAL | Libro {b} · {TIT[b]} | Desarrollado por el Ing. Industrial Lesther Carrera</span><b>{n0+i+1}</b></div></div>'
    return f'<!doctype html><html lang="es"><meta charset="utf-8"><title>Actualización 2027</title><style>{CSS}{COMPACTO if b == 1 else str()}</style>{o}', len(pags)
J = []
for b in TIT:
    d = pymupdf.open(f'{IN}/{b:02d}.pdf'); h, k = html(b, len(d)); f = f'{OUT}/a{b:02d}'; open(f + '.html', 'w', encoding='utf8').write(h); J.append(f)
js = "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();for(const f of " + json.dumps(J) + "){await p.goto('file://'+f+'.html');const m=await p.evaluate(()=>[...document.querySelectorAll('.p')].map(x=>{const f=x.querySelector('.f').getBoundingClientRect().top,l=x.querySelector('.f').previousElementSibling.getBoundingClientRect().bottom;return Math.round(f-l)}));console.log(f.slice(-3),m.join());await p.pdf({path:f+'.pdf',preferCSSPageSize:true,printBackground:true})}await b.close()})()"
print(subprocess.run(['node', '-e', js], capture_output=True, text=True).stdout)
VIEJO = {16:[(9,(64,123,554,164),'El Acuerdo Gubernativo 244-2026 fijó los salarios mínimos que rigen desde el 1 de enero de 2027. Las calculadoras de este libro ya traen esos salarios como valor guía. Cuando se publique el siguiente acuerdo gubernativo, escriba el monto nuevo.'),
 (97,(64,498,554,554),'La Comisión Nacional del Salario no alcanzó consenso para 2027 y la decisión quedó en manos del Presidente de la República, que emitió el Acuerdo Gubernativo 244-2026 a finales de diciembre de 2026. El procedimiento se repite cada año. Las calculadoras no traen el salario precargado: basta escribir el valor vigente.')]}
CAL = '/usr/share/fonts/truetype/crosextra/Caladea-Regular.ttf'
for b in TIT:
    d = pymupdf.open(f'{IN}/{b:02d}.pdf'); n = len(d); toc = [[*x[:1], x[1].replace('prestaciones (2026)', 'prestaciones (2027)'), *x[2:]] for x in d.get_toc(False)]
    for i, r, t in VIEJO.get(b, []):
        p = d[i]; R = pymupdf.Rect(r); pm = p.get_pixmap(clip=pymupdf.Rect(r[2]-3, r[1]+1, r[2]-1, r[1]+3)); c = [v/255 for v in pm.pixel(0, 0)]
        p.add_redact_annot(R, fill=c); p.apply_redactions(images=0, graphics=0)
        print(b, i+1, 'sobra', p.insert_textbox(R, t, fontname='cal', fontfile=CAL, fontsize=9.3, lineheight=1.42, align=3, color=(.12,.12,.12)))
    if b in VIEJO: d.subset_fonts()
    a = pymupdf.open(f'{OUT}/a{b:02d}.pdf'); d.insert_pdf(a); d.set_toc(toc + [[1, 'Anexo · Actualización 2027', n + 1]])
    d.save(f'{OUT}/{b:02d}.pdf', garbage=3, deflate=True); print(b, n, '+', len(a), os.path.getsize(f'{IN}/{b:02d}.pdf'), os.path.getsize(f'{OUT}/{b:02d}.pdf'))
