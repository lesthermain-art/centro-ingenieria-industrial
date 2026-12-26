"""Herramientas (mod/*): ya usan variables; solo se cambian sus valores y se añade el arranque del acento."""
import sys, glob, os
m = sys.argv[1]; h = os.path.dirname(os.path.abspath(__file__)); boot = open(h + '/calc_boot.js').read()
FU = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Saira+Semi+Condensed:wght@400;500;600;700&display=swap">'
CSS = ''':root{--a1:#35c3f3;--a2:#a5e9ff;--ar:53 195 243;--bg:#000;--bg2:#0b0c0e;--bg3:#16181b;--line:#1f2125;--ink:#f1f3f5;--mut:#a3a9b2;--gold:var(--a1);--gold2:rgb(var(--ar)/.6);--goldt:var(--a2);--fh:"Saira Semi Condensed",Inter,system-ui,sans-serif}
body{background:#000}h1,h2,h3{font-family:var(--fh);font-weight:600}.card,.btn,input,select,textarea,.chip{border-radius:3px!important}input,select,textarea{background:rgb(var(--ar)/.07);border-color:rgb(var(--ar)/.4)}'''
for f in glob.glob(m + '/*/index.html'):
    s = open(f, encoding='utf8').read(); s = s.replace('</head>', FU + '<script>' + boot + '</script><style>' + CSS + '</style></head>', 1); open(f, 'w', encoding='utf8').write(s)

# áreas por materia, iguales a las de temas.js
def cambia(f, pares):
    s = open(f, encoding='utf8').read()
    for a, b in pares:
        assert s.count(a) == 1, (f, s.count(a), a); s = s.replace(a, b)
    open(f, 'w', encoding='utf8').write(s)
cambia(m + '/guias/index.html', [("cal:'Calidad y seguridad'", "cal:'Calidad y datos',seg:'Seguridad y ambiente'"), (",dat:'Datos'}", ",gen:'Toda la carrera'}")])
import re
def area(f, ids, pat):
    s = open(f, encoding='utf8').read()
    for k, a in ids.items():
        s, n = re.subn(pat % k, lambda x: x.group(1) + a + x.group(2), s, count=1, flags=re.S); assert n == 1, (f, k)
    open(f, 'w', encoding='utf8').write(s)
N = {'b01': 'gen', 'b10': 'seg', 'b14': 'cal'}
area(m + '/guias/datos.js', N, r'("id":"%s"(?:(?!"id":).)*?"a":")[a-z]+(")')
area(m + '/ejercicios/motor.js', N, r"(id: '%s'[^\n]*?a: ')[a-z]+(')")

# paquete sin internet: los módulos hablan con la app por mensajes (calc_boot.js)
cambia(m + '/comun.js', [("hub = parent.CIU_HUB; } catch (e) {}", "hub = parent.CIU_HUB; } catch (e) {}\n  if (!hub && parent !== window && location.protocol === 'file:') { hub = {}; ['toast', 'informe', 'irCalc', 'irLibro'].forEach(function(k){ hub[k] = function(){ if (window.CIU_HUB_MSG) window.CIU_HUB_MSG[k].apply(null, arguments); }; }); }")])
cambia(m + '/ejercicios/index.html', [("enHub = parent !== window && !!parent.CIU_HUB; } catch (e) {}", "enHub = parent !== window && !!parent.CIU_HUB; } catch (e) { enHub = location.protocol === 'file:'; }")])
