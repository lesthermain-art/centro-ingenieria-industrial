"""Une src/ en un solo HTML sin dependencias: python3 armar.py salida.html"""
import base64,pathlib,sys
A=pathlib.Path(__file__).parent;S=A/'src'
r=lambda n:(S/n).read_text('utf-8')
f=''.join("@font-face{font-family:Inter;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n"%(w,base64.b64encode((S/'fuentes'/('Inter-%s.woff2'%n)).read_bytes()).decode()) for w,n in((400,'Regular'),(600,'SemiBold')))
js='\n'.join(r(n) for n in('base.js','nivel1.js','nivel2.js','nivel3.js','nivel4.js','glosario.js','dudas.js','nivelacion.js','motor.js','anchos.js','pdf.js','app.js'))
assert '</script' not in js
h=r('plantilla.html').replace('/*FUENTES*/',f).replace('/*CSS*/',r('app.css')).replace('/*JS*/',js)
o=pathlib.Path(sys.argv[1]);o.write_text(h,'utf-8');print(o,round(len(h.encode())/1024),'KB')
