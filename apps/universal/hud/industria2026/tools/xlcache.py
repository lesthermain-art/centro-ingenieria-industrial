"""Guarda en cada xlsx los valores ya calculados (caché) de todas sus fórmulas.
LibreOffice recalcula una copia y sus valores se copian a <v> del archivo original sin tocar
nada más (gráficas, imágenes, notas, formato). Así el archivo se ve bien también en visores que
no recalculan (vista previa del celular, Drive, WhatsApp) y Excel abre sin pedir recalcular.
uso: python3 xlcache.py carpeta"""
import zipfile, sys, os, glob, subprocess, tempfile, shutil
from lxml import etree
NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'; N = '{%s}' % NS
RNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'

def sheets(z):
    wb = etree.fromstring(z.read('xl/workbook.xml'))
    rels = {r.get('Id'): r.get('Target') for r in etree.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    out = {}
    for sh in wb.find(N + 'sheets'):
        t = rels[sh.get('{%s}id' % RNS)]
        out[sh.get('name')] = t.lstrip('/') if t.startswith('/') else 'xl/' + t
    return out

def values(path):
    z = zipfile.ZipFile(path)
    sst = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in etree.fromstring(z.read('xl/sharedStrings.xml')):
            sst.append(''.join(t.text or '' for t in si.iter(N + 't')))
    res = {}
    for name, sp in sheets(z).items():
        d = {}
        for c in etree.fromstring(z.read(sp)).iter(N + 'c'):
            v = c.find(N + 'v'); t = c.get('t', 'n')
            if v is None: continue
            if t == 's': d[c.get('r')] = ('str', sst[int(v.text)])
            else: d[c.get('r')] = (t, v.text or '')
        res[name] = d
    return res

def inject(path, vals):
    z = zipfile.ZipFile(path); infos = z.infolist(); files = {i.filename: z.read(i.filename) for i in infos}
    n = miss = 0
    for name, sp in sheets(z).items():
        ws = etree.fromstring(files[sp]); vv = vals.get(name, {})
        for c in ws.iter(N + 'c'):
            f = c.find(N + 'f')
            if f is None: continue
            r = c.get('r'); old = c.find(N + 'v')
            if old is not None: c.remove(old)
            if r not in vv: miss += 1; continue
            t, v = vv[r]
            if t == 'n': c.attrib.pop('t', None)
            elif t in ('str', 'inlineStr'): c.set('t', 'str')
            elif t == 'b': c.set('t', 'b')
            elif t == 'e': c.set('t', 'e')
            ve = etree.SubElement(c, N + 'v'); ve.text = v
            n += 1
        files[sp] = etree.tostring(ws, xml_declaration=True, encoding='UTF-8', standalone=True)
    z.close()
    tmp = path + '.t'
    with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zo:
        for i in infos: zo.writestr(i, files[i.filename])
    os.replace(tmp, path)
    return n, miss

if __name__ == '__main__':
    files = []
    for a in sys.argv[1:]:
        files += sorted(glob.glob(a + '/**/*.xlsx', recursive=True)) if os.path.isdir(a) else [a]
    tmp = tempfile.mkdtemp(prefix='xlcache_')
    os.makedirs(tmp + '/in'); os.makedirs(tmp + '/out')
    keys = {}
    for k, f in enumerate(files):
        dst = f'{tmp}/in/f{k:03d}.xlsx'; shutil.copy(f, dst); keys[f] = k
    subprocess.run(['soffice', '--headless', '--calc', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', tmp + '/out']
                   + sorted(glob.glob(tmp + '/in/*.xlsx')), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=1800)
    tot = 0
    for f, k in keys.items():
        o = f'{tmp}/out/f{k:03d}.xlsx'
        if not os.path.exists(o): print('SIN SALIDA', f); continue
        n, miss = inject(f, values(o)); tot += n
        if miss: print('sin valor:', miss, os.path.basename(f))
    print('valores en caché:', tot, 'en', len(keys), 'archivos')
    shutil.rmtree(tmp, ignore_errors=True)
