import json,zlib,base64,re,zipfile,sys,glob,os
N=0
def fx(s,esc):
  global N
  s,n=re.subn(r'COUNTIF\((\$B\$\d+:\$B\$\d+),'+re.escape(esc)+r'\?\*'+re.escape(esc)+r'\)',r'SUMPRODUCT(--(LEN(\1)>0))'.replace('>','&gt;'),s);N+=n;return s
p='/home/user/b/app/APP_UNIVERSAL/xl/l01.json';j=json.load(open(p));q=j['II.7.6'];d=json.loads(zlib.decompress(base64.b64decode(q['z']),-15))
for k in d:
  if isinstance(d[k],str):
    d[k]=fx(d[k],'"');d[k]=fx(d[k],'&quot;')
c=zlib.compressobj(9,zlib.DEFLATED,-15);q['z']=base64.b64encode(c.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode())+c.flush()).decode()
print('plantilla',N);assert N==2
raw=open(p,encoding='utf8').read();open(p,'w',encoding='utf8').write(json.dumps(j,ensure_ascii='\\u' in raw[:5000],separators=(',',':')))
for f in glob.glob('/home/user/c/orig_xlsx/**/II.7.6_*.xlsx',recursive=True):
  N=0;a=zipfile.ZipFile(f);t=f+'.t'
  with zipfile.ZipFile(t,'w') as z:
    for i in a.infolist():
      b=a.read(i)
      if i.filename.startswith('xl/worksheets/sheet'): s=b.decode('utf8');s=fx(fx(s,'"'),'&quot;');b=s.encode()
      z.writestr(i,b,compress_type=zipfile.ZIP_DEFLATED)
  os.replace(t,f);print(f,N)
