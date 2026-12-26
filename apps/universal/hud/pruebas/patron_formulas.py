import json,glob,re,zlib,base64,collections,html
pats={'texto_comodin':r'(?:COUNTIFS?|SUMIFS?|AVERAGEIFS?|MATCH|COUNTIF)\([^()]*"(?:\?\*|\*\?|\*|&lt;&gt;\*)"','istext':r'ISTEXT\([^()]*\)'}
for f in sorted(glob.glob('/home/user/b/app/APP_UNIVERSAL/xl/*.json')):
  if '_i' in f: continue
  for k,q in json.load(open(f)).items():
    if not isinstance(q,dict) or 'z' not in q: continue
    b=base64.b64decode(q['z'])
    for w in (-15,15,31):
      try: s=zlib.decompress(b,w).decode('utf8','replace');break
      except Exception: s=None
    if s is None: print('no pude',f,k);continue
    s=html.unescape("\n".join(x for x in json.loads(s).values() if isinstance(x,str)))
    for n,p in pats.items():
      m=re.findall(p,s)
      if m: print(f.split('/')[-1],k,n,len(m),collections.Counter(m).most_common(3))
