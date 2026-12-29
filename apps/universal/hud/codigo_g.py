"""Agrega el simulador de código G del Libro 22 como herramienta de la app, en negro y celeste. Se puede repetir.
Uso: codigo_g.py <app> <SIMULADOR_CODIGO_G.html>"""
import sys, os, re, json
W, F = sys.argv[1:3]; s = open(F, encoding='utf8').read(); d = W + '/mod/codigo_g'; os.makedirs(d, exist_ok=True)
C = {'#f4efe2': '#0b0b0b', '#1a1a1a': '#daedf5', '#fffdf7': '#0d1113', '#FBF5E6': '#171b1d', '#6b6454': '#88a1ab', '#8a7a50': '#6d8894', '#1b1a16': '#0a0d0f', '#F3E3B5': '#cdeefb', '#e0d5b8': '#1f292d', '#eadfbe': '#1f292d', '#cfc3a2': '#2a3a41', '#d8cfb8': '#88a1ab',
     '#eee3c8': '#1f292d', '#f0e8d2': '#18242a', '#fdecea': '#43191a', '#8e1c13': '#ffaaa3', '#fff4d6': '#10303d', '#6d4c00': '#82d6f8', '#e9f5ea': '#163a22', '#1d5c25': '#8fe0a6', '#B8892B': '#1b9ed0', '#D9B45A': '#50b9e3', '#777': '#5d7884', '#aaa': '#4a6270', '#999': '#5d7884', '#2b6cb0': '#82d6f8', 'rgba(217,180,90,.45)': 'rgba(80,185,227,.35)'}
i = s.index('<script>'); css, js = s[:i], s[i:]
js = js.replace("'#B8892B':'#aaa'", "'#50b9e3':'#4a6270'").replace("tr(s.p,'#111',2.6)", "tr(s.p,'#e9fbff',2.6)").replace("cx.strokeStyle='#111'", "cx.strokeStyle='#e9fbff'")
css = css.replace('.lg i.s{border-color:#111}', '.lg i.s{border-color:#e9fbff}').replace('background:#fff', 'background:#111314').replace('border:1px solid var(--n);background:#111314', 'border:1px solid #1b7aa0;color:#daedf5;background:#111314').replace('button.p{background:var(--n);color:var(--c)}', 'button.p{background:#50b9e3;color:#061014}').replace('button.o{background:var(--c)', 'button.o{color:#061014;background:#82d6f8').replace(':root{accent-color:#B8892B', ':root{color-scheme:dark;accent-color:#50b9e3')
r = re.compile('|'.join(sorted(map(re.escape, C), key=len, reverse=True))); css = r.sub(lambda m: C[m[0]], css); js = r.sub(lambda m: C[m[0]], js)
css = css.replace('</style>', 'input,select,textarea{font-size:16px!important}#src,#num{font-size:14px!important}@media(max-width:880px){header{display:none}}</style><script src="../comun.js"></script>')
js = js.replace("var a=document.createElement('a'); a.href=", "try{ if(parent!==window&&parent.CIU_HUB&&parent.CIU_HUB.bajar) return parent.CIU_HUB.bajar('programa.nc',$('src').value+'\\n'); }catch(e){} var a=document.createElement('a'); a.href=")
js = js.replace("var dr=null;", "$('cp').onclick=function(){ var t=$('src'); if(!t.value.trim()) return; var ok=function(){CIU.toast('Programa copiado');},no=function(){t.focus();t.select();try{document.execCommand('copy')?ok():0;}catch(e){}}; if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(ok,no); else no(); };var dr=null;", 1)
css = css.replace('<button id="cl">', '<button id="cp">Copiar</button><button id="cl">')
assert "'cp'" in js and 'id="cp"' in css and 'CIU_HUB.bajar' in js
open(d + '/index.html', 'w', encoding='utf8').write(css + js)
m = {'id': 'codigo_g', 't': 'Simulador de código G', 's': 'Dibuja la trayectoria de un programa de fresadora o torno, revisa errores y estima el tiempo de corte', 'icono': 'M4 20h16M7 20v-6h10v6M12 3v7M9.5 6h5M12 10l-2 4h4z', 'orden': 3,
     'buscar': [{'t': 'Simular un programa de código G', 'k': 'codigo g cnc simulador simular trayectoria programa nc fresadora torno', 'h': ''}, {'t': 'Revisar errores de un programa CNC', 'k': 'errores programa cnc verificar g01 g02 g03 g41 g71 g83', 'h': ''}, {'t': 'Tiempo de corte de un programa CNC', 'k': 'tiempo ciclo corte recorrido programa cnc maquinado', 'h': ''}]}
json.dump(m, open(d + '/modulo.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
p = W + '/datos.js'; t = open(p, encoding='utf8').read(); q = re.search(r'"?modulos"?:\s*', t).end(); L, e = json.JSONDecoder().raw_decode(t[q:]); L = sorted([x for x in L if x['id'] != 'codigo_g'] + [m], key=lambda x: x.get('orden', 9))
open(p, 'w', encoding='utf8').write(t[:q] + json.dumps(L, ensure_ascii=False, separators=(',', ':')) + t[q + e:])
p = W + '/index.html'; t = open(p, encoding='utf8').read()
if ' bajar:' not in t: a = 'window.CIU_HUB = {\n'; assert t.count(a) == 1; t = t.replace(a, a + " bajar:(n, d) => CIU_INFORME.util.guardar(n, d),\n"); open(p, 'w', encoding='utf8').write(t)
print('herramientas:', [x['id'] for x in L])
