"""Convierte el index.html vigente en la versión con interfaz de red: mismo código de búsqueda, lector e informes, otra piel."""
import sys, re
base, out = sys.argv[1:3]
s = open(base, encoding='utf8').read()
rd = lambda f: open(__file__.replace('indice.py', f), encoding='utf8').read()
a, b = s.index('<style>'), s.index('</style>') + 8
viejo = s[a+7:b-8]
s = s[:a] + '<style>\n' + viejo + '\n' + rd('app.css') + '</style>' + s[b:]
s = s.replace('family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500;600&display=swap', 'family=Inter:wght@400;500;600;700&family=Saira+Semi+Condensed:wght@400;500;600;700&display=swap')
s = s.replace('content="#0b0b0b"', 'content="#000000"')
s = s.replace('App de bolsillo en negro y dorado que', 'App de bolsillo con interfaz negra de red interactiva, en dorado o celeste, que')
# acento antes de pintar
s = s.replace('<style>', "<script>try{document.documentElement.dataset.acento=JSON.parse(localStorage.getItem('ciu:acento'))||'dorado'}catch(e){document.documentElement.dataset.acento='dorado'}</script>\n<style>", 1)
# encabezado
i, j = s.index('<header id="top">'), s.index('</header>') + 9
s = s[:i] + rd('encabezado.html') + s[j:]
# inicio
i = s.index('<section id="v-inicio"'); j = s.index('</section>', i) + 10
s = s[:i] + rd('inicio.html') + s[j:]
# código de la red, antes del cierre del bloque principal
s = s.replace("pintarCalcs(); ruta();", rd('red.js') + "\npintarCalcs(); ruta();", 1)
s = s.replace("const TABS = [['inicio','Inicio'],['buscar','Buscar'],['calculadoras','Calculadoras'],['herramientas','Herramientas'],['libros','Libros'],['mis','Mis cosas']];",
              "const TABS = [['inicio','Inicio'],['calculadoras','Calcular'],['buscar','Buscar'],['herramientas','Trabajo'],['libros','Libros'],['mis','Mis cosas']];")
a = "CIU_INFORME.abrir(CIU_INFORME.extraer(w, {titulo:$('#c-tt').textContent, subtitulo:$('#c-st').textContent, codigo:actual.code}));"
assert a in s
s = s.replace(a, a.replace('CIU_INFORME.abrir(', 'CIU_INFORME.abrir(Object.assign(').replace("codigo:actual.code}));", "codigo:actual.code}), {vivo:actual.k === 'app' ? null : {k:actual.k, code:actual.code, win:w}}));"))
s = s.replace('Todo lo que calcule aquí o en cualquier calculadora sale como informe PDF o Excel con el botón «Informe».', 'Con el botón «Informe», cada calculadora entrega un PDF con todos los datos y su Excel con fórmulas activas.')
open(out, 'w', encoding='utf8').write(s)
