"""python3 tests/excel.py <carpeta>: borra los valores guardados, recalcula en LibreOffice y compara con el simulador"""
import sys,os,re,json,zipfile,subprocess,glob,math,concurrent.futures as cf
from openpyxl import load_workbook
o=sys.argv[1];s=o+'/sin';r=o+'/rec';os.makedirs(s,exist_ok=True);os.makedirs(r,exist_ok=True);fs=sorted(glob.glob(o+'/*__*.xlsx'))
for f in fs:
    with zipfile.ZipFile(f) as z,zipfile.ZipFile(s+'/'+os.path.basename(f),'w') as q:
        for n in z.namelist():
            d=z.read(n)
            if n.endswith('sheet1.xml'):d=re.sub(rb'</f><v>[^<]*</v>',b'</f>',d)
            q.writestr(n,d)
L=[os.path.basename(f) for f in fs];k=6
def lo(i):
    a=[s+'/'+x for x in L[i::k]]
    if a:subprocess.run(['soffice',f'-env:UserInstallation=file:///tmp/lo{i}','--headless','--convert-to','xlsx','--outdir',r]+a,capture_output=True,timeout=280)
with cf.ThreadPoolExecutor(k) as e:list(e.map(lo,range(k)))
E=json.load(open(o+'/esperado.json'));mal=n=0
for i,e in E.items():
    w=load_workbook(f'{r}/{i}.xlsx',data_only=True)['Simulador'];filas=[(x[1].value,x[2].value) for x in w.iter_rows()];ini=next(j for j,x in enumerate(filas) if x[0]=='Resultados');filas=filas[ini:];p=0
    for l,v,fx in e:
        while p<len(filas) and filas[p][0]!=l:p+=1
        if p>=len(filas):print(i,'FALTA',l);mal+=1;p=0;continue
        g=filas[p][1];p+=1;n+=1
        if v is None:ok=g in(None,'')
        elif isinstance(v,(int,float)) and not isinstance(v,bool):ok=isinstance(g,(int,float)) and math.isclose(g,v,rel_tol=1e-6,abs_tol=1e-7)
        else:ok=str(g if g is not None else '')==str(v)
        if not ok:mal+=1;mal<40 and print(i,l,'app',v,'excel',g)
print(len(E),'libros',n,'valores',mal,'diferencias')
