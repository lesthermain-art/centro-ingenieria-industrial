import json,re,glob,hashlib,os
S='/tmp/claude-0/-home-user/08fc2e47-b689-595c-902c-66140787f843/scratchpad'
h={}
for F in glob.glob('/root/.claude/projects/*/08fc2e47*.jsonl'):
  for l in open(F):
    if 'opaque_id' in l:
        L=l.replace('\\"','"')
        for m in re.finditer(r'"opaque_id":"([0-9a-f]{32})".{0,260}?"sha256":"([0-9a-f]{64})"',L): h[m[2]]=m[1]
print(len(h))
P='/home/user/centro-ingenieria-industrial/apps/universal/hud/laminas.json';J=json.load(open(P));n=len(J)
for f in sorted(glob.glob(S+'/w/pg/*.webp')):
    k=os.path.basename(f)[:-5];x=hashlib.sha256(open(f,'rb').read()).hexdigest()
    if x in h: J[k]=h[x]
print(n,len(J));json.dump(dict(sorted(J.items())),open(P,'w'),indent=0,separators=(',',': '))
