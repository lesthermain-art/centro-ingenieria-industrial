import sys, os, json, glob, importlib.util, unicodedata, re
sys.path.insert(0, os.path.dirname(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'specs'))
import engine
from catalog import BOOK, AREAS, TEMAS
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get('OUT', '/home/user/n/out/CALCULADORAS_INDUSTRIA_2026_FINAL')

def ascii_name(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    s = re.sub(r'[^A-Za-z0-9]+', '_', s).strip('_')
    return s

def short_name(s, n=42):
    a = ascii_name(s.split(':')[0])
    if len(a) <= n: return a
    w = a[:n + 1].split('_')[:-1] if a[n:n + 1] != '_' else a[:n].split('_')
    while w and w[-1].lower() in ('de','del','la','el','en','y','por','con','a','las','los','un','una','o','al','e'): w.pop()
    return '_'.join(w)

def load_tables():
    return
    A = json.load(open(os.path.join(HERE, 'anexoA.json')))
    rows = []
    for o in sorted(A, key=lambda o: (ascii_name(o[1]).lower(), o[0])):
        lab = f"{o[1]} — {o[0]}"
        rows.append([lab, o[2]] + o[3:27] + [o[27]])
    cols = ['Municipio — Departamento', 'Io'] + [f'{p} {c}' for c in ['A','B','BC','C','CD','D','DE','E'] for p in ('Scr','S1r','TL')] + ['V viento km/h']
    engine.TABLES['MUNI'] = dict(cols=cols, rows=rows)

def load_specs(only=None):
    specs = []
    for f in sorted(glob.glob(os.path.join(HERE, 'specs', 's*.py'))):
        spec = importlib.util.spec_from_file_location(os.path.basename(f)[:-3], f)
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        for k, t in getattr(m, 'TABLES', {}).items(): engine.TABLES[k] = t
        for c in m.CALCS:
            area, folder, ttitle = TEMAS[c['tema_code']]
            c['area'], c['area_t'] = AREAS[area]
            c['tema'], c['tema_t'] = folder, ttitle
            c['file'] = f"{c['area']}/{c['code']}_{short_name(c['name'])}.xlsx"
            from viz import VIZ
            if c['code'] in VIZ: c['viz'] = VIZ[c['code']]
            import _labels; _labels.apply(c); _labels.apply_groups(c)
            if only and c['code'] not in only: continue
            specs.append(c)
    specs.sort(key=lambda c: (list(AREAS).index([k for k,v in AREAS.items() if v[0]==c['area']][0]), c['code']))
    return specs

if __name__ == '__main__':
    only = sys.argv[1:] or None
    load_tables()
    specs = load_specs(only)
    meta = {}
    js = []
    for c in specs:
        p = os.path.join(OUT, c['file'])
        meta[c['code']] = engine.build_xlsx(c, p, BOOK)
        meta[c['code']]['file'] = c['file']
        js.append(engine.js_spec(c))
        print('ok', c['code'], c['file'])
    os.makedirs('/home/user/n/out', exist_ok=True)
    json.dump(meta, open('/home/user/n/out/meta.json', 'w'), ensure_ascii=False, indent=1)
    json.dump(dict(calcs=js, tables={k: v for k, v in engine.TABLES.items()}), open('/home/user/n/out/calcs.json', 'w'), ensure_ascii=False)
