"""Parche XML de calculadoras xlsx (sin openpyxl para no perder gráficas ni imágenes).
1) Nota en toda celda de entrada desbloqueada (incluye menús de unidades y filas de tablas).
2) Subíndices y superíndices reales (texto enriquecido) en fórmulas escritas: x_ab, x^2.
3) Alturas de fila y anchos de columna según audit_out.json.
uso: python3 xlpatch.py lista.txt
"""
import zipfile, re, sys, json, os, copy
from lxml import etree
NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
RNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
PR = 'http://schemas.openxmlformats.org/package/2006/relationships'
N = '{%s}' % NS
RS = re.compile(r"([A-Za-zÀ-ÿΑ-Ωα-ω0-9\)\]′'])_(\{[^}]{1,24}\}|[A-Za-zÁÉÍÓÚáéíóúñÑα-ωΑ-Ω0-9]{1,14})")
RP = re.compile(r"([A-Za-zÀ-ÿΑ-Ωα-ω0-9\)\]])\^(\{[^}]{1,24}\}|\((?:[^()]|\([^()]*\)){1,30}\)|[−\-]?[0-9]+(?:[.,][0-9]+)?|[A-Za-zα-ω])")
BADTXT = re.compile(r"\.xls|\.html|https?:|\d_[A-ZÁÉÍÓÚ][a-záéíóúñ]+_")

def col2n(s):
    n = 0
    for ch in s: n = n * 26 + ord(ch) - 64
    return n
def n2col(n):
    s = ''
    while n: n, r = divmod(n - 1, 26); s = chr(65 + r) + s
    return s
def split_ref(r):
    m = re.match(r'([A-Z]+)(\d+)', r); return col2n(m.group(1)), int(m.group(2))

def segments(text):
    """devuelve [(texto, None|'subscript'|'superscript')] o None si no hay nada que hacer"""
    if '_' not in text and '^' not in text: return None
    if text.startswith('=') or BADTXT.search(text): return None
    marks = []
    for m in RS.finditer(text):
        g = m.group(2); inner = g[1:-1] if g.startswith('{') else g
        marks.append((m.start(2) - 1, m.end(2), inner, 'subscript'))
    for m in RP.finditer(text):
        g = m.group(2); inner = g[1:-1] if g[0] in '{(' else g
        marks.append((m.start(2) - 1, m.end(2), inner, 'superscript'))
    if not marks: return None
    marks.sort(); out = []; pos = 0
    for a, b, inner, kind in marks:
        if a < pos: continue
        if a > pos: out.append((text[pos:a], None))
        out.append((inner, kind)); pos = b
    if pos < len(text): out.append((text[pos:], None))
    return out

RPR_ORDER = ['rFont', 'charset', 'family', 'b', 'i', 'strike', 'outline', 'shadow', 'condense', 'extend', 'color', 'sz', 'u', 'vertAlign', 'scheme']
def rpr_from_font(font, va):
    rpr = etree.Element(N + 'rPr'); items = {}
    if font is not None:
        for ch in font:
            tag = etree.QName(ch).localname
            if tag == 'name': e = etree.Element(N + 'rFont'); e.set('val', ch.get('val')); items['rFont'] = e
            elif tag in RPR_ORDER and tag != 'vertAlign': items[tag] = copy.deepcopy(ch)
    if va:
        e = etree.Element(N + 'vertAlign'); e.set('val', va); items['vertAlign'] = e
    for t in RPR_ORDER:
        if t in items: rpr.append(items[t])
    return rpr

def si_text(si):
    return ''.join(t.text or '' for t in si.iter(N + 't'))

