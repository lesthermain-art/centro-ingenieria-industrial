"""Compara los resultados de la app con los del Excel recalculado: cada numero de la app debe aparecer en la hoja (con el redondeo mostrado)."""
import json,os,sys,glob,re,openpyxl,collections
from multiprocessing import Pool
S=os.environ['S'];T=sys.argv[1];E=json.load(open(f'{S}/{T}.json'))
def num(s):
    if re.search(r'\d\s+\d',str(s)) and not re.match(r'^\s*\d{1,3}( \d{3})+(\.\d+)?\s*$',str(s)): return None
    s=str(s).replace('−','-').replace(' ','').replace('\xa0','').replace(' ','');m=re.match(r'^(Q|US\$|\$)?([-+]?[\d,]*\.?\d+)(e[-+]?\d+|[×x]10\^?(-?\d+))?(%)?$',s,re.I)
    if not m or not re.search(r'\d',m[2]): return None
    v=m[2].replace(',','');d=len(v.split('.')[1]) if '.' in v else 0;x=float(v)
    ex=int(m[4]) if m[4] else int(m[3][1:]) if m[3] else 0
    return x*10**ex,0.5000001*10**(ex-d)
def f(p):
    id=os.path.basename(p)[:-5];e=E.get(id)
    if not e: return id,None
    wb=openpyxl.load_workbook(p,data_only=True);ns=[];er=0;tx=set()
    vis=[ws for ws in wb if ws.sheet_state=='visible'] 
    if id.startswith('titan'): vis=[ws for ws in wb if ws.title.split()[0]==id[6:]]
    for ws in vis:
        for r in ws.iter_rows(values_only=True):
            for v in r:
                if isinstance(v,(int,float)) and not isinstance(v,bool): ns.append(v)
                elif isinstance(v,str):
                    if v.startswith('#') and v[1:4].isupper(): er+=1
                    tx.add(v.strip())
    ns.sort();import bisect
    ok=0;mal=[]
    for r in e.get('r') or []:
        q=num(r[2])
        if q is None: continue
        x,t=q;t=max(t,abs(x)*1e-6);h=False
        for k in (1,.01,100):
            i=bisect.bisect_left(ns,(x-t)*k-1e-12)
            if i<len(ns) and ns[i]<=(x+t)*k+1e-12: h=True;break
        if h or any(str(r[2]) in z for z in tx if len(str(r[2]))>2): ok+=1
        else: mal.append((r[0][:40],r[2]))
    return id,(ok,mal,er,e['p'],e['nv'])
if __name__=='__main__':
    ps=[p for i in range(4) for p in glob.glob(f'{S}/{T}/o{i}/*.xlsx')]
    if T=='e2e': ps=[p for p in ps if '/l01_' not in p]
    with Pool() as P: R=dict(P.imap_unordered(f,ps,4))
    R={k:v for k,v in R.items() if v}
    b={k:v for k,v in R.items() if v[1] or v[2] or v[3]!=v[4]};z=[k for k,v in R.items() if not v[0] and not v[1]]
    print(len(R),'archivos; resultados iguales',sum(v[0] for v in R.values()),'distintos',sum(len(v[1]) for v in R.values()),'con errores',sum(v[2]>0 for v in R.values()))
    print('con diferencia',len(b),collections.Counter(k.split('_')[0] for k in b));print('sin comparar',len(z),collections.Counter(k.split('_')[0] for k in z),z[:12])
    json.dump(b,open(f'{S}/{T}_dif.json','w'),ensure_ascii=False)
    for k,v in list(b.items())[:int(sys.argv[2]) if len(sys.argv)>2 else 25]: print(k,v[0],str(v[1][:3])[:230],v[2:])
