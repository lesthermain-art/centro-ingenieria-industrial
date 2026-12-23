"""Herramientas (mod/*): ya usan variables; solo se cambian sus valores y se añade el arranque del acento."""
import sys, glob, os
m = sys.argv[1]; h = os.path.dirname(os.path.abspath(__file__)); boot = open(h + '/calc_boot.js').read()
FU = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Saira+Semi+Condensed:wght@400;500;600;700&display=swap">'
CSS = ''':root{--a1:#e3b04b;--a2:#ffd88a;--ar:227 176 75;--bg:#000;--bg2:#0b0c0e;--bg3:#16181b;--line:#26282c;--ink:#f1f3f5;--mut:#a3a9b2;--gold:var(--a1);--gold2:rgb(var(--ar)/.6);--goldt:var(--a2);--fh:"Saira Semi Condensed",Inter,system-ui,sans-serif}
:root[data-acento=celeste]{--a1:#35c3f3;--a2:#9be7ff;--ar:53 195 243}
body{background:#000}h1,h2,h3{font-family:var(--fh);font-weight:600}.card,.btn,input,select,textarea,.chip{border-radius:3px!important}input,select,textarea{background:rgb(var(--ar)/.07);border-color:rgb(var(--ar)/.4)}'''
for f in glob.glob(m + '/*/index.html'):
    s = open(f, encoding='utf8').read(); s = s.replace('</head>', FU + '<script>' + boot + '</script><style>' + CSS + '</style></head>', 1); open(f, 'w', encoding='utf8').write(s)
