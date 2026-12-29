"""Arma los simuladores en un solo HTML sin conexión. Uso: python3 tools/build.py"""
import shutil, json, os
AQ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = lambda p: open(os.path.join(AQ, p), encoding='utf-8').read()
SIMS = ['nave', 'viga', 'armadura', 'sismo', 'tuberia', 'bombeo', 'linea', 'bodega', 'planta', 'inventario', 'plc', 'pid', 'fabrica', 'programa', 'rutas', 'cadena', 'calidad', 'robot', 'levanta', 'filas', 'proyecto', 'flota', 'energia', 'evacua']
js = lambda p: '<script>/* ' + p + ' */\n' + L(p).replace('</script', '<\\/script').replace('<!--', '<\\!--').replace('<script', '<\\x73cript') + '\n</script>\n'
hay = [s for s in SIMS if os.path.exists(os.path.join(AQ, 'src/sims', s + '.js'))]
open(AQ + '/datos/caratulas.js', 'w').write('window.CARATULAS=' + L('datos/caratulas.json') + ';')
html = '''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Simuladores de ingeniería</title>
<meta name="claude:search" content="Más de mil trescientos simuladores interactivos de ingeniería industrial: uno por cada calculadora de los libros (física, electricidad, bombeo, mantenimiento, producción, calidad, seguridad, logística, finanzas, proyectos) y veinticuatro sistemas completos como nave industrial, fábrica, celda robótica y bodega en 3D, programación de producción, rutas de entrega, cadena de suministro, control de calidad, PLC y PID. Se arrastran los datos sobre el dibujo y todo responde al instante, con optimización, paso a paso, curvas, riesgo, informe PDF y Excel con fórmulas. Fondo negro con celeste y menú en forma de reactor.">
<meta name="theme-color" content="#000000"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<style>''' + L('datos/letras.css') + L('src/estilo.css') + '''</style></head>
<body><div id="app"><p style="padding:24px">Abriendo los simuladores…</p></div><dialog id="dlg"></dialog>
''' + js('datos/three.min.js') + ''.join(js(p) for p in ['datos/datos.js', 'datos/fuentes_pdf.js', 'src/core/formulas.js', 'src/core/estructura.js', 'src/core/acero.js', 'src/core/lienzo.js', 'src/core/escena.js', 'src/core/piezas.js', 'src/core/archivos.js', 'src/core/funciones.js', 'src/core/fxe.js', 'datos/fflate.js', 'datos/hf.js', 'datos/hf_ext.js', 'datos/nucleos.js', 'src/core/motores.js', 'src/core/calculadora.js', 'datos/indice.js', 'datos/caratulas.js', 'src/core/escenario.js'] + ['src/escenas/%s.js' % e for e in ['fluidos', 'electrica', 'mecanica', 'industria', 'negocio', 'termicas', 'matrices', 'tablas', 'mapa']] + ['src/core/universal.js', 'src/core/laboratorio.js', 'src/core/excel_universal.js', 'datos/motor_hoja.js', 'datos/excel_superior.js', 'datos/excel_vivo.js', 'src/core/excel_plantilla.js', 'src/core/app.js', 'src/core/buscador.js', 'src/core/menu.js'] + ['src/sims/%s.js' % s for s in hay]) + ''.join('<script type="application/json" id="d-%s">%s</script>\n' % (f[:-5], L('datos/calc/' + f).replace('</', '<\\/')) for f in sorted(os.listdir(AQ + '/datos/calc'))) + '''<script>
{ const h = window.claude && claude.hot; if (h && h.snapshot) h.snapshot(() => APP.s ? { sim: APP.s.id, v: APP.v } : {}); const ini = d => APP.arranca(d); h && h.ready ? h.ready(ini) : ini(h && h.data); }
</script></body></html>
'''
# sin internet: un solo archivo con las plantillas de Excel adentro; en el enlace: página y carpeta xl
XL = sorted(os.listdir(AQ + '/datos/xl')); shutil.rmtree(AQ + '/dist/web', ignore_errors=True); os.makedirs(AQ + '/dist/web/xl')
plan = ''.join('<script type="application/json" id="xl-%s">%s</script>\n' % (n, L(p).replace('</', '<\\/')) for n, p in [(f[:-5], 'datos/xl/' + f) for f in XL] + [('imagenes', 'datos/xl_img.json')])
i = html.rindex('<script>\n{ const h'); W = lambda p, t: open(AQ + '/dist/' + p, 'w', encoding='utf-8').write(t)
G = [XL[a:a + 15] for a in range(0, len(XL), 15)]; ind = '<script>window.XLG=' + json.dumps({f[:-5]: j for j, g in enumerate(G) for f in g}, separators=(',', ':')) + '</script>\n'
W('SIMULADORES_INGENIERIA.html', html[:i] + plan + html[i:]); W('web/index.html', html[:i] + ind + html[i:]); W('web/xl/imagenes.json', L('datos/xl_img.json'))
for j, g in enumerate(G): W('web/xl/g%02d.json' % j, '{' + ','.join('"%s":%s' % (f[:-5], L('datos/xl/' + f)) for f in g) + '}')
print(len(html) // 1024, 'KB en el enlace;', (len(html) + len(plan)) // 1024, 'KB sin internet;', len(XL), 'plantillas en', len(G), 'grupos')
