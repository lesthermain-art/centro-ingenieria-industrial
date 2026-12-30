import os,shutil,glob,json,re,html
W='/home/user/w/';Z=W+'z/APLICACIONES_HTML/';shutil.rmtree(W+'z',ignore_errors=True)
for d in ['1_COMPUTADORA','2_CELULAR','3_CALCULADORAS_POR_LIBRO','4_HERRAMIENTAS']: os.makedirs(Z+d)
shutil.copytree(W+'app/APP_UNIVERSAL',Z+'1_COMPUTADORA/APP_UNIVERSAL')
shutil.copy(W+'out/NUEVO.html',Z+'2_CELULAR/APP_CELULAR.html')
E=W+'e/ENTREGA_FINAL/'
shutil.copy(E+'02_APPS/APP_ELECTRICO_POZOS/APP_ELECTRICO_POZOS.html',Z+'2_CELULAR/')
shutil.copy('/mnt/project-files/SIMULADORES/SIMULADORES_INGENIERIA.html',Z+'2_CELULAR/')
shutil.copy(E+'03_HERRAMIENTAS/BANCO_EJERCICIOS/BANCO_EJERCICIOS_RESUELTOS.html',Z+'4_HERRAMIENTAS/')
shutil.copy(E+'01_LIBROS/22_Diseno_Manufactura/SIMULADOR_CODIGO_G.html',Z+'4_HERRAMIENTAS/')
N={'01':'Ingeniería industrial','02':'Física e ingeniería aplicada','03':'Energía eléctrica industrial','04':'Diseño de plantas industriales','05':'Pozos mecánicos','06':'Variadores, tableros y PLC','07':'Mantenimiento industrial','08':'Calidad y Six Sigma','09':'Lean Manufacturing','10':'Seguridad e higiene industrial','11':'Logística y cadena de suministro','12':'Ingeniería económica','13':'Investigación de operaciones','14':'Analítica de datos','15':'Gestión de proyectos','16':'Métodos, estudio del trabajo y ergonomía','17':'Planeación y control de la producción','18':'Costos industriales','19':'Comercio exterior y aduanas','20':'Sostenibilidad e ISO 14001','21':'Industria 4.0 y ciberseguridad','22':'Diseño de producto y manufactura','23':'Seguridad de procesos e inocuidad','24':'Liderazgo, cambio y emprendimiento','25':'Decisiones e ingeniería de sistemas','26':'Vapor, aire comprimido y refrigeración','27':'Mercadeo industrial y ventas técnicas','28':'Suite Titán','30':'Industria 2026'}
C={'01':116,'02':171,'03':36,'04':55,'05':76,'06':32,'07':41,'08':47,'09':38,'10':56,'11':50,'12':43,'13':43,'14':29,'15':33,'16':46,'17':31,'18':45,'19':36,'20':53,'21':43,'22':56,'23':40,'24':49,'25':38,'26':63,'27':49,'28':118,'30':26}
filas=[]
for f in sorted(glob.glob(E+'01_LIBROS/*/*.html')):
    b=os.path.basename(f);n=os.path.basename(os.path.dirname(f))[:2]
    if 'CODIGO_G' in b: continue
    u='U-00' in b;d=n+('b_' if u else '_')+b.replace('SUITE_TITAN_CALCULADORAS_WEB','Calculadoras-Suite-Titan');shutil.copy(f,Z+'3_CALCULADORAS_POR_LIBRO/'+d)
    filas.append((d,'Calculadora universal de planta U-00' if u else N[n],'Una planta completa en una sola hoja' if u else f'{C[n]} calculadoras',n))
