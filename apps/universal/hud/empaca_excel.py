"""Empaca las calculadoras Excel de ENTREGA_FINAL en xl/<pagina>.json (partes + mapa dato->celda) y xl/<pagina>_img.json (fotos sin repetir).
Uso: empaca_excel.py <01_LIBROS> <xinv.json> <winv.json> <salida>. Los inventarios los generan inv_excel.py e inv_web.js."""
import sys, json, os, zipfile, zlib, base64, hashlib, re, io, unicodedata
from multiprocessing import Pool
import openpyxl
from PIL import Image
B, XI, WI, OUT = sys.argv[1:5]
def rutas(z):
    wb = z.read('xl/workbook.xml').decode(); rel = dict(re.findall(r'Id="([^"]+)"[^>]*?Target="([^"]+)"', z.read('xl/_rels/workbook.xml.rels').decode()))
    rel.update({b: a for a, b in re.findall(r'Target="([^"]+)"[^>]*?Id="([^"]+)"', z.read('xl/_rels/workbook.xml.rels').decode())})
    o = []
    for t in re.findall(r'<sheet\b[^>]*>', wb):
        n = re.search(r'name="([^"]*)"', t)[1].replace('&amp;', '&'); r = rel[re.search(r'r:id="([^"]+)"', t)[1]]
        o.append((n, r.lstrip('/') if r.startswith('/') else 'xl/' + r))
    return o
def foto(d, ext):
    """Aligera fotos grandes sin cambiar su tipo de archivo."""
    if len(d) < 60000 or ext not in ('png', 'jpg', 'jpeg'): return d
    im = Image.open(io.BytesIO(d)); im.load(); q = im
    if max(im.size) > 1000: q = im.copy(); q.thumbnail((1000, 1000), Image.LANCZOS)
    b = io.BytesIO()
    if ext == 'png': q.convert('RGB').quantize(256, dither=Image.FLOYDSTEINBERG).save(b, 'PNG', optimize=True) if q.mode in ('RGB', 'L', 'P') else q.save(b, 'PNG', optimize=True)
    else: q.convert('RGB').save(b, 'JPEG', quality=78, optimize=True, progressive=False)
    return b.getvalue() if len(b.getvalue()) < len(d) else d
def leer(p):
    z = zipfile.ZipFile(p); t, m, img = {}, {}, {}
    for i in z.namelist():
        d = z.read(i)
        if '/media/' in i: h = hashlib.sha1(d).hexdigest()[:12]; m[i] = h; img[h] = (d, i.rsplit('.', 1)[-1].lower())
        elif i.endswith(('.xml', '.rels', '.vml')): t[i] = d.decode('utf8')
        elif not i.endswith('/'): raise Exception((p, i))
    c = zlib.compressobj(9, zlib.DEFLATED, -15); s = c.compress(json.dumps(t, ensure_ascii=False).encode()) + c.flush()
    return base64.b64encode(s).decode(), m, img, rutas(z)
def clave(i):
    k = i[1]
    if k.startswith('{'):
        d = json.loads(k)
        return '@' + d['cell'] if d.get('cell') else k
    return k
def claves(v):
    o = []
    for i in v:
        if i[1] == 'msearch': continue
        k = clave(i)
        while k in o: k += '+'
        o.append(k)
    return o
def titan(p, w):
    wb = openpyxl.load_workbook(p); o = {}
    for ws in wb:
        o[ws.title.split()[0]] = ws
    r = {}
    for q, v in w.items():
        if not q.startswith('titan|'): continue
        ws = o[q[6:]]; dv = set()
        for d in ws.data_validations.dataValidation:
            for rg in d.sqref.ranges:
                for row in ws[rg.coord] if ':' in rg.coord else [[ws[rg.coord]]]:
                    for c in (row if isinstance(row, (tuple, list)) else [row]): dv.add(c.coordinate)
        cel = []
        for row in ws.iter_rows(min_row=11, max_row=80, min_col=3, max_col=8):
            for c in row:
                if type(c).__name__ == 'MergedCell': continue
                if str(c.fill.fgColor.rgb)[-6:] == 'E8F1FF' or (c.column == 5 and c.coordinate in dv): cel.append(c.coordinate)
        r[q[6:]] = (ws.title, cel, claves(v['i']))
    return r
