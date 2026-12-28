"""python3 aplica.py <index.html de la app universal> <salida>
Cambia el buscador de la app por buscador.js. Volver a pasarlo si la app se rearma (después de enlaza_app.py)."""
import sys, re, os
s = open(sys.argv[1], encoding='utf-8').read(); n = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'buscador.js'), encoding='utf-8').read()
a = s.index('/* ---------- buscador'); m = 'let masPedido = false;'; i = s.index(m, a); f = 'function puntuar(ts, ex, x){'; j = s.index(f, a); k = s.index('const itCalc = ', j)
carga = s[i:j]
s = s[:a] + n + carga + s[k:]
# «Simular» como enlace: dentro de Claude una ventana abierta por programa se bloquea y un enlace sí abre
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
p = s.index('<button class="ib" id="c-sim"'); q = s.index('</button>', p)
s = s[:p] + '<a class="ib" id="c-sim" target="_blank" rel="noopener"' + s[p + len('<button class="ib" id="c-sim"'):q] + '</a>' + s[q + 9:]
r("$('#c-sim').onclick = () => { const id = simDe(actual); if (id) open(urlSim(id), '_blank', 'noopener'); };\n", '')
r("$('#c-sim').hidden = !simDe(c);", "$('#c-sim').hidden = !simDe(c); if (simDe(c)) $('#c-sim').href = urlSim(simDe(c));")
r('#c-sim{width:auto;', '#c-sim{text-decoration:none;width:auto;')
if 'name="claude:search"' not in s:
    k = s.index('</title>') + 8
    s = s[:k] + '\n<meta name="claude:search" content="Centro de ingeniería industrial: 1,158 calculadoras con fórmula, paso a paso y semáforo, 24 libros para leer y buscar, simuladores, plantillas, tablero de planta y ejercicios. Se escribe el problema con palabras de la calle y muestra la calculadora que lo resuelve. Fondo negro con un menú celeste en forma de reactor.">' + s[k:]
open(sys.argv[2], 'w', encoding='utf-8').write(s)
