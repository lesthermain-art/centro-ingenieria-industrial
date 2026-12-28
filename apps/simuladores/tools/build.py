"""Arma los simuladores en un solo HTML sin conexión. Uso: python3 tools/build.py"""
import os
AQ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = lambda p: open(os.path.join(AQ, p), encoding='utf-8').read()
SIMS = ['nave', 'viga', 'armadura', 'sismo', 'tuberia', 'bombeo', 'linea', 'bodega', 'planta', 'inventario', 'plc', 'pid']
js = lambda p: '<script>/* ' + p + ' */\n' + L(p).replace('</script', '<\\/script').replace('<!--', '<\\!--').replace('<script', '<\\x73cript') + '\n</script>\n'
hay = [s for s in SIMS if os.path.exists(os.path.join(AQ, 'src/sims', s + '.js'))]
html = '''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Simuladores de ingeniería</title>
<meta name="claude:search" content="Simuladores interactivos de ingeniería: nave industrial en 3D, vigas, armaduras, sismo, tuberías, bombeo, línea de producción, bodega, distribución de planta, inventario, PLC y lazo PID. Se mueven los datos y el diseño responde al instante, con revisiones, informe PDF y Excel con fórmulas. Fondo negro con celeste y un menú en forma de reactor.">
<meta name="theme-color" content="#000000"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<style>''' + L('datos/letras.css') + L('src/estilo.css') + '''</style></head>
<body><div id="app"><p style="padding:24px">Abriendo los simuladores…</p></div><dialog id="dlg"></dialog>
''' + js('datos/three.min.js') + ''.join(js(p) for p in ['datos/datos.js', 'datos/fuentes_pdf.js', 'src/core/formulas.js', 'src/core/estructura.js', 'src/core/acero.js', 'src/core/lienzo.js', 'src/core/escena.js', 'src/core/archivos.js', 'src/core/funciones.js', 'src/core/fxe.js', 'datos/fflate.js', 'datos/hf.js', 'datos/hf_ext.js', 'datos/nucleos.js', 'src/core/motores.js', 'src/core/calculadora.js', 'datos/indice.js', 'src/core/escenario.js'] + ['src/escenas/%s.js' % e for e in ['fluidos', 'electrica', 'mecanica', 'industria', 'negocio', 'matrices', 'tablas', 'mapa']] + ['src/core/universal.js', 'src/core/excel_universal.js', 'src/core/app.js', 'src/core/menu.js'] + ['src/sims/%s.js' % s for s in hay]) + ''.join('<script type="application/json" id="d-%s">%s</script>\n' % (f[:-5], L('datos/calc/' + f).replace('</', '<\\/')) for f in sorted(os.listdir(AQ + '/datos/calc'))) + '''<script>
{ const h = window.claude && claude.hot; if (h && h.snapshot) h.snapshot(() => APP.s ? { sim: APP.s.id, v: APP.v } : {}); const ini = d => APP.arranca(d); h && h.ready ? h.ready(ini) : ini(h && h.data); }
</script></body></html>
'''
os.makedirs(AQ + '/dist', exist_ok=True); open(AQ + '/dist/SIMULADORES_INGENIERIA.html', 'w', encoding='utf-8').write(html)
print(len(html) // 1024, 'KB', hay)
