"""python3 tests/excel_u.py <carpeta>: borra los valores guardados, recalcula en LibreOffice y compara con el simulador, por nombre definido"""
import sys,os,re,json,zipfile,subprocess,glob,math,concurrent.futures as cf
from openpyxl import load_workbook
o=sys.argv[1];s=o+'/sin';r=o+'/rec';os.makedirs(s,exist_ok=True);os.makedirs(r,exist_ok=True);E=json.load(open(o+'/esperado.json'))
for i in E:
    with zipfile.ZipFile(f'{o}/{i}.xlsx') as z,zipfile.ZipFile(f'{s}/{i}.xlsx','w') as q:
        for n in z.namelist():
            d=z.read(n)
            if 'worksheets/sheet' in n:d=re.sub(rb'</f><v>[^<]*</v>',b'</f>',d)
            q.writestr(n,d)
L=[i+'.xlsx' for i in E if not os.path.exists(f'{r}/{i}.xlsx')];k=4;P=[L[a:a+25] for a in range(0,len(L),25)]
def lo(j):
    n,a=j;subprocess.run(['soffice',f'-env:UserInstallation=file:///tmp/lo{n%k}_{os.getpid()}','--headless','--convert-to','xlsx','--outdir',r]+[s+'/'+x for x in a],capture_output=True,timeout=400)
def fila(n):
    for j in range(n,len(P),k):lo((j,P[j]))
with cf.ThreadPoolExecutor(k) as e:list(e.map(fila,range(k)))
mal=n=0;ML={}
def igual(g,v):
    if v in(None,'','–'):return g in(None,'')
    if isinstance(v,bool) or isinstance(g,bool):return str(g)==str(v)
    if isinstance(v,(int,float)):return isinstance(g,(int,float)) and math.isclose(g,v,rel_tol=1e-6,abs_tol=1e-9)
    if str(g)==str(v):return True
    a=[float(x) for x in re.findall(r'-?\d+\.?\d*(?:[eE][-+]?\d+)?',str(g))];b=[float(x) for x in re.findall(r'-?\d+\.?\d*(?:[eE][-+]?\d+)?',str(v))];return len(a)==len(b)>0 and re.sub(r'[\d.eE+-]','',str(g))==re.sub(r'[\d.eE+-]','',str(v)) and all(math.isclose(x,y,rel_tol=1e-6,abs_tol=1e-6) for x,y in zip(a,b))
for i,e in E.items():
    try:w=load_workbook(f'{r}/{i}.xlsx',data_only=True)['Simulador']
    except Exception as x:print(i,'NO ABRE',x);mal+=1;continue
    F=[(x[1].value,x[2].value) for x in w.iter_rows()];ini=next(j for j,x in enumerate(F) if x[0]=='Resultados');F=F[ini:];vi=next((j for j,x in enumerate(F) if x[0]=='Verificaciones'),len(F));R={}
    for l,g in F[:vi]:R.setdefault(str(l),[]).append(g)
    S=[g for l,g in F[vi+2:] if l and not str(l).startswith('Las filas con')];m=[]
    for q,l,v in e:
        n+=1
        if q[0]=='#':g=S[int(q[1:])] if int(q[1:])<len(S) else 'FALTA'
        else:
            z=R.get(str(l),[]);g=next((x for x in z if igual(x,v)),z[0] if z else 'FALTA')
        if not igual(g,v):m.append((l[:50],v,g))
    if m:mal+=len(m);ML[i]=m
for i,m in list(ML.items())[:60]:print(i,len(m),m[0])
print(len(E),'libros',n,'valores',mal,'diferencias en',len(ML),'libros')
