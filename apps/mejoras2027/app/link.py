"""arma $S/l (forma del enlace) desde $S/w y compara con lo publicado"""
import os,json,hashlib,re,glob,shutil,subprocess,sys
S='/tmp/claude-0/-home-user/08fc2e47-b689-595c-902c-66140787f843/scratchpad';W=S+'/w';L='/home/user/l';shutil.rmtree(L,ignore_errors=True)
J=json.load(open('/home/user/centro-ingenieria-industrial/apps/universal/hud/laminas.json'))
for r,_,fs in os.walk(W):
    for f in fs:
        a=os.path.join(r,f);q=os.path.relpath(a,W)
        if q.startswith('pg/') and f[:-5] in J: continue
        if q.startswith('xl/') and f.endswith('.js'):
            t=open(a,encoding='utf8').read();i=t.index(']=')+2;q=q[:-3]+'.json';b=t[i:].rstrip();b=b[:-1] if b.endswith(';') else b;o=os.path.join(L,q);os.makedirs(os.path.dirname(o),exist_ok=True);open(o,'w',encoding='utf8').write(b);continue
        o=os.path.join(L,q);os.makedirs(os.path.dirname(o),exist_ok=True);shutil.copy(a,o) if q!='index.html' else shutil.copy(a,o)
subprocess.run(['python3','/home/user/centro-ingenieria-industrial/apps/universal/hud/enlace.py',L+'/index.html'],check=True)
s=open(sys.argv[1]).read();i=s.index('{"version_note');V={f['path']:f.get('sha256') for f in json.JSONDecoder().raw_decode(s[i:])[0]['files']}
N={os.path.relpath(os.path.join(r,f),L):os.path.join(r,f) for r,_,fs in os.walk(L) for f in fs}
C=[q for q in sorted(N) if V.get(q)!=hashlib.sha256(open(N[q],'rb').read()).hexdigest()];R=[q for q in V if q not in N]
t=sum(os.path.getsize(p) for p in N.values());print('total',t/2**20,'archivos',len(N),'cambian',len(C),sum(os.path.getsize(N[q]) for q in C)/2**20)
print(' '.join(C));print('quitar',json.dumps(R))
