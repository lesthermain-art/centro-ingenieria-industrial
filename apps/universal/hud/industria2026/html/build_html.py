import json, sys
H = '/home/user/n/html/'; T = '/home/user/n/tools/'
t = open(H + 'template.html', encoding='utf8').read()
rt = open(H + 'runtime.js', encoding='utf8').read().replace("if (typeof module !== 'undefined')", "if (false)")
data = json.load(open('/home/user/n/out/calcs.json'))
# ilustraciones: esquemas del libro y fotos anotadas, comprimidas para la web
import base64, io, os
sys.path.insert(0, '/home/user/n/calc')
import imgmap
from PIL import Image
data['imgs'] = {}
for c in data['calcs']:
    c['imgs'] = []
    for key in imgmap.MAP.get(c['code'], []):
        src = os.path.join(imgmap.DIAG, key + '.png')
        if not os.path.exists(src): src = os.path.join(imgmap.WEB, key + '_ann.jpg')
        if not os.path.exists(src): continue
        if key not in data['imgs']:
            im = Image.open(src).convert('RGB'); k = min(1, 900 / im.width)
            im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
            b = io.BytesIO(); im.save(b, 'JPEG', quality=72, optimize=True, progressive=True)
            data['imgs'][key] = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
        c['imgs'].append([key, imgmap.CAP.get(key, '') + ' ' + imgmap.credit(key)])
s = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
tema = open(T + 'tema/comun.css', encoding='utf8').read() + open(T + 'tema/f04.css', encoding='utf8').read()
out = (t.replace('/*__RUNTIME__*/', rt).replace('/*__DATA__*/', s).replace('/*__VIZ__*/', open(H + 'viz.js', encoding='utf8').read())
        .replace('/*__VIZCSS__*/', open(H + 'viz.css', encoding='utf8').read()).replace('/*__TEMA__*/', tema))
home = '<script id="tu-home-js">document.getElementById("tu-home").addEventListener("click",function(){location.hash="";});</script>'
out = out.replace('</body>', open(T + 'pretty.js', encoding='utf8').read().replace("var SKIP='script,", "var SKIP='svg,script,") + home + '</body>', 1)
p = sys.argv[1] if len(sys.argv) > 1 else '/home/user/n/out/CALCULADORAS_INDUSTRIA_2026_FINAL.html'
open(p, 'w', encoding='utf8').write(out); print(p, len(out)//1024, 'KB')
