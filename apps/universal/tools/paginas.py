# Renderiza cada libro a láminas WebP de 8 páginas (una imagen por lámina) para el lector de la app
import os, sys, subprocess, glob, json
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
B='/tmp/claude-0/books'; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/pg'); os.makedirs(OUT,exist_ok=True)
N=16
def tam(f):
    o=subprocess.run(['pdfinfo',f],capture_output=True,text=True).stdout
    for l in o.splitlines():
        if l.startswith('Page size'):
            w,h=float(l.split()[2]),float(l.split()[4]); break
    W=760 if h>=w else 980; return W, round(W*h/w)
def libro(f):
    k=f[:-4]; W,H=tam(f"{B}/{f}"); tmp=f'{B}/r_{k}'; os.makedirs(tmp,exist_ok=True)
    if not glob.glob(tmp+'/*.jpg'):
        subprocess.run(['pdftoppm','-scale-to-x',str(W),'-scale-to-y',str(H),'-jpeg','-jpegopt','quality=92',f'{B}/{f}',tmp+'/p'],stderr=subprocess.DEVNULL)
    ps=sorted(glob.glob(tmp+'/p-*.jpg'))
    n=min(N,16383//H)
    for i in range(0,len(ps),n):
        g=ps[i:i+n]; im=Image.new('RGB',(W,H*n),'white')
        for j,p in enumerate(g): im.paste(Image.open(p).convert('RGB').resize((W,H)),(0,j*H))
        im.save(f'{OUT}/{k}_{i//n:03d}.webp','WEBP',quality=48,method=4)
    return k,len(ps),W,H,n
with ThreadPoolExecutor(4) as ex:
    res=list(ex.map(libro,sorted(x for x in os.listdir(B) if x.endswith('.pdf'))))
json.dump({k:{'n':c,'w':W,'h':H,'per':n} for k,c,W,H,n in res},open(os.path.join(OUT,'../paginas.json'),'w'))
print(res)
