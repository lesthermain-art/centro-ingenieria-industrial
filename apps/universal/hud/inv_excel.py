import openpyxl,glob,json,os,sys
from multiprocessing import Pool
B=os.environ['S']+'/xl/ENTREGA_FINAL/01_LIBROS'
def f(p):
    try: wb=openpyxl.load_workbook(p)
    except Exception as e: return p,{'err':str(e)}
    o={}
    for ws in wb:
        if ws.sheet_state!='visible': continue
        L=[]
        for row in ws.iter_rows():
            for c in row:
                if type(c).__name__=='MergedCell': continue
                if c.protection and not c.protection.locked and c.has_style:
                    lab=''
                    for k in range(c.column-1,0,-1):
                        v=ws.cell(c.row,k).value
                        if isinstance(v,str) and len(v)>3 and not v.startswith('='): lab=v;break
                    L.append([c.coordinate,c.value if isinstance(c.value,(int,float,str)) else (str(c.value) if c.value is not None else None),lab[:90]])
        if L: o[ws.title]=L[:1500]
    return p,{'prot':[ws.title for ws in wb if ws.protection.sheet],'hojas':wb.sheetnames,'in':o}
if __name__=='__main__':
    ps=[p for p in glob.glob(B+'/**/*.xlsx',recursive=True) if not os.path.basename(p).startswith('00_')]
    with Pool() as P: r=dict(P.imap_unordered(f,ps,4))
    json.dump({k[len(B)+1:]:v for k,v in r.items()},open(os.environ['S']+'/xinv.json','w'),ensure_ascii=False)
    print(len(r),sum('err' in v for v in r.values()))
