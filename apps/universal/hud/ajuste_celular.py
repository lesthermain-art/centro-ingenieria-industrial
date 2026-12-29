"""fixcss.py <html...>: en celular los datos con listas largas ya no se salen de la pantalla"""
import sys
C='<style id="ajuste-celular">@media (max-width:900px){main{min-width:0}main *{min-width:0}main select,main input{max-width:100%}main .sym{flex:none}main .igrp,main .inp,main .grid-in{grid-template-columns:minmax(0,1fr)}main .ftab td,main table td,main table th{min-width:4.2em}}</style>'
for f in sys.argv[1:]:
    s=open(f,encoding='utf8').read()
    if 'id="ajuste-celular"' in s:
        i=s.index('<style id="ajuste-celular">');s=s[:i]+s[s.index('</style>',i)+8:]
    i=s.rindex('</head>') if s.count('</head>')==1 else s.index('</head>');open(f,'w',encoding='utf8').write(s[:i]+C+s[i:])
