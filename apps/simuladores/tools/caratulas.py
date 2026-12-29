"""Recorta y comprime las carátulas tomadas por caratulas.js en datos/caratulas.json"""
import sys, os, io, json, base64
from PIL import Image
o = sys.argv[1]; d = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'datos/caratulas.json'); r = json.load(open(d)) if os.path.exists(d) else {}
for f in sorted(os.listdir(o)):
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join(o, f)).convert('RGB'); w, h = im.size; k = 1.8; W = min(w, int(h * k)); H = int(W / k); im = im.crop(((w - W) // 2, 0, (w + W) // 2, H)).resize((540, 300), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=74, method=6); r[f[:-4]] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
json.dump(r, open(d, 'w'), separators=(',', ':')); print(len(r), 'carátulas,', os.path.getsize(d) // 1024, 'KB')
