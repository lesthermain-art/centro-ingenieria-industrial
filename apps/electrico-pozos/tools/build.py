"""Arma la app en un solo archivo HTML (sin internet, sin servidor).
Uso: python3 tools/build.py [salida.html]   (por omisión dist/APP_ELECTRICO_POZOS.html)"""
import base64, json, os, sys
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDEN = ['nucleo', 'datos_fuente', 'normas', 'campos', 'precios', 'entrada', 'calc_pozo', 'calc_electrico', 'calc_vfd',
         'materiales', 'proyecto', 'solucionador', 'biblioteca', 'xlsx', 'app']
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(AQUI, 'dist', 'APP_ELECTRICO_POZOS.html')
cred = json.load(open(os.path.join(AQUI, 'img', 'creditos.json')))
img = {k: 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(AQUI, 'img', k + '.jpg'), 'rb').read()).decode() for k in cred}
css = open(os.path.join(AQUI, 'src', 'ui', 'app.css')).read()
js = 'window.EP=window.EP||{};EP.IMG=' + json.dumps(img) + ';EP.CREDITOS=' + json.dumps(cred, ensure_ascii=False) + ';\n'
js = js.replace('</', '<\\/')
code = ''
for m in ORDEN:
    s = open(os.path.join(AQUI, 'src', m + '.js'), encoding='utf-8').read()
    code += '\n/* ---- ' + m + '.js ---- */\n' + s
code = code.replace('</script', '<\\/script')
html = '''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0c0c0d">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<title>Eléctrico, pozos y variadores</title>
<meta name="claude:search" content="App de ingeniería para proyectos eléctricos industriales, pozos mecánicos y artesanales y variadores de frecuencia. Se crea un proyecto, se escriben los datos una vez y calcula hidráulica, bomba, cable, variador y sus parámetros por marca, acometida, transformador, tierra, materiales y presupuesto, con fórmulas paso a paso. Diseño oscuro negro y dorado, tipo app de celular, con buscador de problemas, herramientas rápidas y biblioteca de manuales.">
<style>''' + css + '''</style>
</head>
<body>
<header id="top"><span class="mk">EP</span><div class="tt">Eléctrico, pozos y variadores</div></header>
<main id="main"><p class="mu">Cargando la app…</p><noscript><p>Esta app necesita JavaScript. En iPhone ábrala en la página de su cuenta de Claude o en una app que abra HTML con JavaScript; en Android, con Chrome.</p></noscript></main>
<nav id="tab" aria-label="Secciones"></nav>
<div id="dlg"></div><div id="toast" role="status" aria-live="polite"></div>
<script>''' + js + '''</script>
<script>''' + code + '''</script>
</body>
</html>
'''
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w', encoding='utf-8').write(html)
print(out, len(html) // 1024, 'KB')
