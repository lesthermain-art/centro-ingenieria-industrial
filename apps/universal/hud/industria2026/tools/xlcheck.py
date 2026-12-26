"""Revisa que cada xlsx respete los límites de Microsoft Excel (los que hacen que Excel diga
"encontramos un problema con el contenido" y repare o borre partes del libro).
uso: python3 xlcheck.py carpeta_o_archivos..."""
import zipfile, re, sys, glob, os
from lxml import etree
NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'; N = '{%s}' % NS
RNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'

def depth(f):
    d = m = 0; q = False
    for ch in f:
        if ch == '"': q = not q
        elif not q and ch == '(': d += 1; m = max(m, d)
        elif not q and ch == ')': d -= 1
    return m, d

def check(path):
    errs = []
    z = zipfile.ZipFile(path)
    bad = z.testzip()
    if bad: errs.append(('ZIP', bad))
    names = set(z.namelist())
    wb = etree.fromstring(z.read('xl/workbook.xml'))
    rels = {r.get('Id'): r.get('Target') for r in etree.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    for sh in wb.find(N + 'sheets'):
        nm = sh.get('name')
        if len(nm) > 31 or re.search(r'[\\/?*\[\]:]', nm): errs.append(('HOJA_NOMBRE', nm))
        t = rels[sh.get('{%s}id' % RNS)]; sp = t.lstrip('/') if t.startswith('/') else 'xl/' + t
        if sp not in names: errs.append(('FALTA_PARTE', sp)); continue
        ws = etree.fromstring(z.read(sp))
        for c in ws.iter(N + 'c'):
            f = c.find(N + 'f')
            if f is not None and f.text:
                ft = f.text
                if len(ft) > 8000: errs.append(('FORMULA_LARGA', nm, c.get('r'), len(ft)))
                m, bal = depth(ft)
                if m > 60: errs.append(('ANIDACION', nm, c.get('r'), m))
                if bal: errs.append(('PARENTESIS', nm, c.get('r'), ft[:80]))
                if re.search(r'\{[^}]{256,}\}', ft): errs.append(('MATRIZ_LARGA', nm, c.get('r')))
            for t_ in c.iter(N + 't'):
                if t_.text and len(t_.text) > 32767: errs.append(('TEXTO_LARGO', nm, c.get('r')))
        dvs = ws.find(N + 'dataValidations')
        if dvs is not None:
            if int(dvs.get('count', len(dvs))) != len(dvs): errs.append(('DV_COUNT', nm))
            for dv in dvs:
                f1 = dv.find(N + 'formula1')
                if f1 is not None and f1.text and f1.text.startswith('"') and len(f1.text) - 2 > 255:
                    errs.append(('DV_LISTA>255', nm, dv.get('sqref'), len(f1.text)))
                for k, lim in (('prompt', 255), ('error', 225), ('promptTitle', 32), ('errorTitle', 32)):
                    v = dv.get(k)
                    if v and len(v) > lim: errs.append(('DV_' + k, nm, dv.get('sqref'), len(v)))
        # orden de hijos de worksheet
        ORDER = ['sheetPr', 'dimension', 'sheetViews', 'sheetFormatPr', 'cols', 'sheetData', 'sheetCalcPr', 'sheetProtection', 'protectedRanges', 'scenarios', 'autoFilter', 'sortState', 'dataConsolidate', 'customSheetViews', 'mergeCells', 'phoneticPr', 'conditionalFormatting', 'dataValidations', 'hyperlinks', 'printOptions', 'pageMargins', 'pageSetup', 'headerFooter', 'rowBreaks', 'colBreaks', 'customProperties', 'cellWatches', 'ignoredErrors', 'smartTags', 'drawing', 'legacyDrawing', 'legacyDrawingHF', 'picture', 'oleObjects', 'controls', 'webPublishItems', 'tableParts', 'extLst']
        seq = [ORDER.index(etree.QName(e).localname) for e in ws if etree.QName(e).localname in ORDER]
        if seq != sorted(seq): errs.append(('ORDEN_XML', nm))
    for n in names:
        if n.startswith('xl/comments'):
            cm = etree.fromstring(z.read(n))
            for t_ in cm.iter(N + 't'):
                if t_.text and len(t_.text) > 32767: errs.append(('NOTA_LARGA', n))
    return errs

if __name__ == '__main__':
    files = []
    for a in sys.argv[1:]:
        files += sorted(glob.glob(a + '/**/*.xlsx', recursive=True)) if os.path.isdir(a) else [a]
    tot = 0
    for f in files:
        e = check(f)
        if e:
            tot += len(e); print(os.path.basename(f))
            for x in e[:8]: print('   ', x)
    print(f'{len(files)} archivos, {tot} problemas')
