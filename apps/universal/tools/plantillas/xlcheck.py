import sys, zipfile, re, os, json
from lxml import etree
X='/home/user/xsd/'
_s={}
def schema(n):
    if n not in _s: _s[n]=etree.XMLSchema(etree.parse(X+n))
    return _s[n]
MAP=[(r'xl/worksheets/sheet\d+\.xml','sml.xsd'),(r'xl/workbook\.xml','sml.xsd'),(r'xl/styles\.xml','sml.xsd'),
     (r'xl/comments.*\.xml','sml.xsd'),(r'xl/sharedStrings\.xml','sml.xsd'),(r'xl/charts/chart\d+\.xml','dml-chart.xsd'),
     (r'xl/drawings/drawing\d+\.xml','dml-spreadsheetDrawing.xsd')]
def check(path):
    out=[]
    z=zipfile.ZipFile(path)
    names=z.namelist()
    nocache=0; nform=0
    for n in names:
        data=z.read(n)
        for pat,xs in MAP:
            if re.fullmatch(pat,n):
                try:
                    doc=etree.fromstring(data)
                    s=schema(xs)
                    if not s.validate(doc) and [1 for e in s.error_log if "XML/1998/namespace" not in str(e.message)]:
                        errs=[str(e.message)[:300] for e in s.error_log if "XML/1998/namespace" not in str(e.message)][:3]
                        out.append(f'XSD {n}: '+' | '.join(errs))
                except Exception as e: out.append(f'PARSE {n}: {e}')
        if re.fullmatch(r'xl/worksheets/sheet\d+\.xml',n):
            t=data.decode('utf8')
            for m in re.finditer(r'<f(?: [^>]*)?>(.*?)</f>',t,re.S):
                nform+=1
                f=etree.fromstring('<a>'+m.group(1)+'</a>').text or ''
                if len(f)>8000: out.append(f'FORMULA>8k {n} len={len(f)}')
            for m in re.finditer(r'<c [^>]*>(<f[^>]*>.*?</f>|<f[^>]*/>)(?!<v>)',t,re.S): nocache+=1
            for m in re.finditer(r'<formula1>(.*?)</formula1>',t,re.S):
                v=etree.fromstring('<a>'+m.group(1)+'</a>').text or ''
                if v.startswith('"') and len(v)>257: out.append(f'DVLIST>255 {n} len={len(v)}')
    return out,nform,nocache
if __name__=='__main__':
    res={}
    files=[l.strip() for l in open(sys.argv[1])]
    for f in files:
        o,nf,nc=check(f); res[f]={'err':o,'nform':nf,'nocache':nc}
    json.dump(res,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
    bad=[f for f in res if res[f]['err']]
    print('files',len(res),'bad',len(bad),'nocache_files',sum(1 for f in res if res[f]['nocache']))
    from collections import Counter
    c=Counter(e.split(':')[0].split(' ')[0]+' '+e.split(' ',2)[1].split('/')[-1][:12] for f in bad for e in res[f]['err'])
    print(c.most_common(20))
