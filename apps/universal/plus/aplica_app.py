"""Inserta app_plus.js y app_plus.css en el index.html de la app. Se puede repetir. Uso: aplica_app.py <app>"""
import sys, os, re
W = sys.argv[1]; A = os.path.dirname(os.path.abspath(__file__)); p = W + '/index.html'; s = open(p, encoding='utf8').read()
css, js = open(A + '/app_plus.css', encoding='utf8').read(), open(A + '/app_plus.js', encoding='utf8').read()
if '/*PLUS<*/' in s:
    s = re.sub(r'/\*PLUS<\*/.*?/\*>PLUS\*/', lambda m: '/*PLUS<*/\n' + js + '/*>PLUS*/', s, flags=re.S); s = re.sub(r'<style id="plus">.*?</style>', lambda m: '<style id="plus">\n' + css + '</style>', s, flags=re.S)
else:
    def c(a, b):
        global s; assert s.count(a) == 1, (s.count(a), a); s = s.replace(a, b)
    c('</head>', '<style id="plus">\n' + css + '</style>\n</head>'); c('<script src="datos.js"></script>', '<script src="par.js"></script>\n<script src="datos.js"></script>')
    c('\npintarCalcs(); ruta();\n', '\n/*PLUS<*/\n' + js + '/*>PLUS*/\npintarCalcs(); ruta(); PLUS.inicia();\n')
    c("e.classList.toggle('on', e.dataset.v === v));", "e.classList.toggle('on', e.dataset.v === PLUS.tab(v)));"); c("if (v === 'mis') pintarMis();", "if (v === 'mis') { pintarMis(); PLUS.mis(); }")
    c(" ver(TABS.some(t => t[0] === h) ? h : 'inicio');", " if (PLUS.ruta(h)) return;\n ver(TABS.some(t => t[0] === h) ? h : 'inicio');")
    c("function abrirCapa(s){ cerrarCapas();", "function abrirCapa(s){ cerrarCapas(); if (s === '#c-calc') PLUS.calc(actual);")
# temas del menú (hud/temas.js) y texto de Industria 2026
t = open(A + '/../hud/temas.js', encoding='utf8').read(); i, i2 = t.index('const TEMAS = {'), s.index('const TEMAS = {'); s = s[:i2] + t[i:t.index('};', i)] + s[s.index('};', i2):]
b = open(A + '/../hud/inicio.html', encoding='utf8').read(); r = r'<button class="i26".*?</button>'; s = re.sub(r, lambda m: re.search(r, b, re.S).group(0), s, count=1, flags=re.S)
if 'c.igual' not in s.split('/*PLUS<*/')[0]:
    a = "<span>${H(extra || c.para || PAG[c.k][1])}</span></span>${flecha}</a>`;"; assert s.count(a) == 1
    s = s.replace(a, "<span>${H((c.igual ? 'Igual a ' + c.igual.code + ' de ' + PAG[c.igual.k][1] + ' · ' : '') + (extra || c.para || PAG[c.k][1]))}</span></span>${flecha}</a>`;")
    a = "&& !(x.c.k === 'titan' && ya.has(nz(x.c.name))))"; assert s.count(a) == 1
    s = s.replace(a, "&& !(x.c.k === 'titan' && ya.has(nz(x.c.name))) && !(x.c.igual && hay.has(x.c.igual)))").replace("ya = new Set(c.filter(x => x.c.k !== 'titan')", "hay = new Set(c.filter(x => x.s >= piso).map(x => x.c)), ya = new Set(c.filter(x => x.c.k !== 'titan')")
# nombre del área de finanzas, igual en la app y en sus datos
s = s.replace('Finanzas, costos y proyectos', 'Finanzas, gestión y ventas').replace('Finanzas, proyectos y liderazgo', 'Finanzas, gestión y ventas')
q = W + '/datos.js'; d = open(q, encoding='utf8').read(); open(q, 'w', encoding='utf8').write(d.replace('Finanzas, costos y proyectos', 'Finanzas, gestión y ventas'))
open(p, 'w', encoding='utf8').write(s); print('listo', len(s))
