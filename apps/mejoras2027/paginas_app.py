"""Pasa a la app los libros corregidos: texto, índice y láminas de las páginas que cambiaron. Uso: paginas_app.py <app> <pdf nuevos> <pdf viejos dir raíz ENTREGA 01_LIBROS>"""
import sys, re, json, glob, os, subprocess, io, pymupdf
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from anexo_ids import IDS
W, NU, VI = sys.argv[1:4]; PER, w, h = 16, 760, 984
exec(re.search(r'def parrafos.*?return out', open(os.path.dirname(os.path.abspath(__file__)) + '/../universal/tools/libros.py', encoding='utf8').read(), re.S)[0])
txt = lambda f: subprocess.run(['pdftotext', f, '-'], capture_output=True, text=True).stdout.split('\f')[:-1]
F = open(W + '/datos.js', encoding='utf8').read(); D = json.loads(F[F.index('{'):F.rindex('}') + 1]); M = open(W + '/datos_mas.js', encoding='utf8').read(); MD = json.loads(M[M.index('{'):M.rindex('}') + 1])
cam = {}
for b in IDS:
    nue = f'{NU}/{b:02d}.pdf'; vie = sorted(glob.glob(f'{VI}/{b:02d}_*/*.pdf'))[0]; a, c = txt(vie), txt(nue); k = f'b{b:02d}'
    P = [i for i in range(len(c)) if i >= len(a) or a[i] != c[i]]
    L = open(f'{W}/lib/{k}.js', encoding='utf8').read(); i, j = L.index('{'), L.rindex('}') + 1; J = json.loads(L[i:j])
    igual = sum(parrafos(a[x]) == J['pages'][x] for x in range(0, len(a), 7)); print(k, len(a), len(c), 'iguales', igual, 'de', len(range(0, len(a), 7)), [x + 1 for x in P])
    for x in P:
        q = parrafos(c[x])
        if x < len(J['pages']): J['pages'][x] = q
        else: J['pages'].append(q)
    d = pymupdf.open(nue); toc = [[l - 1, re.sub(r'\s+', ' ', t).strip(), p] for l, t, p in d.get_toc()]
    J['toc'] = toc; open(f'{W}/lib/{k}.js', 'w', encoding='utf8').write(L[:i] + json.dumps(J, ensure_ascii=False, separators=(',', ':')) + L[j:])
    lib = next(l for l in D['libros'] if l['id'] == k); lib['np'] = len(c)
    for s in sorted({x // PER for x in P}):
        im = Image.new('RGB', (w, h * PER), 'white')
        for x in range(s * PER, min(len(c), s * PER + PER)):
            r = d[x].rect; pm = d[x].get_pixmap(matrix=pymupdf.Matrix(w * 1.0 / r.width, w * 1.0 / r.width), alpha=False); g = Image.open(io.BytesIO(pm.tobytes('ppm'))); im.paste(g.resize((w, h), Image.LANCZOS) if g.size != (w, h) else g, (0, (x - s * PER) * h))
        im.save(f'{W}/pg/{k}_{s:03d}.webp', 'WEBP', quality=48, method=4); cam.setdefault(k, []).append(s)
for k in list(MD.get('toc', {}) if isinstance(MD.get('toc'), dict) else []): pass
print(type(MD['toc']), str(MD['toc'])[:300]); json.dump(cam, open(NU + '/laminas_cambiadas.json', 'w')); print(cam)
open(W + '/datos.js', 'w', encoding='utf8').write(F[:F.index('{')] + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + F[F.rindex('}') + 1:])
# índice general de la app (datos_mas.js): libro, nivel, título, página
T = {}
for r in MD['toc']: T.setdefault(r[0], []).append(r)
for b in IDS:
    k = f'b{b:02d}'; s = open(f'{W}/lib/{k}.js', encoding='utf8').read(); T[k] = [[k] + t for t in json.loads(s[s.index('{'):s.rindex('}') + 1])['toc']]
MD['toc'] = [r for k in T for r in T[k]]
open(W + '/datos_mas.js', 'w', encoding='utf8').write(M[:M.index('{')] + json.dumps(MD, ensure_ascii=False, separators=(',', ':')) + M[M.rindex('}') + 1:])