print(len(filas),sum(C.values())+1)
P=[('Aplicaciones completas',[('1_COMPUTADORA/APP_UNIVERSAL/index.html','App universal para computadora','1,560 calculadoras, 32 libros con sus láminas, 1,464 simuladores, informe en PDF y Excel',''),('2_CELULAR/APP_CELULAR.html','App universal para celular','Lo mismo en un solo archivo; los libros se leen como texto',''),('2_CELULAR/SIMULADORES_INGENIERIA.html','Simuladores interactivos','24 sistemas completos y 1,440 calculadoras en vivo',''),('2_CELULAR/APP_ELECTRICO_POZOS.html','Proyectos eléctricos, pozos y variadores','De la acometida al presupuesto',''),('4_HERRAMIENTAS/BANCO_EJERCICIOS_RESUELTOS.html','Banco de ejercicios resueltos','118 tipos de ejercicio con modo examen',''),('4_HERRAMIENTAS/SIMULADOR_CODIGO_G.html','Simulador de código G','Dibuja el recorrido de la herramienta','')]),('Calculadoras por libro',[('3_CALCULADORAS_POR_LIBRO/'+d,t,s,n) for d,t,s,n in filas])]
sec=''.join(f'<section><h2>{t}</h2><ul>'+''.join(f'<li><a href="{h}">'+(f'<i>{n}</i>' if n else '')+f'<span><b>{a}</b><small>{s}</small></span></a></li>' for h,a,s,n in L)+'</ul></section>' for t,L in P)
open(Z+'00_ABRIR_AQUI.html','w',encoding='utf8').write('''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Aplicaciones de ingeniería</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#000;color:#e6f1f6;font:16px/1.5 Inter,"Segoe UI",system-ui,-apple-system,Roboto,sans-serif}main{max-width:1080px;margin:0 auto;padding:36px 20px 60px}
h1{font-size:clamp(28px,5vw,42px);line-height:1.1;margin:0 0 8px;font-weight:600}header p{color:#8aa3ae;margin:0 0 20px;max-width:62ch}input{width:100%;min-height:48px;background:#05090b;color:inherit;border:1px solid #1b7aa0;border-radius:10px;padding:0 16px;font:inherit}input:focus-visible,a:focus-visible{outline:2px solid #35c3f3;outline-offset:2px}
h2{font-size:20px;font-weight:600;margin:34px 0 8px}ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));column-gap:28px}li{border-bottom:1px solid #1a2429}a{display:flex;gap:14px;align-items:center;min-height:64px;padding:10px 4px;color:inherit;text-decoration:none}a:hover b{color:#82d6f8}i{font-style:normal;color:#50b9e3;font-weight:600;min-width:24px}b{display:block;font-weight:600}small{color:#8aa3ae;font-size:14px}[hidden]{display:none}#n{color:#8aa3ae}
</style></head><body><main><header><h1>Aplicaciones de ingeniería</h1><p>Ing. Industrial Lesther Carrera. Todo funciona sin internet. Descomprima el zip completo antes de abrir.</p><input id="q" type="search" placeholder="Buscar una aplicación o un tema" aria-label="Buscar una aplicación o un tema"></header>'''+sec+'''<p id="n" hidden>Ninguna aplicación coincide. Pruebe con otra palabra o busque dentro de la app universal.</p></main><script>
const z=t=>t.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();document.getElementById('q').oninput=e=>{const p=z(e.target.value).split(/\\s+/).filter(Boolean);let v=0;document.querySelectorAll('section').forEach(s=>{let k=0;s.querySelectorAll('li').forEach(l=>{const t=z(l.textContent);l.hidden=!p.every(x=>t.includes(x));k+=!l.hidden});s.hidden=!k;v+=k});document.getElementById('n').hidden=!!v};
</script></body></html>''')
open(Z+'00_LEEME.txt','w',encoding='utf-8-sig',newline='\r\n').write('''APLICACIONES HTML FINALES (30 de diciembre de 2026)
Desarrollado por el Ing. Industrial Lesther Carrera

EN LA COMPUTADORA
1. Clic derecho sobre el zip y "Extraer todo" en una carpeta corta, por ejemplo C:\\Ing.
   No abra nada desde dentro del zip: la app no encontraría sus archivos.
2. Abra 00_ABRIR_AQUI.html con Chrome o Edge. Desde ahí llega a todo, sin internet.
3. La app principal es 1_COMPUTADORA/APP_UNIVERSAL/index.html. No mueva ese archivo fuera de su carpeta.

EN ANDROID
1. Pase al teléfono el archivo 2_CELULAR/APP_CELULAR.html (por cable, Drive o correo). Pesa 81 MB y va completo en un solo archivo.
2. Ábralo desde la app Archivos eligiendo Chrome. La primera vez puede tardar unos segundos.
3. Los demás archivos de 2_CELULAR, 3_CALCULADORAS_POR_LIBRO y 4_HERRAMIENTAS también son de un solo archivo y se abren igual.

EN IPHONE Y IPAD
La app Archivos de Apple solo muestra una vista previa y no ejecuta los cálculos. Use los enlaces en Safari, con su cuenta de Claude:
   App universal   https://claude.ai/artifact/K1VCKJffkUoexXuv3bhd7u
   Simuladores     https://claude.ai/artifact/Faa47R8VGi4i3DNMM4Sf5z
   App eléctrica   https://claude.ai/artifact/1ZwLB5jmThnKaeQW9Twg1y
Para tenerlos como app: Compartir > Agregar a inicio.

CARPETAS
1_COMPUTADORA                App universal completa, con las láminas de los 32 libros
2_CELULAR                    App universal en un solo archivo, simuladores y app eléctrica, pozos y variadores
3_CALCULADORAS_POR_LIBRO     Las 1,560 calculadoras, una página por libro
4_HERRAMIENTAS               Banco de ejercicios y simulador de código G

DIFERENCIAS DE LA EDICIÓN DE CELULAR
- Los libros se leen como texto. Las páginas con láminas pesan 236 MB y van en la versión de computadora.
- Las fotos van más livianas. Las calculadoras, fórmulas, informes PDF y Excel son los mismos.

GUARDADO
Los datos quedan en el navegador de cada equipo. Si el teléfono no permite guardar en un archivo local, la app
funciona igual, pero conserva los datos solo mientras está abierta: descargue el informe o el Excel antes de cerrar.

MANUALES DE VARIADORES
La app eléctrica enlaza al sitio oficial de cada marca. Los PDF de los manuales van en ENTREGA_FINAL, parte 3.
''')