def patch(path, audit, log):
    z = zipfile.ZipFile(path); files = {i.filename: z.read(i.filename) for i in z.infolist()}; infos = z.infolist(); z.close()
    def X(name): return etree.fromstring(files[name])
    wb = X('xl/workbook.xml'); wbr = X('xl/_rels/workbook.xml.rels')
    rid2t = {r.get('Id'): r.get('Target') for r in wbr}
    styles = X('xl/styles.xml')
    fonts = list(styles.find(N + 'fonts'))
    xfs = list(styles.find(N + 'cellXfs'))
    def xf_font(s): return fonts[int(xfs[s].get('fontId', 0))] if s < len(xfs) else None
    def xf_unlocked(s):
        if s >= len(xfs): return False
        p = xfs[s].find(N + 'protection'); return p is not None and p.get('locked') in ('0', 'false')
    sst = X('xl/sharedStrings.xml') if 'xl/sharedStrings.xml' in files else None
    sis = list(sst) if sst is not None else []
    sst_txt = [si_text(si) for si in sis]
    rich_cache = {}; changed = {'notas': 0, 'rich': 0, 'filas': 0, 'cols': 0}
    a_rows = {}; a_cols = {}
    for x in audit:
        if x[1] == 'ALTO_INSUFICIENTE': a_rows.setdefault(x[0], {})[split_ref(x[2])[1]] = max(a_rows.get(x[0], {}).get(split_ref(x[2])[1], 0), x[4])
        if x[1] == 'TEXTO_CORTADO' and x[3] > 0: a_cols.setdefault(x[0], {})[split_ref(x[2])[0]] = max(a_cols.get(x[0], {}).get(split_ref(x[2])[0], 0), x[4] + 2)
    for sh in wb.find(N + 'sheets'):
        name = sh.get('name'); state = sh.get('state', 'visible')
        target = rid2t[sh.get('{%s}id' % RNS)]; spath = 'xl/' + target.lstrip('/').replace('xl/', '', 1) if not target.startswith('/') else target.lstrip('/')
        if state != 'visible': continue
        ws = X(spath); sd = ws.find(N + 'sheetData')
        cells = {}
        for row in sd:
            for c in row: cells[c.get('r')] = c
        # --- 2) texto enriquecido
        for r, c in cells.items():
            if c.get('t') != 'inlineStr': continue
            isel = c.find(N + 'is')
            if isel is None or isel.find(N + 'r') is not None: continue
            segs = segments(si_text(isel))
            if not segs: continue
            font = xf_font(int(c.get('s', 0)))
            for ch in list(isel): isel.remove(ch)
            for txt, va in segs:
                if not txt: continue
                rr = etree.SubElement(isel, N + 'r'); rr.append(rpr_from_font(font, va))
                t = etree.SubElement(rr, N + 't'); t.text = txt; t.set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
            changed['rich'] += 1
        if sst is not None:
            for r, c in cells.items():
                if c.get('t') != 's': continue
                v = c.find(N + 'v');
                if v is None: continue
                idx = int(v.text); s = int(c.get('s', 0))
                segs = segments(sst_txt[idx]) if idx < len(sst_txt) else None
                if not segs: continue
                fid = xfs[s].get('fontId', '0') if s < len(xfs) else '0'
                key = (idx, fid)
                if key not in rich_cache:
                    font = xf_font(s); si = etree.SubElement(sst, N + 'si')
                    for txt, va in segs:
                        if not txt: continue
                        rr = etree.SubElement(si, N + 'r'); rr.append(rpr_from_font(font, va))
                        t = etree.SubElement(rr, N + 't'); t.text = txt; t.set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
                    rich_cache[key] = len(sst) - 1
                v.text = str(rich_cache[key]); changed['rich'] += 1
        # --- 3) filas y columnas
        rows_fix = a_rows.get(name, {})
        if rows_fix:
            for row in sd:
                rn = int(row.get('r'))
                if rn in rows_fix:
                    need = round(rows_fix[rn] * 1.05 + 2, 1)
                    if float(row.get('ht', 15)) < need:
                        row.set('ht', str(need)); row.set('customHeight', '1'); changed['filas'] += 1
        cols_fix = a_cols.get(name, {})
        if cols_fix:
            cols = ws.find(N + 'cols')
            if cols is not None:
                for cn, w in cols_fix.items():
                    hit = None
                    for col in list(cols):
                        if int(col.get('min')) <= cn <= int(col.get('max')): hit = col; break
                    if hit is None: continue
                    if hit.get('hidden') in ('1', 'true'): continue
                    if float(hit.get('width', 8.43)) >= w: continue
                    lo, hi = int(hit.get('min')), int(hit.get('max'))
                    pos = list(cols).index(hit)
                    new = []
                    if lo < cn:
                        a = copy.deepcopy(hit); a.set('min', str(lo)); a.set('max', str(cn - 1)); new.append(a)
                    b = copy.deepcopy(hit); b.set('min', str(cn)); b.set('max', str(cn)); b.set('width', str(round(w, 2))); b.set('customWidth', '1'); new.append(b)
                    if hi > cn:
                        d = copy.deepcopy(hit); d.set('min', str(cn + 1)); d.set('max', str(hi)); new.append(d)
                    cols.remove(hit)
                    for k, e in enumerate(new): cols.insert(pos + k, e)
                    changed['cols'] += 1
        # --- 1) notas
        prot = ws.find(N + 'sheetProtection')
        if prot is not None:
            lists = set()
            dvs = ws.find(N + 'dataValidations')
            if dvs is not None:
                for dv in dvs:
                    if dv.get('type') == 'list':
                        for rng in dv.get('sqref').split():
                            if ':' in rng:
                                a, b = rng.split(':'); (c1, r1), (c2, r2) = split_ref(a), split_ref(b)
                            else: (c1, r1) = (c2, r2) = split_ref(rng)
                            for rr in range(r1, r2 + 1):
                                for cc in range(c1, c2 + 1): lists.add((cc, rr))
            merged_hidden = set()
            mcs = ws.find(N + 'mergeCells')
            if mcs is not None:
                for mc in mcs:
                    a, b = mc.get('ref').split(':'); (c1, r1), (c2, r2) = split_ref(a), split_ref(b)
                    for rr in range(r1, r2 + 1):
                        for cc in range(c1, c2 + 1):
                            if (cc, rr) != (c1, r1): merged_hidden.add((cc, rr))
            srels_name = spath.replace('worksheets/', 'worksheets/_rels/') + '.rels'
            cpath = vpath = None
            if srels_name in files:
                for r in X(srels_name):
                    t = r.get('Type'); tg0 = r.get('Target'); tg = tg0.lstrip('/') if tg0.startswith('/') else os.path.normpath(os.path.join(os.path.dirname(spath), tg0)).replace('\\', '/')
                    if t.endswith('/comments'): cpath = tg
                    if t.endswith('/vmlDrawing'): vpath = tg
            if cpath and vpath:
                cm = X(cpath); clist = cm.find(N + 'commentList')
                have = {c.get('ref'): si_text(c.find(N + 'text')) for c in clist}
                def val(r):
                    c = cells.get(r)
                    if c is None: return None
                    if c.get('t') == 's':
                        v = c.find(N + 'v'); return sst_txt[int(v.text)] if v is not None and int(v.text) < len(sst_txt) else None
                    if c.get('t') == 'inlineStr': return si_text(c)
                    v = c.find(N + 'v'); return v.text if v is not None else None
                newc = []
                for r, c in cells.items():
                    s = int(c.get('s', 0))
                    if not xf_unlocked(s) or r in have: continue
                    cn, rn = split_ref(r)
                    if (cn, rn) in merged_hidden: continue
                    if (cn, rn) in lists:
                        labels = [val(n2col(k) + str(rn)) for k in range(1, cn)]
                        labels = [l for l in labels if isinstance(l, str) and not l.startswith('=') and len(l) > 2]
                        lab = max(labels, key=len) if labels else 'el dato'
                        cur = val(r) or ''
                        txt = f'Unidad de «{lab}»\nElige la unidad en la lista (ahora: {cur}).\nLa conversión a la unidad de cálculo es automática.' if cur else f'Unidad de «{lab}»\nElige la unidad en la lista; la conversión es automática.'
                    else:
                        txt = None
                        for k in range(rn - 1, max(0, rn - 60), -1):
                            rr = n2col(cn) + str(k)
                            if rr in have: txt = have[rr]; break
                        if txt is None:
                            hdr = None
                            for k in range(rn - 1, max(0, rn - 30), -1):
                                hv = val(n2col(cn) + str(k))
                                if isinstance(hv, str) and not hv.startswith('='): hdr = hv; break
                            txt = f'{hdr or "Dato"}\nEscribe un valor por fila (deja vacías las filas que no uses).'
                    newc.append((r, txt))
                if newc:
                    vml = files[vpath].decode('utf-8')
                    ids = [int(x) for x in re.findall(r'_x0000_s(\d+)', vml)] or [1024]
                    nid = max(ids) + 1; shapes = []
                    for r, txt in newc:
                        ce = etree.SubElement(clist, N + 'comment'); ce.set('ref', r); ce.set('authorId', '0')
                        te = etree.SubElement(ce, N + 'text'); rr = etree.SubElement(te, N + 'r')
                        rp = etree.SubElement(rr, N + 'rPr')
                        for tag, a in (('sz', {'val': '9'}), ('color', {'indexed': '81'}), ('rFont', {'val': 'Calibri'}), ('family', {'val': '2'})):
                            e = etree.SubElement(rp, N + tag); [e.set(k, v) for k, v in a.items()]
                        t = etree.SubElement(rr, N + 't'); t.text = txt; t.set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
                        cn, rn = split_ref(r)
                        shapes.append(f'<v:shape xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" id="_x0000_s{nid}" type="#_x0000_t202" style="position:absolute;margin-left:0;margin-top:0;width:190pt;height:62pt;z-index:{nid};visibility:hidden" fillcolor="#ffffe1" o:insetmode="auto"><v:fill color2="#ffffe1"/><v:shadow on="t" color="black" obscured="t"/><v:path o:connecttype="none"/><v:textbox style="mso-direction-alt:auto"><div style="text-align:left"></div></v:textbox><x:ClientData ObjectType="Note"><x:MoveWithCells/><x:SizeWithCells/><x:Anchor>{cn}, 15, {max(rn-2,0)}, 10, {cn+3}, 15, {rn+3}, 4</x:Anchor><x:AutoFill>False</x:AutoFill><x:Row>{rn-1}</x:Row><x:Column>{cn-1}</x:Column></x:ClientData></v:shape>')
                        nid += 1; changed['notas'] += 1
                    i = vml.rfind('</xml>'); vml = vml[:i] + ''.join(shapes) + vml[i:]
                    files[vpath] = vml.encode('utf-8')
                    files[cpath] = etree.tostring(cm, xml_declaration=True, encoding='UTF-8', standalone=True)
            else:
                miss = [r for r, c in cells.items() if xf_unlocked(int(c.get('s', 0)))]
                if miss: log.append((path, name, 'SIN_PARTE_DE_NOTAS', len(miss)))
        files[spath] = etree.tostring(ws, xml_declaration=True, encoding='UTF-8', standalone=True)
    if sst is not None:
        sst.set('uniqueCount', str(len(sst)))
        files['xl/sharedStrings.xml'] = etree.tostring(sst, xml_declaration=True, encoding='UTF-8', standalone=True)
    if any(changed.values()):
        tmp = path + '.tmp'
        with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zo:
            for i in infos: zo.writestr(i, files[i.filename])
        os.replace(tmp, path)
    return changed

if __name__ == '__main__':
    audit = json.load(open('/home/user/n/tools/audit_out.json'))
    log = []; tot = {}
    for f in open(sys.argv[1]).read().splitlines():
        try:
            ch = patch(f, audit.get(f, []), log)
        except Exception as e:
            log.append((f, 'ERROR', repr(e))); continue
        for k, v in ch.items(): tot[k] = tot.get(k, 0) + v
    print(tot)
    for l in log[:40]: print(l)
