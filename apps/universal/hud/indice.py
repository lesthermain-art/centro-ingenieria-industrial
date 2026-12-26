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
s = s.replace('App de bolsillo en negro y dorado que', 'App de bolsillo con interfaz negra y un menú en forma de reactor que')
# encabezado
i, j = s.index('<header id="top">'), s.index('</header>') + 9
s = s[:i] + rd('encabezado.html') + s[j:]
# inicio
i = s.index('<section id="v-inicio"'); j = s.index('</section>', i) + 10
s = s[:i] + rd('inicio.html') + s[j:]
def cambia(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
# áreas por materia y temas (temas.js): una calculadora aparece donde se usa, venga del libro que venga
cambia("const AREA = Object.fromEntries(D.areas), LIB", rd('temas.js') + "const AREA = Object.assign(Object.fromEntries(D.areas), {gen:'Toda la carrera'}), LIB")
cambia("const CALCS = D.calcs.map((c, i) => ({i,", "const CALCS = D.calcs.map((c, i) => Object.assign({i,")
cambia("href:c[7]}));", "href:c[7], teo:(D.teo || [])[i]}, (v => ({a:v.a, t:v.t, j:v.j}))(temaDe(c[0], c[1]))));")
cambia("const areaDe = c => PAG[c.k][2];", "const areaDe = c => c.a, deLibro = c => { const l = libroDe(c.k); return l && c.k !== 'titan' ? 'Libro ' + l.n + ' · ' + PAG[c.k][1] : PAG[c.k][1]; };")
cambia(""" cal:'<path d="M12 3 4 6v6c0""", """ cal:'<path d="M4 19V5M4 19h16M8 15l3-4 3 2 5-6"/>', gen:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 7h6"/>',
 seg:'<path d="M12 3 4 6v6c0""")
cambia("n:nz(c.code + ' ' + c.name + ' ' + c.tema), t:nz(c.area + ' ' + PAG[c.k][1] + ' ' + c.kw)", "n:nz(c.code + ' ' + c.name + ' ' + c.tema), t:nz(c.t + ' ' + AREA[c.a] + ' ' + c.area + ' ' + PAG[c.k][1] + ' ' + c.kw)")
cambia("r.c.map(x => itCalc(x.c, PAG[x.c.k][1] + (x.c.area ? ' · ' + x.c.area : ''))).join('')", "r.c.map(x => itCalc(x.c, x.c.t + ' · ' + deLibro(x.c))).join('')")
# lista de calculadoras: por área se agrupa por tema; «Por libro» conserva el orden de los libros
i, j = s.index("$('#f-areas').innerHTML"), s.index("$('#f-areas').onclick")
s = s[:i] + """$('#f-areas').innerHTML = D.areas.map(([k, t]) => `<button class="chip" data-fa="${k}">${H(t)}</button>`).join('') + `<button class="chip" data-fa="">Por libro</button>`;\n""" + s[j:]
i, j = s.index("function pintarCalcs(){"), s.index("/* ---------- herramientas (módulos) ---------- */")
s = s[:i] + rd('lista.js') + '\n' + s[j:]
cambia("$('#c-st').textContent = PAG[c.k][1] + (l ? ' · Libro ' + l.n : '');", "$('#c-st').textContent = c.t + ' · ' + deLibro(c);")
cambia("$('#c-libro').hidden = !l;", "$('#c-libro').hidden = !(l || c.teo);")
i, j = s.index("$('#c-libro').onclick = async"), s.index("function reciente(x)")
s = s[:i] + "$('#c-libro').onclick = () => { const c = actual, l = c && libroDe(c.k); if (c && c.teo && LIB[c.teo[0]]) ir('l-' + c.teo[0] + '-p' + c.teo[1]); else if (l) ir('l-' + l.id + '-p1'); };\n" + s[j:]
cambia("""D.areas.map(([k, t]) => `<button class="chip" data-fl="${k}">${H(t)}</button>`).join('');""", """D.areas.concat([['gen', AREA.gen]]).filter(([k]) => D.libros.some(l => l.a === k)).map(([k, t]) => `<button class="chip" data-fl="${k}">${H(t)}</button>`).join('');""")
cambia("'Área':PAG[c.k][1], 'Tema':c.area", "'Área':AREA[c.a], 'Tema':c.t, 'Libro':deLibro(c)")
# paquete sin internet: informe y enlaces de módulos por mensajes (calc_boot.js)
cambia(" let w; try { w = $('#marco').contentWindow; } catch (e) { return; }\n", """ let w; try { w = $('#marco').contentWindow; } catch (e) { return; }
 if (EN_ARCHIVO) { const c = actual, l_ = {titulo:$('#c-tt').textContent, subtitulo:$('#c-st').textContent, codigo:c && c.code}; if (!modAct && !c) return;
  pideMarco(w, l_).then(m => { if (m.inf) CIU_INFORME.abrir(modAct ? Object.assign({subtitulo:modAct.t}, m.inf) : Object.assign(m.inf, {vivo:c.k === 'app' ? null : {k:c.k, code:c.code, valores:m.valores}})); }).catch(() => toast('No se pudo leer la calculadora')); return; }
""")
cambia("/* ---------- informes ---------- */", """/* ---------- informes ---------- */
const EN_ARCHIVO = location.protocol === 'file:', espera = {}; let nPide = 0;
const pideMarco = (w, meta) => new Promise((ok, mal) => { const id = ++nPide; espera[id] = [ok, mal]; w.postMessage({ciu:'pide', id, meta}, '*'); setTimeout(() => { if (espera[id]) { delete espera[id]; mal(new Error('sin respuesta')); } }, 20000); });
addEventListener('message', e => { const m = e.data; if (!EN_ARCHIVO || !m || m.ciu !== 1 || e.source !== $('#marco').contentWindow) return;
 if (m.fn === 'abrirInforme') { $('#c-inf').click(); return; }
 if (m.modulo) { if (modAct) $('#c-inf').hidden = !m.inf; } else if (m.fn) { if (['toast', 'informe', 'irCalc', 'irLibro'].includes(m.fn)) window.CIU_HUB[m.fn](...(m.a || [])); } else if (espera[m.id]) { const [ok, mal] = espera[m.id]; delete espera[m.id]; if (m.error) mal(new Error(m.error)); else ok(m); } });""")
# el buscador muestra primero la calculadora, salvo que se pida una herramienta por su nombre
cambia("const mPrimero = r.m.length && r.m[0].s >= (r.c.length ? r.c[0].s : 0);", "const mPrimero = r.m.length && (!r.c.length || /plantilla|formato|ejercicio|examen|tablero|certific|guia|reporte|checklist|acta|orden de|cotizacion/.test(nz(q)));")
# código de la red, antes del cierre del bloque principal
s = s.replace("pintarCalcs(); ruta();", rd('red.js') + "\npintarCalcs(); ruta();", 1)
s = s.replace("const TABS = [['inicio','Inicio'],['buscar','Buscar'],['calculadoras','Calculadoras'],['herramientas','Herramientas'],['libros','Libros'],['mis','Mis cosas']];",
              "const TABS = [['inicio','Inicio'],['calculadoras','Calcular'],['buscar','Buscar'],['herramientas','Trabajo'],['libros','Libros'],['mis','Mis cosas']];")
a = "CIU_INFORME.abrir(CIU_INFORME.extraer(w, {titulo:$('#c-tt').textContent, subtitulo:$('#c-st').textContent, codigo:actual.code}));"
assert a in s
s = s.replace(a, a.replace('CIU_INFORME.abrir(', 'CIU_INFORME.abrir(Object.assign(').replace("codigo:actual.code}));", "codigo:actual.code}), {vivo:actual.k === 'app' ? null : {k:actual.k, code:actual.code, win:w}}));"))
s = s.replace('Todo lo que calcule aquí o en cualquier calculadora sale como informe PDF o Excel con el botón «Informe».', 'Con el botón «Compartir», cada calculadora entrega el reporte para junta directiva, el cálculo completo en PDF y su Excel con panel, escenarios y fórmulas activas.')
cambia('<script src="informe.js"></script>', '<script src="informe.js" defer></script>\n<script src="junta.js" defer></script>')
# palabras clave y contenidos de los libros llegan después de la primera pantalla (datos_mas.js, lo escribe parte_datos.js)
# la letra de internet no detiene la primera pantalla y datos.js se pide desde el inicio
t = re.sub(r'<link rel="stylesheet" href="(https://fonts\.googleapis\.com/css2[^"]*)">', r"""<link rel="preload" as="script" href="datos.js"><link rel="stylesheet" href="\1" media="print" onload="this.media='all'">""", s, count=1); assert t != s; s = t
cambia('const TIDX = D.toc.map(([b, lv, t, pg]) => ({b, lv, t, pg, n:nz(t)}));', '''const TIDX = D.toc.map(([b, lv, t, pg]) => ({b, lv, t, pg, n:nz(t)}));
window.CIU_MAS = m => { m.kw.forEach((k, i) => { IDX[i].t += ' ' + nz(k); }); D.toc = m.toc; m.toc.forEach(([b, lv, t, pg]) => TIDX.push({b, lv, t, pg, n:nz(t)})); if (L && L.id) pintarToc(); const q = $('#q'); if (q && q.value) q.dispatchEvent(new Event('input', {bubbles:true})); if (/^#libro-/.test(location.hash)) dispatchEvent(new HashChangeEvent('hashchange')); };
let masPedido = false; const pideMas = () => { if (masPedido) return; masPedido = true; const s = document.createElement('script'); s.src = 'datos_mas.js'; document.body.appendChild(s); };
addEventListener('load', () => (window.requestIdleCallback || (f => setTimeout(f, 300)))(pideMas, {timeout:1500})); addEventListener('focusin', e => { if (e.target.matches && e.target.matches('input')) pideMas(); });''')
cambia('aria-label="Informe PDF o Excel"', 'aria-label="Compartir resultados: PDF para junta directiva y Excel"'); cambia('</svg><span>Informe</span></button>', '</svg><span>Compartir</span></button>')
open(out, 'w', encoding='utf8').write(s)
