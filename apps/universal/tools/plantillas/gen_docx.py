# -*- coding: utf-8 -*-
"""Genera la versión Word (para imprimir y llenar a mano o en Word) de cada plantilla.  Uso: python3 gen_docx.py <salida_dir>"""
import sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spec import spec
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.section import WD_ORIENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

NEGRO, DOR, DOR2, DORC, GRIS = '111111', 'B8892B', 'D9B45A', 'FBF5E6', '6B6455'
def rgb(h): return RGBColor.from_string(h)
def sombra(cell, color):
    tcPr = cell._tc.get_or_add_tcPr(); shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear'); shd.set(qn('w:color'), 'auto'); shd.set(qn('w:fill'), color); tcPr.append(shd)
def bordes(tabla, color='D8CCAE', sz=4):
    tblPr = tabla._tbl.tblPr; b = OxmlElement('w:tblBorders')
    for k in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        e = OxmlElement(f'w:{k}'); e.set(qn('w:val'), 'single'); e.set(qn('w:sz'), str(sz)); e.set(qn('w:color'), color); b.append(e)
    tblPr.append(b)
def sin_bordes(tabla):
    tblPr = tabla._tbl.tblPr; b = OxmlElement('w:tblBorders')
    for k in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        e = OxmlElement(f'w:{k}'); e.set(qn('w:val'), 'nil'); b.append(e)
    tblPr.append(b)
def alto_fila(row, cm):
    trPr = row._tr.get_or_add_trPr(); h = OxmlElement('w:trHeight'); h.set(qn('w:val'), str(int(cm * 567))); h.set(qn('w:hRule'), 'atLeast'); trPr.append(h)
def repetir_cabecera(row):
    trPr = row._tr.get_or_add_trPr(); e = OxmlElement('w:tblHeader'); e.set(qn('w:val'), 'true'); trPr.append(e)
def texto(cell, t, bold=False, color=NEGRO, size=9.5, align=None, italic=False):
    p = cell.paragraphs[0]; p.paragraph_format.space_after = Pt(0); p.paragraph_format.space_before = Pt(0)
    r = p.add_run(t); r.bold = bold; r.italic = italic; r.font.size = Pt(size); r.font.color.rgb = rgb(color)
    if align: p.alignment = align
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    return p
def anchos(tabla, cms):
    tabla.autofit = False
    tblPr = tabla._tbl.tblPr
    lay = OxmlElement('w:tblLayout'); lay.set(qn('w:type'), 'fixed'); tblPr.append(lay)
    tw = OxmlElement('w:tblW'); tw.set(qn('w:w'), str(int(sum(cms) * 567))); tw.set(qn('w:type'), 'dxa')
    for e in tblPr.findall(qn('w:tblW')): tblPr.remove(e)
    tblPr.append(tw)
    grid = tabla._tbl.tblGrid
    for gc, w in zip(grid.findall(qn('w:gridCol')), cms): gc.set(qn('w:w'), str(int(w * 567)))
    for row in tabla.rows:
        for c, w in zip(row.cells, cms): c.width = Cm(w)

