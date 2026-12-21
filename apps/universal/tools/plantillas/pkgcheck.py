import re,zipfile,sys,posixpath,collections
def check(f):
    z=zipfile.ZipFile(f); names=set(z.namelist()); out=[]
    ct=z.read('[Content_Types].xml').decode()
    defaults=set(re.findall(r'<Default Extension="([^"]+)"',ct)); overrides=set(re.findall(r'<Override PartName="([^"]+)"',ct))
    for n in names:
        if n.endswith('/'): continue
        if '/'+n not in overrides and n.rsplit('.',1)[-1] not in defaults: out.append('noCT '+n)
    for o in overrides:
        if o.lstrip('/') not in names: out.append('CT-missing '+o)
    for n in names:
        if n.endswith('.rels'):
            base=posixpath.dirname(posixpath.dirname(n))
            src=posixpath.join(base,posixpath.basename(n)[:-5])
            rels=z.read(n).decode()
            ids=dict(re.findall(r'<Relationship [^>]*?Id="([^"]+)"[^>]*?Target="([^"]+)"',rels))
            ids.update({b:a for a,b in re.findall(r'<Relationship [^>]*?Target="([^"]+)"[^>]*?Id="([^"]+)"',rels)})
            for i,tg in ids.items():
                if 'TargetMode="External"' in rels and re.search(r'Id="%s"[^>]*External|External[^>]*Id="%s"'%(i,i),rels): continue
                p=tg.lstrip('/') if tg.startswith('/') else posixpath.normpath(posixpath.join(base,tg))
                if p not in names and not tg.startswith('http'): out.append(f'rel-missing {n} {tg}')
            if src in names and src.endswith('.xml'):
                s=z.read(src).decode()
                for rid in re.findall(r'r:id="([^"]+)"',s):
                    if rid not in ids: out.append(f'rid-missing {src} {rid}')
                if 'worksheets/sheet' in src:
                    if 'comments' in rels and '<legacyDrawing' not in s: out.append('no legacyDrawing '+src)
                    if '/drawing"' in rels or 'relationships/drawing"' in rels:
                        if '<drawing ' not in s: out.append('no drawing el '+src)
    return out
if __name__=='__main__':
    c=collections.Counter();ex={}
    for f in open(sys.argv[1]).read().split('\n'):
        if f.strip():
            for e in check(f): k=re.sub(r'\d+','N',e); c[k]+=1; ex.setdefault(k,f.split('/')[-1])
    print(c.most_common(20)); print(ex)
