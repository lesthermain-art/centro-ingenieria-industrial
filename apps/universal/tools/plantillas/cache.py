"""Inyecta en cada celda con fórmula el valor calculado por LibreOffice (<v>), para que Excel,
la vista protegida y los visores del teléfono muestren los resultados. Uso: cache.py list.txt workdir"""
import sys, os, re, zipfile, subprocess, shutil, html, json
from lxml import etree
M='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
def sheet_parts(z):
    wb=etree.fromstring(z.read('xl/workbook.xml'))
    rels=etree.fromstring(z.read('xl/_rels/workbook.xml.rels'))
    rm={r.get('Id'):r.get('Target') for r in rels}
    out=[]
    for s in wb.iter('{%s}sheet'%M):
        tg=rm[s.get('{%s}id'%R)]
        tg=tg.lstrip('/'); tg=tg if tg.startswith('xl/') else 'xl/'+tg
        out.append((s.get('name'),tg))
    return out
def lo_values(path):
    z=zipfile.ZipFile(path)
    ss=[]
    if 'xl/sharedStrings.xml' in z.namelist():
        ss=[''.join(si.itertext()) for si in etree.fromstring(z.read('xl/sharedStrings.xml')).findall('{%s}si'%M)]
    vals={}
    for name,part in sheet_parts(z):
        d={}
        root=etree.fromstring(z.read(part))
        for c in root.iter('{%s}c'%M):
            if c.find('{%s}f'%M) is None: continue
            t=c.get('t','n'); v=c.find('{%s}v'%M)
            if t=='inlineStr': val=''.join(c.find('{%s}is'%M).itertext()); t='str'
            elif v is None: continue
            elif t=='s': val=ss[int(v.text)]; t='str'
            else: val=v.text or ''
            d[c.get('r')]=(t,val)
        vals[name]=d
    return vals
def inject(path,vals,out):
    zin=zipfile.ZipFile(path); parts=dict((p,n) for n,p in sheet_parts(zin))
    items=[]; miss=0; tot=0
    for zi in zin.infolist():
        d=zin.read(zi.filename)
        if zi.filename in parts:
            sv=vals.get(parts[zi.filename],{})
            t=d.decode()
            def rep(m):
                nonlocal miss,tot
                attrs,body=m.group(1),m.group(2)
                r=re.search(r' r="([A-Z]+\d+)"',attrs).group(1)
                tot+=1
                if r not in sv: miss+=1; return m.group(0)
                ty,val=sv[r]
                attrs=re.sub(r' t="\w+"','',attrs)
                if ty=='str': attrs+=' t="str"'
                elif ty=='b': attrs+=' t="b"'
                elif ty=='e': attrs+=' t="e"'
                return f'<c{attrs}>{body}<v>{html.escape(val,quote=False)}</v></c>'
            t=re.sub(r'<c( [^>]*)>(<f(?: [^>]*)?>.*?</f>|<f[^>]*/>)(?:<v>.*?</v>|<v/>)?</c>',rep,t,flags=re.S)
            d=t.encode()
        items.append((zi,d))
    zin.close()
    tmp=out+'.tmp'
    with zipfile.ZipFile(tmp,'w',zipfile.ZIP_DEFLATED) as z:
        for zi,d in items:
            zi2=zipfile.ZipInfo(zi.filename,zi.date_time); zi2.compress_type=zipfile.ZIP_DEFLATED; z.writestr(zi2,d)
    os.replace(tmp,out)
    return tot,miss
if __name__=='__main__':
    files=[f for f in open(sys.argv[1]).read().split('\n') if f.strip()]
    W=sys.argv[2]; os.makedirs(W+'/in',exist_ok=True); os.makedirs(W+'/out',exist_ok=True)
    for i,f in enumerate(files): shutil.copy(f,f'{W}/in/{i:04d}.xlsx')
    todo=[f'{W}/in/{i:04d}.xlsx' for i in range(len(files)) if not os.path.exists(f'{W}/out/{i:04d}.xlsx')]
    for k in range(0,len(todo),25):
        subprocess.run(['soffice','--headless','--calc','--convert-to','xlsx:Calc MS Excel 2007 XML','--outdir',W+'/out']+todo[k:k+25],capture_output=True,timeout=1800)
        print('lo',k,flush=True)
    rep={}
    for i,f in enumerate(files):
        o=f'{W}/out/{i:04d}.xlsx'
        if not os.path.exists(o): rep[f]='NO LO OUTPUT'; continue
        rep[f]=inject(f,lo_values(o),f)
    json.dump(rep,open(W+'/report.json','w'),ensure_ascii=False,indent=0)
    bad={k:v for k,v in rep.items() if isinstance(v,str) or v[1]}
    print('done',len(rep),'with misses',len(bad))