class Doc:
    def __init__(s, p, area, ancho):
        s.p = p; s.d = Document(); s.area = area
        sec = s.d.sections[0]
        sec.page_width, sec.page_height = Cm(21.59), Cm(27.94)
        if ancho:
            sec.orientation = WD_ORIENT.LANDSCAPE; sec.page_width, sec.page_height = sec.page_height, sec.page_width
        for m in ('left_margin', 'right_margin'): setattr(sec, m, Cm(1.6))
        sec.top_margin = sec.bottom_margin = Cm(1.4)
        s.W = (sec.page_width - sec.left_margin - sec.right_margin) / 360000
        st = s.d.styles['Normal']; st.font.name = 'Calibri'; st.font.size = Pt(10)
        st.element.rPr.rFonts.set(qn('w:eastAsia'), 'Calibri')
        fp = sec.footer.paragraphs[0]; fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = fp.add_run(f"Centro de Ingeniería Industrial · {p['id']} {p['n']} · Página "); r.font.size = Pt(8); r.font.color.rgb = rgb(GRIS)
        for code in ('PAGE',):
            run = fp.add_run(); run.font.size = Pt(8)
            a = OxmlElement('w:fldChar'); a.set(qn('w:fldCharType'), 'begin'); t = OxmlElement('w:instrText'); t.text = code
            b = OxmlElement('w:fldChar'); b.set(qn('w:fldCharType'), 'end'); run._r.append(a); run._r.append(t); run._r.append(b)

    def esp(s, pt=4):
        p = s.d.add_paragraph(); p.paragraph_format.space_after = Pt(0); p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.line_spacing = Pt(pt)
    def cabecera(s):
        p = s.p
        t = s.d.add_table(rows=2, cols=2); sin_bordes(t); anchos(t, [s.W - 4.2, 4.2])
        for row in t.rows:
            for c in row.cells: sombra(c, NEGRO)
        texto(t.cell(0, 0), f"{p['id']} · {p['n']}", bold=True, color=DOR2, size=16)
        texto(t.cell(1, 0), f"Centro de Ingeniería Industrial · Plantillas de trabajo · {s.area}", color='E8DCC0', size=9)
        texto(t.cell(0, 1), 'N.º', color='E8DCC0', size=9, align=WD_ALIGN_PARAGRAPH.RIGHT)
        texto(t.cell(1, 1), '________________', color='E8DCC0', size=9, align=WD_ALIGN_PARAGRAPH.RIGHT)
        s.esp()
        s.banda('Para qué sirve')
        para = s.d.add_paragraph(); para.paragraph_format.space_after = Pt(2)
        r = para.add_run(p['para']); r.font.size = Pt(10)
        para = s.d.add_paragraph(); para.paragraph_format.space_after = Pt(4)
        r = para.add_run('Base técnica: ' + p['base']); r.font.size = Pt(8.5); r.italic = True; r.font.color.rgb = rgb(GRIS)
    def banda(s, t):
        tb = s.d.add_table(rows=1, cols=1); sin_bordes(tb); anchos(tb, [s.W]); sombra(tb.cell(0, 0), DOR)
        texto(tb.cell(0, 0), t.upper(), bold=True, size=10)
        tb.cell(0, 0).paragraphs[0].paragraph_format.keep_with_next = True
        s.esp(3)
    def campos(s, sec, n):
        s.banda(f'{n} · {sec["t"]}')
        fs = sec['campos']
        t = s.d.add_table(rows=len(fs), cols=2); bordes(t); anchos(t, [s.W * 0.45, s.W * 0.55])
        for i, f in enumerate(fs):
            c0, c1 = t.cell(i, 0), t.cell(i, 1)
            texto(c0, f['l'] + (f" ({f['u']})" if f.get('u') else ''), size=9.5)
            sombra(c1, DORC)
            hint = {'fecha': '____ / ____ / ________', 'hora': '____ : ____'}.get(f['tipo'])
            if f['tipo'] == 'lista': hint = '   '.join('☐ ' + o for o in f['op'])
            if hint: texto(c1, hint, color='8C836E', size=8.5)
            alto_fila(t.rows[i], 1.6 if f['tipo'] == 'largo' else 0.62)
        s.esp(6)
    def tabla(s, sec, n):
        s.banda(f'{n} · {sec["t"]}')
        cols = sec['cols']; etq = sec.get('etq')
        heads = ([('Punto a verificar' if (sec.get('check') or sec.get('puntaje')) else 'Concepto', 3)] if etq else [])
        if sec.get('check'):
            heads += [('C', .9), ('NC', .9), ('N/A', .9), ('Observación o hallazgo', 3)]
        elif sec.get('puntaje'):
            heads += [(str(k), .7) for k in range(5)] + [('Evidencia u observación', 3)]
        else:
            for c in cols:
                l = c['l'] + (f" ({c['u']})" if c.get('u') else '') + (' · se calcula' if c['tipo'] == 'calc' else '')
                heads.append((l, c.get('w', 14) / 10))
        tot = sum(w for _, w in heads); ws = [s.W * w / tot for _, w in heads]
        nf = len(etq) if etq else min(sec['filas'], 15)
        t = s.d.add_table(rows=1 + nf, cols=len(heads)); bordes(t); anchos(t, ws)
        repetir_cabecera(t.rows[0])
        small = len(heads) > 10
        for j, (h, _) in enumerate(heads):
            c = t.cell(0, j); sombra(c, NEGRO); texto(c, h, bold=True, color=DOR2, size=7 if small else 8.5, align=WD_ALIGN_PARAGRAPH.CENTER)
        for i in range(nf):
            alto_fila(t.rows[i + 1], 0.6)
            if etq:
                crit = i in sec.get('crit', [])
                texto(t.cell(i + 1, 0), ('★ ' if crit else '') + etq[i], size=9, bold=crit)
                for j in range(1, len(heads) - 1):
                    texto(t.cell(i + 1, j), '☐', size=11, align=WD_ALIGN_PARAGRAPH.CENTER, color='8C836E')
            else:
                for j, c in enumerate(cols):
                    if c['tipo'] == 'calc': sombra(t.cell(i + 1, j), 'F3EEE2')
        if sec.get('crit'):
            p = s.d.add_paragraph(); r = p.add_run('★ Punto crítico: si no cumple, el equipo no se opera.'); r.font.size = Pt(8.5); r.italic = True; r.font.color.rgb = rgb('C62828')
        listas = [c for c in cols if c['tipo'] == 'lista' and not sec.get('check')]
        for c in listas:
            p = s.d.add_paragraph(); p.paragraph_format.space_after = Pt(0)
            r = p.add_run(f"{c['l']}: " + ' · '.join(c['op'])); r.font.size = Pt(8); r.font.color.rgb = rgb(GRIS)
        s.esp(6)
    def resultados(s, n):
        s.banda(f'{n} · Resultados y verificación')
        rs = s.p['res']
        t = s.d.add_table(rows=1 + len(rs), cols=5); bordes(t); anchos(t, [s.W * .27, s.W * .13, s.W * .08, s.W * .2, s.W * .32])
        repetir_cabecera(t.rows[0])
        for j, h in enumerate(('Resultado', 'Valor', 'Unidad', 'Semáforo', 'Fórmula y criterio')):
            c = t.cell(0, j); sombra(c, NEGRO); texto(c, h, bold=True, color=DOR2, size=8.5, align=WD_ALIGN_PARAGRAPH.CENTER)
        for i, r in enumerate(rs):
            texto(t.cell(i + 1, 0), r['l'], bold=True, size=9)
            sombra(t.cell(i + 1, 1), 'F3EEE2')
            texto(t.cell(i + 1, 2), r.get('u', ''), size=8.5, color=GRIS, align=WD_ALIGN_PARAGRAPH.CENTER)
            if r.get('sem'): texto(t.cell(i + 1, 3), '☐ Cumple  ☐ Revisar  ☐ No cumple', size=7.5, color='3A3428')
            p = texto(t.cell(i + 1, 4), r['fx'], size=8, color='3A3428')
            if r.get('crit'):
                x = p.add_run('\nCriterio: ' + r['crit']); x.font.size = Pt(7.5); x.italic = True; x.font.color.rgb = rgb(GRIS)
            alto_fila(t.rows[i + 1], 0.6)
        s.esp(6)
    def firmas(s, sec, n):
        s.banda(f'{n} · Firmas')
        roles = sec['roles']
        t = s.d.add_table(rows=2, cols=len(roles)); sin_bordes(t); anchos(t, [s.W / len(roles)] * len(roles))
        alto_fila(t.rows[0], 1.5)
        for j, r in enumerate(roles):
            c = t.cell(1, j); texto(c, '______________________________\nNombre y firma · ' + r, size=8.5, color=GRIS, align=WD_ALIGN_PARAGRAPH.CENTER)
    def construir(s):
        s.cabecera(); n = 1
        for sec in s.p['sec']:
            if sec['k'] == 'campos': s.campos(sec, n)
            elif sec['k'] == 'tabla': s.tabla(sec, n)
            else: continue
            n += 1
        s.resultados(n); n += 1
        for sec in s.p['sec']:
            if sec['k'] == 'firmas': s.firmas(sec, n)
        s.d.core_properties.title = f"{s.p['id']} {s.p['n']}"; s.d.core_properties.author = 'Centro de Ingeniería Industrial'

def generar(out, carpetas):
    sp = spec(); areas = {a[0]: a[1] for a in sp['areas']}
    rutas = []
    for p in sp['plantillas']:
        d = f"{out}/{carpetas[p['a']]}"; os.makedirs(d, exist_ok=True)
        ancho = any(sec['k'] == 'tabla' and len(sec['cols']) > 8 for sec in p['sec'])
        x = Doc(p, areas[p['a']], ancho); x.construir()
        f = f"{d}/{p['arch']}.docx"; x.d.save(f); rutas.append(f)
    return rutas

if __name__ == '__main__':
    from gen_xlsx import CARPETAS
    for f in generar(sys.argv[1], CARPETAS): print(f)
