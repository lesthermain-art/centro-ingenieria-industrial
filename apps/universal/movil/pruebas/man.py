import re,sys
for f in sys.argv[1:]:
    s=open(f,encoding='utf8').read(); n=s.count("var local = !EN_CLAUDE;"); assert n==1,(f,n)
    s=s.replace("var local = !EN_CLAUDE;","var local = false;")
    i=s.index("(local ? 'Los manuales est"); j=s.index("' : 'Los PDF van en la carpeta",i); k=s.index(") + ' Antes de programar",j)
    s=s[:i]+"('Los manuales en PDF van en la entrega general, parte 3, carpeta del Libro 6. Aquí tiene el sitio oficial de cada marca.'"+s[k:]
    open(f,'w',encoding='utf8').write(s)
