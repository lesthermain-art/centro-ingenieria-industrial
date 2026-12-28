"""python3 tools/imagenes.py <APP_UNIVERSAL>: imágenes de fórmulas de las plantillas del Libro 1, con paleta reducida"""
import sys,re,json,base64,io,glob
from PIL import Image
A=sys.argv[1];D=__file__.rsplit('/',2)[0]+'/datos/';I={}
for f in sorted(glob.glob(A+'/xl/l01_i*.js')):
    t=open(f,encoding='utf-8').read()
    for k,v in re.findall(r'"([\w.-]+)":"([A-Za-z0-9+/=]{40,})"',t):I[k]=v
us=set()
for f in glob.glob(D+'xl/l01-*.json'):us|=set(json.load(open(f))['m'].values())
o={};a=b=0
for k in us:
    r=base64.b64decode(I[k]);a+=len(r);im=Image.open(io.BytesIO(r));q=r
    if im.format=='PNG':
        im=im.convert('RGBA').quantize(24,method=Image.Quantize.FASTOCTREE);s=io.BytesIO();im.save(s,'PNG',optimize=True)
        if s.tell()<len(r):q=s.getvalue()
    b+=len(q);o[k]=base64.b64encode(q).decode()
json.dump(o,open(D+'xl_img.json','w'));print(len(o),a,b)
