# Convierte cada PDF de libro en JSON legible en la app: páginas en párrafos + índice (marcadores del PDF)
import json, re, sys, os, pypdf
B='/tmp/claude-0/books'; OUT=os.path.join(os.path.dirname(__file__),'../src/libros')
def parrafos(t):
    t=t.replace('\u00ad','')
    out=[]
    for blk in re.split(r'\n\s*\n', t):
        ls=[l.strip() for l in blk.split('\n') if l.strip()]
        if not ls: continue
        s=''
        for l in ls:
            if s.endswith('-') and l[:1].islower(): s=s[:-1]+l
            elif s: s+=' '+l
            else: s=l
        s=re.sub(r'\s+',' ',s)
        if re.fullmatch(r'\d{1,4}',s): continue  # número de página suelto
        out.append(s)
    return out
def toc(pdf):
    r=pypdf.PdfReader(pdf); res=[]
    def walk(o,lv):
        for x in o:
            if isinstance(x,list): walk(x,lv+1)
            else:
                try: res.append([lv,re.sub(r'\s+',' ',x.title).strip(),r.get_destination_page_number(x)+1])
                except Exception: pass
    try: walk(r.outline,0)
    except Exception: pass
    return res
for f in sorted(os.listdir(B)):
    if not f.endswith('.pdf'): continue
    k=f[:-4]; txt=open(f'{B}/txt/{f}.txt',encoding='utf-8',errors='replace').read().split('\f')
    if txt and not txt[-1].strip(): txt=txt[:-1]
    pages=[parrafos(p) for p in txt]
    d={'id':k,'toc':toc(f'{B}/{f}'),'pages':pages}
    json.dump(d,open(f'{OUT}/{k}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    vac=sum(1 for p in pages if sum(len(x) for x in p)<40)
    print(k,len(pages),'toc',len(d['toc']),'vacias',vac, os.path.getsize(f'{OUT}/{k}.json')//1024,'K')