def textos(p, hoja, celdas):
    """Celdas cuya lista desplegable guarda números como texto («5»): hay que escribirlos como texto para que la fórmula los encuentre."""
    wb = openpyxl.load_workbook(p, read_only=False); ws = wb[hoja]; r = []
    for d in ws.data_validations.dataValidation:
        m = re.match(r"^=?'?([^'!]+)'?!\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)$", d.formula1 or '') if d.type == 'list' else None
        if not m or m[1] not in wb.sheetnames: continue
        vs = [c.value for f in wb[m[1]][f'{m[2]}{m[3]}:{m[4]}{m[5]}'] for c in f]
        if any(isinstance(v, str) and re.fullmatch(r'[-+]?[\d.,]+', v.strip()) for v in vs): r += [c for c in celdas if c in d.sqref]
    return r
def libro(a):
    k, casos, x, w = a; out, imgs, av = {}, {}, []
    if k == 'titan':
        p = B + '/20_Proyecto_Titan/SUITE_TITAN_CALCULADORAS_EXCEL.xlsx'; z, m, im, rt = leer(p); imgs = im; out['*'] = {'z': z, 'm': m, 'f': 'Suite_Titan'}
        nom = [n for n, _ in rt]
        for c, (hoja, cel, ks) in titan(p, w).items():
            if len(cel) != len(ks): av.append((c, len(ks), len(cel)))
            i = nom.index(hoja); out[c] = {'h': rt[i][1], 'a': i, 'c': dict(zip(ks, cel)), 'f': 'Titan_' + re.sub(r'\W+', '_', unicodedata.normalize('NFD', hoja).encode('ascii', 'ignore').decode())}
    else:
        for q, p in casos.items():
            if q.split('|')[0] != k: continue
            z, m, im, rt = leer(B + '/' + p); imgs.update(im); hs = x[p]['in']
            if len(hs) != 1: av.append((q, list(hs)))
            h, l = next(iter(hs.items())); ks = claves(w[q]['i']); cel = [c[0] for c in l]
            if k == 'l01': mp = {j + i: i for i in cel for j in ('i_', '@')}  # sus campos ya llevan el nombre de la celda
            else: mp = dict(zip(ks, cel)); av += [(q, len(ks), len(cel))] if len(ks) != len(cel) else []
            tt = textos(B + '/' + p, h, set(mp.values()))
            out[q.split('|')[1]] = {**({'t': tt} if tt else {}), 'z': z, 'm': m, 'h': dict(rt)[h], **({'a': [n for n, _ in rt].index(h)} if rt[0][0] != h else {}), 'c': mp, 'f': p.split('/')[-1][:-5]}
    # fotos en tandas de unos 2.5 MB: cada calculadora baja solo las que usa
    I = {h: base64.b64encode(foto(*d)).decode() for h, d in imgs.items()}; tanda, lotes = {}, [{}]
    for c in out.values():
        for h in c.get('m', {}).values():
            if h in tanda: continue
            if sum(map(len, lotes[-1].values())) + len(I[h]) > 2.6e6 and lotes[-1]: lotes.append({})
            lotes[-1][h] = I[h]; tanda[h] = len(lotes) - 1
        if c.get('m'): c['i'] = sorted({tanda[h] for h in c['m'].values()})
    json.dump(out, open(f'{OUT}/xl/{k}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    for n, l in enumerate(lotes):
        if l: json.dump(l, open(f'{OUT}/xl/{k}_i{n}.json', 'w'), separators=(',', ':'))
    return k, len(out), av[:6], len(lotes) if I else 0, max([len(c.get('i', [])) for c in out.values()])
if __name__ == '__main__':
    os.makedirs(OUT + '/xl', exist_ok=True); x = json.load(open(XI)); w = json.load(open(WI)); pg = sorted({q.split('|')[0] for q in w}); casos = {}
    idx = {(int(p[:2]), p.split('/')[-1].split('_')[0]): p for p in x}
    for q in w:
        k, c = q.split('|')
        if k != 'titan': casos[q] = idx[(4 if k == 'u00' else int(k[1:]), c)]
    with Pool() as P:
        for r in P.imap_unordered(libro, [(k, casos, x, w) for k in pg]): print(*r, flush=True)
