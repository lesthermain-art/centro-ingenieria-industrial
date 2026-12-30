# reduce imágenes para la edición de un solo archivo: calc -> webp; xl -> jpg/png más livianas
import re,glob,base64,io,os,json,sys
from multiprocessing import Pool
from PIL import Image
B=sys.argv[1].rstrip('/')+'/';O=sys.argv[2].rstrip('/')+'/'  # carpeta de la app, carpeta de trabajo
def aweb(b):
    im=Image.open(io.BytesIO(b)); w,h=im.size
    if max(w,h)>900: im.thumbnail((900,900),Image.LANCZOS)
    o=io.BytesIO(); im.convert('RGB').save(o,'WEBP',quality=62,method=6); return o.getvalue()
def calc(f):
    s=open(f,encoding='utf8').read()
    def r(m):
        b=base64.b64decode(m[1]); n=aweb(b)
        return 'data:image/webp;base64,'+base64.b64encode(n).decode() if len(n)<len(b) else m[0]
    s=re.sub(r'data:image/jpeg;base64,([A-Za-z0-9+/=]+)',r,s); open(O+'calc/'+os.path.basename(f),'w',encoding='utf8').write(s); return len(s)
def xl(f):
    s=open(f).read();j=json.loads(s[s.index(']=')+2:-1]);r={}
    for k,v in j.items():
        b=base64.b64decode(v); im=Image.open(io.BytesIO(b)); fm=im.format; o=io.BytesIO()
        if max(im.size)>560: im.thumbnail((560,560),Image.LANCZOS)
        if fm=='JPEG': im.convert('RGB').save(o,'JPEG',quality=50,optimize=True,progressive=True)
        else:
            if im.mode not in('P',): im=im.convert('RGBA').quantize(64,method=Image.Quantize.FASTOCTREE)
            im.save(o,'PNG',optimize=True)
        n=o.getvalue(); r[k]=n if len(n)<len(b) else b
    json.dump({k:base64.b64encode(v).decode() for k,v in r.items()},open(O+'xli/'+os.path.basename(f)[:-3]+'.json','w')); return sum(map(len,r.values()))
if __name__=='__main__':
    os.makedirs(O+'calc',exist_ok=True);os.makedirs(O+'xli',exist_ok=True)
    with Pool(4) as p:
        print('calc',sum(p.map(calc,sorted(glob.glob(B+'calc/*.html')),1))); print('xl img',sum(p.map(xl,sorted(glob.glob(B+'xl/*_i*.js')),1)))
