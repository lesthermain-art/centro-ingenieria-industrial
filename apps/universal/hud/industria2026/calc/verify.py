"""Llena cada calculadora con su ejemplo, recalcula en LibreOffice y compara contra el motor JS (Node).
También comprueba que vacía no muestra nada y que no hay errores visibles."""
import sys, os, json, subprocess, shutil, tempfile, glob
from openpyxl import load_workbook
sys.path.insert(0, '/home/user/n/calc'); sys.path.insert(0, '/home/user/n/calc/specs')
import build
OUT = build.OUT
meta = json.load(open('/home/user/n/out/meta.json'))
data = json.load(open('/home/user/n/out/calcs.json'))
only = set(sys.argv[1:])
calcs = [c for c in data['calcs'] if not only or c['code'] in only]
tmp = tempfile.mkdtemp(prefix='verif_')
os.makedirs(tmp + '/in', exist_ok=True); os.makedirs(tmp + '/out', exist_ok=True)
ex = {}
for c in calcs:
    m = meta[c['code']]
    for mode in ('full', 'empty'):
        wb = load_workbook(os.path.join(OUT, m['file']))
        ws = wb['Calculadora']
        raw = {}
        if mode == 'full':
            for it in c['inputs']:
                g = it.get('g')
                FACT = float(os.environ.get('FACT', '1'))
                if FACT != 1 and isinstance(g, (int, float)) and not it.get('int') and not it.get('sel'):
                    g2 = g * FACT
                    if it.get('max') is not None: g2 = min(g2, it['max'])
                    if it.get('min') is not None: g2 = max(g2, it['min'])
                    g = round(g2, 6)
                ws[f"D{m['inputs'][it['v']]}"] = g
                raw[it['v']] = g
            ex[c['code']] = raw
        wb.save(f"{tmp}/in/{c['code']}_{mode}.xlsx")
files = glob.glob(tmp + '/in/*.xlsx')
subprocess.run(['soffice', '--headless', '--calc', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', tmp + '/out'] + files,
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=900)
# Node
js = open('/home/user/n/html/runtime.js').read()
node_prog = js + """
var data = JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));
var ex = JSON.parse(require('fs').readFileSync(process.argv[3],'utf8'));
for (var k in data.tables) TABLES[k] = data.tables[k];
var res = {};
data.calcs.forEach(function(c){ if(!ex[c.code]) return; compileCalc(c); var r = runCalc(c, ex[c.code], {}); res[c.code] = {vals:r.vals, checks:r.checks, missing:r.missing}; });
console.log(JSON.stringify(res));
"""
open(tmp + '/n.js', 'w').write(node_prog)
json.dump(ex, open(tmp + '/ex.json', 'w'), ensure_ascii=False)
jsr = json.loads(subprocess.check_output(['node', tmp + '/n.js', '/home/user/n/out/calcs.json', tmp + '/ex.json']))
total_diff = 0
report = []
def isnum(x): return isinstance(x, (int, float)) and not isinstance(x, bool)
for c in calcs:
    m = meta[c['code']]
    diffs = []
    for mode in ('full', 'empty'):
        p = f"{tmp}/out/{c['code']}_{mode}.xlsx"
        if not os.path.exists(p): diffs.append('LibreOffice no generó ' + mode); continue
        wb = load_workbook(p, data_only=True); ws = wb['Calculadora']
        # errores visibles en columnas B:F
        for row in ws.iter_rows(min_col=2, max_col=6):
            for cell in row:
                if isinstance(cell.value, str) and cell.value.startswith('#'):
                    diffs.append(f'{mode}: error visible {cell.coordinate} {cell.value}')
        st = ws[f"C{m['status']}"].value
        if mode == 'empty':
            for v, rw in {**m['res'], **m['aux']}.items():
                val = ws[f'D{rw}'].value
                if val not in (None, ''): diffs.append(f'vacía muestra {v}={val}')
            if not (isinstance(st, str) and st.startswith('Faltan')): diffs.append(f'estado vacío: {st}')
            continue
        if not (isinstance(st, str) and st.startswith('✔')): diffs.append(f'estado lleno: {st}')
        jr = jsr[c['code']]
        if jr['missing']: diffs.append('JS: faltan datos ' + str(jr['missing']))
        for v, rw in {**m['res'], **m['aux']}.items():
            if jr['vals'].get(v) in ('', None): diffs.append(f'resultado vacío con datos completos: {v}')
            a = ws[f'D{rw}'].value; b = jr['vals'].get(v)
            if a is None: a = ''
            if isnum(a) and isnum(b):
                if abs(a - b) > 1e-6 * max(1, abs(a), abs(b)): diffs.append(f'{v}: Excel {a} ≠ JS {b}')
            elif str(a) != str(b): diffs.append(f'{v}: Excel {a!r} ≠ JS {b!r}')
        # verificaciones: fila = buscar por orden
        ck_rows = [r for r in range(1, ws.max_row + 1) if isinstance(ws[f'C{r}'].value, str) and ws[f'C{r}'].value.split(':')[0] in ('CUMPLE', 'NO CUMPLE', 'REVISAR', 'NOTA') ]
        got = [ws[f'C{r}'].value for r in ck_rows]
        exp = [x for x in jr['checks']]
        if got != [x for x in exp if x != '']:
            diffs.append(f'semáforos Excel {got} ≠ JS {exp}')
        report.append((c['code'], {k: jr['vals'][k] for k in list(m['res'])}, jr['checks']))
    total_diff += len(diffs)
    print(('OK   ' if not diffs else 'FALLA'), c['code'], '' if not diffs else diffs[:8])
print('Diferencias totales:', total_diff)
json.dump(report, open('/home/user/n/out/verif_report.json', 'w'), ensure_ascii=False, indent=1)
shutil.rmtree(tmp, ignore_errors=True)
