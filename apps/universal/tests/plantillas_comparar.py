"""Recalcula en LibreOffice los Excel llenos con valores guía y compara resultados y semáforos con el motor web.
Uso: python3 plantillas_comparar.py <dir_lleno> <js.json>"""
import sys, json, subprocess, os, glob, datetime
from openpyxl import load_workbook
D, J = sys.argv[1], json.load(open(sys.argv[2]))
mapa = json.load(open(D + '/mapa.json'))
out = D + '/_lo'; os.makedirs(out, exist_ok=True)
fs = [m['f'] for m in mapa.values()]
subprocess.run(['soffice', '--headless', '--calc', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', out] + fs, capture_output=True, timeout=900)
dif = 0; tot = 0; errs = 0
for pid, m in sorted(mapa.items()):
    wb = load_workbook(out + '/' + os.path.basename(m['f']), data_only=True); ws = wb['Plantilla']
    for row in ws.iter_rows():
        for c in row:
            if isinstance(c.value, str) and c.value.startswith('#'): errs += 1; print('ERROR', pid, c.coordinate, c.value)
    js = J[pid]
    for rid, ref in m['res'].items():
        tot += 1
        lo = ws[ref].value; sj = js['res'][rid]
        if isinstance(lo, datetime.datetime): lo = (lo - datetime.datetime(1899, 12, 30)).days
        if lo is None: lo = ''
        ok = (abs(lo - sj) <= 1e-6 * max(1, abs(lo))) if isinstance(lo, (int, float)) and isinstance(sj, (int, float)) and not isinstance(sj, bool) else (str(lo) == str(sj))
        sl = ws['D' + ref[1:]].value or ''; ss = js['sem'].get(rid, '')
        if not ok or sl != ss:
            dif += 1; print('DIF', pid, rid, repr(lo), repr(sj), repr(sl), repr(ss))
print(f'{len(mapa)} plantillas, {tot} resultados, {dif} diferencias, {errs} errores visibles')
