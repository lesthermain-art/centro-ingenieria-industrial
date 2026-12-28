"""python3 tests/tablas_u.py <carpeta>: borra los valores guardados, recalcula en LibreOffice y busca cada resultado junto a su rótulo"""
import sys,os,re,json,zipfile,subprocess,math,unicodedata,concurrent.futures as cf
from openpyxl import load_workbook
o=sys.argv[1];s=o+'/sin';r=o+'/rec';os.makedirs(s,exist_ok=True);os.makedirs(r,exist_ok=True);E=json.load(open(o+'/esperado.json'))
for i in E:
    if os.path.exists(f'{s}/{i}.xlsx'):continue
    with zipfile.ZipFile(f'{o}/{i}.xlsx') as z,zipfile.ZipFile(f'{s}/{i}.xlsx','w',zipfile.ZIP_DEFLATED) as q:
        for n in z.namelist():
            d=z.read(n)
            if 'worksheets/sheet' in n:d=re.sub(rb'(</f>|<f\b[^>]*/>)\s*<v>[^<]*</v>',rb'\1',d)
            q.writestr(n,d)
L=[i+'.xlsx' for i in E if not os.path.exists(f'{r}/{i}.xlsx')];k=4;P=[L[a:a+10] for a in range(0,len(L),10)]
def fila(n):
    for j in range(n,len(P),k):subprocess.run(['soffice',f'-env:UserInstallation=file:///tmp/lt{n}_{os.getpid()}','--headless','--convert-to','xlsx','--outdir',r]+[s+'/'+x for x in P[j]],capture_output=True,timeout=900)
with cf.ThreadPoolExecutor(k) as e:list(e.map(fila,range(k)))
nz=lambda t:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',str(t).lower()).encode('ascii','ignore').decode())
def ig(g,v,pc):
    if v in(None,''):return not isinstance(g,(int,float))
    if isinstance(v,(int,float)):return isinstance(g,(int,float)) and any(math.isclose(g*f,v,rel_tol=1e-6,abs_tol=2e-7) for f in((100,1) if pc else (1,100)))
    return nz(g)==nz(v) or bool(nz(v)) and nz(v)[:40]==nz(g)[:40] or hasattr(g,'strftime') and g.strftime('%d/%m/%Y')==v
mal=n=sin=0
for i,e in E.items():
    try:w=load_workbook(f'{r}/{i}.xlsx',data_only=True)
    except Exception as x:print(i,'NO ABRE',x);mal+=1;continue
    hs=[w[x] for x in w.sheetnames];F={};err=0
    for h in hs:
        for f in h.iter_rows(max_row=400,max_col=30):
            c=[x.value for x in f if x.value is not None];err+=sum(isinstance(x,str) and bool(re.match(r'#(DIV|VALUE|REF|NAME|NUM)',x)) for x in c)
            for j,x in enumerate(c):
                if isinstance(x,str) and len(x)<200:F.setdefault(nz(x),[]).append(c[j+1:])
    m=[f'{err} errores visibles'] if err else []
    for q,l,v,ce,pc in e:
        n+=1
        if ce and 'Calculadora' in w.sheetnames:
            g=w['Calculadora'][ce].value
            if not ig(g,v,pc) and not any(ig(x,v,pc) for f in F.get(nz(l),[]) for x in f):m.append((l[:30],v,g))
            continue
        K=F.get(nz(l)) or next((a for b,a in F.items() if len(b)>8 and (b.startswith(nz(l)[:28]) or nz(l).startswith(b))),None)
        if not K:sin+=1;m.append((l[:30],'sin rótulo'));continue
        if not any(ig(x,v,pc) for f in K for x in (f or [None])):m.append((l[:30],v,[f[:2] for f in K][:2]))
    if m:mal+=1;print(i,str(m)[:330])
print(len(E),'libros',n,'valores;',mal,'libros con diferencias;',sin,'sin rótulo')
